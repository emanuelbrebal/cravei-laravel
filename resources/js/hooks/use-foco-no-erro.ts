import { useEffect } from 'react';

/** Quando o servidor recusa o envio, leva o foco (e a rolagem) ao primeiro campo com erro. */
export function useFocoNoErro(erros: Record<string, string | undefined>) {
    useEffect(() => {
        if (Object.keys(erros).length === 0) return;
        document.querySelector<HTMLElement>('main [aria-invalid="true"]')?.focus();
    }, [erros]);
}
