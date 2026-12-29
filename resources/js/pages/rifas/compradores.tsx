import { Head } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useDeferredValue, useMemo, useState } from 'react';

import { EstadoVazio } from '@/components/ui/aviso';
import { ButtonLink } from '@/components/ui/button';
import AppLayout, { TituloPagina } from '@/layouts/app-layout';
import { buscarCompradores } from '@/lib/compradores';
import { formatarMoeda, formatarNumero } from '@/lib/format';
import type { Comprador } from '@/types/rifa';

interface Props {
    rifa: { id: number; titulo: string; preco: number; total: number };
    compradores: Comprador[];
}

/** Quantos números aparecem antes de "Ver todos". */
const NUMEROS_VISIVEIS = 24;

export default function Compradores({ rifa, compradores }: Props) {
    const [busca, setBusca] = useState('');
    const termo = useDeferredValue(busca);
    const { lista, aviso, numero } = useMemo(
        () => buscarCompradores(compradores, termo, rifa.total),
        [compradores, termo, rifa.total],
    );
    const vendidos = compradores.reduce((soma, c) => soma + c.numeros.length, 0);

    return (
        <AppLayout painel voltar={{ href: '/minhas-rifas', rotulo: 'Minhas rifas' }} rodape={null}>
            <Head title={`Compradores de ${rifa.titulo}`} />
            <TituloPagina>Compradores</TituloPagina>
            <p className="-mt-3 mb-5 wrap-anywhere">
                <strong>{rifa.titulo}</strong>
                <span className="text-tinta-suave">
                    {' '}
                    · {vendidos} de {rifa.total} vendidos · {formatarMoeda(vendidos * rifa.preco)}{' '}
                    (fictício)
                </span>
            </p>

            {compradores.length === 0 ? (
                <EstadoVazio
                    titulo="Ninguém comprou ainda"
                    instrucao="Quando alguém comprar, o nome e os números aparecem aqui."
                    acao={<ButtonLink href={`/rifas/${rifa.id}`}>Ver a rifa</ButtonLink>}
                />
            ) : (
                <>
                    <label htmlFor="busca" className="text-sm font-semibold text-grafite">
                        De quem é o número?
                    </label>
                    <div className="relative mt-1 mb-5 max-w-xl">
                        <Search
                            aria-hidden="true"
                            className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-tinta-suave"
                        />
                        <input
                            id="busca"
                            type="search"
                            autoComplete="off"
                            enterKeyHint="search"
                            placeholder="Número ou nome"
                            value={busca}
                            onChange={(e) => setBusca(e.target.value)}
                            className="min-h-12 w-full rounded-tile border-2 border-grafite bg-branco pr-3 pl-10 text-grafite placeholder:text-tinta-suave"
                        />
                    </div>
                    <p role="status" className="mb-4 font-semibold empty:hidden">
                        {aviso}
                    </p>
                    <ul className="grid items-start gap-4 lg:grid-cols-2">
                        {lista.map((c, i) => (
                            <Cartao
                                key={`${c.nome}-${c.numeros[0]}-${i}`}
                                comprador={c}
                                rifa={rifa}
                                procurado={numero}
                            />
                        ))}
                    </ul>
                </>
            )}
        </AppLayout>
    );
}

function Cartao({
    comprador,
    rifa,
    procurado,
}: {
    comprador: Comprador;
    rifa: Props['rifa'];
    procurado: number | null;
}) {
    const { nome, numeros } = comprador;
    const [tudo, setTudo] = useState(false);
    // O número procurado aparece mesmo quando a lista está recolhida.
    const visiveis =
        tudo || numeros.length <= NUMEROS_VISIVEIS
            ? numeros
            : numeros.filter((n, i) => i < NUMEROS_VISIVEIS || n === procurado);

    return (
        <li className="rounded-ticket border-2 border-grafite bg-branco p-4 shadow-dura">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <h2 className="font-display-wide text-xl leading-tight wrap-anywhere">{nome}</h2>
                <p className="text-sm text-tinta-suave tabular-nums">
                    {numeros.length === 1 ? '1 número' : `${numeros.length} números`} ·{' '}
                    {formatarMoeda(numeros.length * rifa.preco)}
                </p>
            </div>
            <ul className="mt-3 flex flex-wrap gap-2" aria-label={`Números de ${nome}`}>
                {visiveis.map((n) => (
                    <li
                        key={n}
                        className={`numero-display inline-flex h-9 min-w-11 items-center justify-center rounded-tile border-2 border-grafite px-2 text-base ${
                            n === procurado ? 'bg-azul text-branco' : 'bg-papel text-grafite'
                        }`}
                    >
                        {formatarNumero(n, rifa.total)}
                    </li>
                ))}
            </ul>
            {numeros.length > NUMEROS_VISIVEIS && (
                <button
                    type="button"
                    aria-expanded={tudo}
                    onClick={() => setTudo(!tudo)}
                    className="mt-2 min-h-11 font-semibold underline underline-offset-4"
                >
                    {tudo ? 'Ver menos' : `Ver os ${numeros.length} números`}
                    <span className="sr-only"> de {nome}</span>
                </button>
            )}
        </li>
    );
}
