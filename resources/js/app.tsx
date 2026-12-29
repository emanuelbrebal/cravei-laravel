import '@/lib/voltar'; // antes do Inertia: quem registra o popstate primeiro decide primeiro
import '../css/app.css';

import { createInertiaApp, router } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';

import { tirarSobraDoHistorico } from '@/lib/voltar';

const appName = import.meta.env.VITE_APP_NAME || 'Cravei!';

// O primeiro `navigate` sai quando o Inertia já gravou a tela inicial no histórico.
const pararDeOuvir = router.on('navigate', () => {
    pararDeOuvir();
    tirarSobraDoHistorico();
});

createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    resolve: (name) =>
        resolvePageComponent(`./pages/${name}.tsx`, import.meta.glob('./pages/**/*.tsx')),
    setup({ el, App, props }) {
        createRoot(el).render(<App {...props} />);
    },
    progress: { color: '#3668D4' },
});
