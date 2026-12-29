/**
 * Voltar do celular fecha a folha aberta em vez de sair da tela.
 *
 * O navegador chama os ouvintes de `popstate` na ordem de registro, então este arquivo é a primeira
 * importação de app.tsx: assim ele decide antes do Inertia. Abrir uma folha empilha uma entrada no
 * histórico; fechar por X, Escape ou toque fora desempilha essa mesma entrada.
 */
import { guardar, lerGuardado } from '@/lib/guardados';

interface FolhaNoHistorico {
    fechar: () => void;
    /** Enquanto envia, o voltar não fecha. */
    travada: () => boolean;
}

type Estado = Record<string, unknown> | null;

/** Marca a entrada empilhada. O Inertia pode apagá-la ao salvar a rolagem; por isso há também a cópia guardada. */
const MARCA = 'folha';
const ABERTA = 'folha-aberta';

let aberta: FolhaNoHistorico | null = null;
let endereco = '';
/** Estado do Inertia com a folha aberta: vai para a entrada de baixo, que pode ter ficado velha. */
let estado: Estado = null;
let desempilhando = false;
let depois: (() => void) | null = null;

const semMarca = (s: Estado): Estado => {
    if (!s) return s;
    const copia = { ...s };
    delete copia[MARCA];
    return copia;
};

const empilhar = () => window.history.pushState({ ...estado, [MARCA]: true }, '');

const terminar = () => {
    if (estado) window.history.replaceState(estado, '');
    const acao = depois;
    depois = null;
    acao?.();
};

// Recarregou com a folha aberta: ela não volta, mas a entrada dela sobrou no histórico.
const recarregou =
    (window.performance.getEntriesByType?.('navigation')[0] as PerformanceNavigationTiming)
        ?.type === 'reload';
let sobrou = recarregou && lerGuardado(ABERTA) === window.location.href;
guardar(ABERTA, null);

window.addEventListener('popstate', (e) => {
    if (desempilhando) {
        e.stopImmediatePropagation();
        desempilhando = false;
        terminar();
    } else if (aberta) {
        e.stopImmediatePropagation();
        if (aberta.travada()) {
            empilhar();
            return;
        }
        const folha = aberta;
        aberta = null;
        guardar(ABERTA, null);
        folha.fechar();
        terminar();
    } else if ((e.state as Estado)?.[MARCA]) {
        // Chegou à entrada de uma folha que já fechou: pula para a tela de baixo.
        e.stopImmediatePropagation();
        window.history.back();
    }
});

export function abrirNoHistorico(folha: FolhaNoHistorico) {
    aberta = folha;
    endereco = window.location.href;
    estado = semMarca(window.history.state);
    empilhar();
    guardar(ABERTA, endereco);
}

/** Chamar quando o conteúdo da folha muda: o Inertia pode ter regravado a entrada no meio. */
export function sincronizarHistorico() {
    if (!aberta || window.location.href !== endereco) return;
    estado = semMarca(window.history.state);
    if (!(window.history.state as Estado)?.[MARCA]) {
        window.history.replaceState({ ...estado, [MARCA]: true }, '');
    }
}

export function fecharNoHistorico() {
    if (!aberta) return; // já fechou pelo voltar
    aberta = null;
    guardar(ABERTA, null);
    if (window.location.href !== endereco) return; // a página mudou por baixo da folha
    desempilhando = true;
    window.history.back();
}

/** Roda a ação (ex.: ir para outra tela) só depois que a folha saiu do histórico. */
export function depoisDeFechar(acao: () => void) {
    if (aberta || desempilhando) depois = acao;
    else acao();
}

/** Chamar uma vez, com a primeira tela já montada. */
export function tirarSobraDoHistorico() {
    if (!sobrou) return;
    sobrou = false;
    estado = semMarca(window.history.state);
    desempilhando = true;
    window.history.back();
}
