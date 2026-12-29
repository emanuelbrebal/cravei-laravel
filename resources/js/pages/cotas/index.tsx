import { Head, Link } from '@inertiajs/react';
import { CalendarDays, Check } from 'lucide-react';

import { EstadoVazio } from '@/components/ui/aviso';
import { ButtonLink } from '@/components/ui/button';
import Ticket, { NumeroBilhete } from '@/components/ui/ticket';
import AppLayout, { TituloPagina } from '@/layouts/app-layout';
import { formatarData, formatarNumero } from '@/lib/format';
import { rumo } from '@/lib/navegacao';
import type { CotasDaRifa } from '@/types/rifa';

function Grupo({ titulo, itens }: { titulo: string; itens: CotasDaRifa[] }) {
    if (itens.length === 0) return null;

    return (
        <section className="mt-8 first:mt-0">
            <h2 className="mb-4 font-display-wide text-2xl text-grafite">{titulo}</h2>
            <ul className="grid gap-4">
                {itens.map((c) => (
                    <li key={c.rifa_id}>
                        <Ticket
                            canhoto={<NumeroBilhete numero={c.rifa_id} />}
                            className={`[--canhoto:2.75rem] ${c.ativa ? '' : 'grayscale-[0.4]'}`}
                        >
                            <div className="flex flex-col gap-2 p-4 pt-2">
                                <h3 className="font-display-wide text-xl leading-tight wrap-anywhere text-grafite">
                                    {/* Rifa desativada não abre para o comprador. */}
                                    {c.ativa ? (
                                        <Link
                                            href={`/rifas/${c.rifa_id}`}
                                            viewTransition={rumo('entrar')}
                                            className="inline-flex min-h-11 items-center underline decoration-grafite/40 underline-offset-4 hover:decoration-grafite"
                                        >
                                            {c.titulo}
                                        </Link>
                                    ) : (
                                        c.titulo
                                    )}
                                </h3>
                                <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-tinta-suave">
                                    <span className="inline-flex items-center gap-1.5">
                                        <CalendarDays aria-hidden="true" className="size-4" />
                                        Sorteio: {formatarData(c.data_sorteio)}
                                    </span>
                                    <span>
                                        {c.numeros.length} de {c.total} números
                                    </span>
                                    <span className="rounded-pill border-2 border-grafite px-2 py-0.5 font-semibold text-grafite">
                                        chance de {c.chance.toLocaleString('pt-BR')}%
                                    </span>
                                </p>
                                <div>
                                    <p className="sr-only">
                                        Seus números:{' '}
                                        {c.numeros
                                            .map((n) => formatarNumero(n, c.total))
                                            .join(', ')}
                                    </p>
                                    <ul aria-hidden="true" className="flex flex-wrap gap-2">
                                        {c.numeros.map((n) => (
                                            <li
                                                key={n}
                                                className="numero-display relative inline-flex h-10 min-w-12 items-center justify-center rounded-tile border-2 border-grafite bg-meu pr-4 pl-3 text-lg text-grafite"
                                            >
                                                <Check
                                                    className="absolute top-0.5 right-0.5 size-3"
                                                    strokeWidth={3}
                                                />
                                                {formatarNumero(n, c.total)}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </Ticket>
                    </li>
                ))}
            </ul>
        </section>
    );
}

export default function MinhasCotas({
    ativas,
    encerradas,
}: {
    ativas: CotasDaRifa[];
    encerradas: CotasDaRifa[];
}) {
    const vazio = ativas.length === 0 && encerradas.length === 0;

    return (
        <AppLayout>
            <Head title="Minhas cotas" />
            <TituloPagina>Minhas cotas</TituloPagina>
            {vazio && (
                <EstadoVazio
                    titulo="Você ainda não comprou números"
                    instrucao="Escolha uma rifa, toque nos números que quiser e confirme. Eles aparecem aqui em laranja."
                    acao={<ButtonLink href="/rifas">Ver rifas</ButtonLink>}
                />
            )}
            <Grupo titulo="Rifas ativas" itens={ativas} />
            <Grupo titulo="Rifas encerradas" itens={encerradas} />
        </AppLayout>
    );
}
