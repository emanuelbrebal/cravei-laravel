import { useEffect, useRef } from 'react';

import type { Faixa } from '@/lib/faixas';

/** Faixas de 100 números numa linha que rola e sangra na borda da coluna. */
export default function LinhaDeFaixas({
    faixas,
    atual,
    selecionados,
    aoTrocar,
}: {
    faixas: Faixa[];
    atual: number;
    selecionados: ReadonlySet<number>;
    aoTrocar: (indice: number) => void;
}) {
    const linha = useRef<HTMLUListElement>(null);

    // Mantém a faixa aberta à vista, sem mexer na rolagem da página.
    useEffect(() => {
        const ul = linha.current;
        const item = ul?.children[atual] as HTMLElement | undefined;
        if (ul && item) ul.scrollLeft = item.offsetLeft - (ul.clientWidth - item.clientWidth) / 2;
    }, [atual]);

    return (
        <ul
            ref={linha}
            aria-label="Faixas de números"
            className="relative -mx-(--margem) flex [scrollbar-width:none] gap-2 overflow-x-auto px-(--margem) py-1 [&::-webkit-scrollbar]:hidden"
        >
            {faixas.map((f, i) => {
                const escolhidos = f.numeros.filter((n) => selecionados.has(n.numero)).length;
                return (
                    <li key={f.inicio} className="shrink-0">
                        <button
                            type="button"
                            id={`faixa-${i}`}
                            aria-current={i === atual ? 'true' : undefined}
                            onClick={() => aoTrocar(i)}
                            className="toque min-h-12 rounded-tile border-2 border-grafite bg-branco px-3.5 py-1 text-left leading-tight text-grafite hover:bg-papel aria-[current=true]:bg-grafite aria-[current=true]:text-papel"
                        >
                            <span className="numero-display block text-base whitespace-nowrap">
                                {f.inicio}–{f.fim}
                            </span>
                            <span className="block text-xs whitespace-nowrap">
                                {f.livres === 1 ? '1 livre' : `${f.livres} livres`}
                                {escolhidos > 0 && ` · ${escolhidos} na escolha`}
                            </span>
                        </button>
                    </li>
                );
            })}
        </ul>
    );
}
