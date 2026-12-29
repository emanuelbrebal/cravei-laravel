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

/** Sai da conta e apaga o que esta aba guardou (escolhas e rascunho). */
export const sair = () => router.post('/logout', {}, { onSuccess: limparGuardados });
