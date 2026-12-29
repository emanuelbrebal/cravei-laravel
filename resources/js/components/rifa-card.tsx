import { Link } from '@inertiajs/react';
import { CalendarDays, ImageOff } from 'lucide-react';

import Ticket, { NumeroBilhete } from '@/components/ui/ticket';
import { formatarData, formatarMoeda } from '@/lib/format';
import { rumo } from '@/lib/navegacao';
import type { RifaResumo } from '@/types/rifa';

/** Barra de números livres: texto sempre presente; esgotada usa listras, não só cor. */
export function BarraLivres({ livres, total }: { livres: number; total: number }) {
    const esgotada = total > 0 && livres === 0;

    return (
        <div>
            <BarraVendidos vendidos={total - livres} total={total} />
            <p
                className={`mt-1 text-sm ${esgotada ? 'font-semibold text-erro' : 'text-tinta-suave'}`}
            >
                {esgotada ? (
                    'Esgotada'
                ) : (
                    <>
                        <strong className="font-semibold text-grafite">{livres}</strong> de {total}{' '}
                        números livres
                    </>
                )}
            </p>
        </div>
    );
}

/** Só a barra: quem usa escreve o número ao lado. */
export function BarraVendidos({ vendidos, total }: { vendidos: number; total: number }) {
    const esgotada = total > 0 && vendidos >= total;
    const pct = total > 0 ? Math.round((vendidos / total) * 100) : 0;

    return (
        <div
            aria-hidden="true"
            className={`h-3 overflow-hidden rounded-pill border-2 border-grafite ${
                esgotada ? 'listras' : 'bg-branco'
            }`}
        >
            {!esgotada && <div className="h-full bg-grafite" style={{ width: `${pct}%` }} />}
        </div>
    );
}

/** Foto do prêmio, ou o aviso de que não tem. O tamanho vem de quem usa. */
export function FotoDoPremio({
    src,
    alt,
    className = '',
}: {
    src: string | null;
    alt: string;
    className?: string;
}) {
    return (
        <div
            className={`overflow-hidden rounded-tile border-2 border-grafite bg-papel ${className}`}
        >
            {src ? (
                <img src={src} alt={alt} loading="lazy" className="size-full object-cover" />
            ) : (
                <div className="flex size-full flex-col items-center justify-center gap-1 p-1 text-center text-tinta-suave">
                    <ImageOff aria-hidden="true" className="size-7" />
                    <span className="text-xs">Sem foto</span>
                </div>
            )}
        </div>
    );
}

/** Bilhete da lista. Sem `id`, é a prévia de uma rifa que ainda não existe: sem link e sem número. */
export default function RifaCard({ rifa }: { rifa: Omit<RifaResumo, 'id'> & { id?: number } }) {
    return (
        <Ticket
            canhoto={
                rifa.id === undefined ? (
                    <p className="text-sm font-semibold">Prévia do bilhete</p>
                ) : (
                    <NumeroBilhete numero={rifa.id} />
                )
            }
            className="[--canhoto:2.75rem]"
        >
            <div className="relative p-2 pb-0">
                <FotoDoPremio
                    src={rifa.imagem}
                    alt={`Prêmio: ${rifa.titulo}`}
                    className="aspect-[5/2]"
                />
                <p className="absolute top-4 left-4 rounded-pill border-2 border-grafite bg-accent px-3 py-1 text-sm font-bold text-grafite">
                    {formatarMoeda(rifa.preco)}
                    <span className="font-medium"> /número</span>
                </p>
            </div>
            <div className="flex flex-col gap-2 px-4 pt-3 pb-3">
                <h2 className="font-display-wide text-2xl leading-tight wrap-anywhere text-grafite">
                    {rifa.id === undefined ? (
                        rifa.titulo
                    ) : (
                        // Link estendido: o bilhete inteiro é clicável, o foco fica no título.
                        <Link
                            href={`/rifas/${rifa.id}`}
                            viewTransition={rumo('entrar')}
                            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-ticket focus-visible:after:outline-3 focus-visible:after:-outline-offset-8 focus-visible:after:outline-azul"
                        >
                            {rifa.titulo}
                        </Link>
                    )}
                </h2>
                <p className="flex items-center gap-1.5 text-sm text-tinta-suave">
                    <CalendarDays aria-hidden="true" className="size-4 shrink-0" />
                    Sorteio: {formatarData(rifa.data_sorteio)}
                </p>
                <BarraLivres livres={rifa.livres} total={rifa.total} />
            </div>
        </Ticket>
    );
}
