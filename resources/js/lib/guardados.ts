/** O que fica guardado só nesta aba (escolha de números, rascunho). Sem armazenamento, o app segue sem guardar. */
const PREFIXO = 'cravei:';

export function lerGuardado(chave: string): unknown {
    try {
        return JSON.parse(window.sessionStorage.getItem(PREFIXO + chave) ?? 'null');
    } catch {
        return null;
    }
}

/** `null` apaga. */
export function guardar(chave: string, valor: unknown) {
    try {
        if (valor === null) window.sessionStorage.removeItem(PREFIXO + chave);
        else window.sessionStorage.setItem(PREFIXO + chave, JSON.stringify(valor));
    } catch {
        // Navegação privada ou cota cheia: perde só a conveniência.
    }
}

export function limparGuardados() {
    try {
        Object.keys(window.sessionStorage)
            .filter((chave) => chave.startsWith(PREFIXO))
            .forEach((chave) => window.sessionStorage.removeItem(chave));
    } catch {
        // idem
    }
}
