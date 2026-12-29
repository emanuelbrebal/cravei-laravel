import { useSyncExternalStore } from 'react';

// Mesmo corte do `lg:` do Tailwind: as telas da instituição viram painel a partir daqui.
const CONSULTA = '(min-width: 64rem)';

const assinar = (avisar: () => void) => {
    const midia = window.matchMedia?.(CONSULTA);
    midia?.addEventListener('change', avisar);
    return () => midia?.removeEventListener('change', avisar);
};

export const useTelaLarga = () =>
    useSyncExternalStore(assinar, () => window.matchMedia?.(CONSULTA).matches ?? false);
