import type { ComponentProps } from 'react';

import { Button } from '@/components/ui/button';

/**
 * Envia o formulário. Enquanto processa, fica com aria-disabled (e não `disabled`, que derruba o foco);
 * quem trava o segundo envio é o clique barrado aqui.
 */
export default function BotaoEnviar({
    processando,
    className = '',
    ...props
}: ComponentProps<typeof Button> & { processando: boolean }) {
    return (
        <Button
            {...props}
            type="submit"
            aria-disabled={processando || undefined}
            onClick={(e) => {
                if (processando) e.preventDefault();
            }}
            className={`aria-disabled:cursor-wait aria-disabled:opacity-60 ${className}`}
        />
    );
}
