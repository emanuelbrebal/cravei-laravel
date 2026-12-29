import { router } from '@inertiajs/react';

import { limparGuardados } from '@/lib/guardados';

/**
 * Para o `viewTransition` do Inertia: entrar numa rifa anda para o lado, voltar desfaz.
 * O rumo vive em <html data-nav>, e o CSS decide o deslocamento.
 */
export const rumo = (direcao: 'entrar' | 'voltar') => (transicao: ViewTransition) => {
    const html = document.documentElement;
    html.dataset.nav = direcao;
    transicao.finished.finally(() => delete html.dataset.nav).catch(() => {});
};

/**
 * Escuta a falha da visita em curso no lugar da janela de erro do Inertia. `parar()` devolve o status
 * HTTP (419, 500…), ou `null` se o servidor nem respondeu.
 */
export function ouvirFalha() {
    let status: number | null = null;
    const parar = [
        router.on('invalid', (e) => {
            e.preventDefault();
            status = e.detail.response.status;
        }),
        router.on('exception', (e) => e.preventDefault()),
    ];
    return {
        parar: () => {
            parar.forEach((desligar) => desligar());
            return status;
        },
    };
}

/** Sai da conta e apaga o que esta aba guardou (escolhas e rascunho). */
export const sair = () => router.post('/logout', {}, { onSuccess: limparGuardados });
