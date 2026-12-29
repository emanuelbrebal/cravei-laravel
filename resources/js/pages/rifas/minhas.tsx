import { Head, Link, router, usePage } from '@inertiajs/react';
import { CalendarDays, Eye, EyeOff, Pencil, Plus, Users } from 'lucide-react';
import { type ReactNode, useState } from 'react';

import { BarraVendidos } from '@/components/rifa-card';
import { Aviso, EstadoVazio } from '@/components/ui/aviso';
import { Button, ButtonLink } from '@/components/ui/button';
import Folha from '@/components/ui/folha';
import Ticket, { NumeroBilhete } from '@/components/ui/ticket';
import { useTelaLarga } from '@/hooks/use-tela-larga';
import AppLayout, { TituloPagina } from '@/layouts/app-layout';
import { formatarMoeda, formatarSorteio } from '@/lib/format';
import { rumo } from '@/lib/navegacao';
import { depoisDeFechar } from '@/lib/voltar';
import type { SharedData } from '@/types';
import type { MinhaRifa } from '@/types/rifa';

interface ListaProps {
    rifas: MinhaRifa[];
    arrecadado: number;
    acao: (rifa: MinhaRifa) => ReactNode;
}

export default function MinhasRifas({
    rifas,
    total_arrecadado,
}: {
    rifas: MinhaRifa[];
    total_arrecadado: number;
}) {
    const { flash } = usePage<SharedData>().props;
    const largo = useTelaLarga();
    const [desativando, setDesativando] = useState<MinhaRifa | null>(null);

    const mudar = (rifa: MinhaRifa, para: 'ativar' | 'desativar') =>
        router.patch(`/rifas/${rifa.id}/${para}`, {}, { preserveScroll: true });

    const criar = (
        <ButtonLink href="/rifas/criar">
            <Plus aria-hidden="true" className="size-5" />
            Criar rifa
        </ButtonLink>
    );

    const Lista = largo ? Tabela : Cartoes;

    return (
        <AppLayout painel>
            <Head title="Minhas rifas" />
            <TituloPagina acao={largo && rifas.length > 0 ? criar : undefined}>
                Minhas rifas
            </TituloPagina>

            {flash.success && (
                <Aviso tom="sucesso" role="status" className="mb-4">
                    {flash.success}
                </Aviso>
            )}

            {rifas.length === 0 ? (
                <EstadoVazio
                    titulo="Você ainda não criou rifas"
                    instrucao="Informe o prêmio, o preço por número e a quantidade. Os números são gerados na hora."
                    acao={criar}
                />
            ) : (
                <Lista
                    rifas={rifas}
                    arrecadado={total_arrecadado}
                    acao={(r) => (
                        <>
                            <ButtonLink
                                href={`/rifas/${r.id}/editar`}
                                viewTransition={rumo('entrar')}
                                variant="contorno"
                                compacto
                            >
                                <Pencil aria-hidden="true" className="size-4" />
                                Editar
                                <span className="sr-only"> {r.titulo}</span>
                            </ButtonLink>
                            <Button
                                variant="contorno"
                                // Só desativar pergunta: tira a rifa da vista dos compradores.
                                onClick={() => (r.ativa ? setDesativando(r) : mudar(r, 'ativar'))}
                                aria-haspopup={r.ativa ? 'dialog' : undefined}
                                compacto
                            >
                                {r.ativa ? 'Desativar' : 'Ativar'}
                                <span className="sr-only"> {r.titulo}</span>
                            </Button>
                        </>
                    )}
                />
            )}

            <Folha
                aberta={desativando !== null}
                aoFechar={() => setDesativando(null)}
                titulo="Desativar esta rifa?"
                subtitulo={desativando?.titulo}
                acoes={
                    <>
                        <Button
                            variant="azul"
                            onClick={() => {
                                const rifa = desativando;
                                setDesativando(null);
                                if (rifa) depoisDeFechar(() => mudar(rifa, 'desativar'));
                            }}
                        >
                            Desativar
                        </Button>
                        <Button variant="contorno" onClick={() => setDesativando(null)}>
                            Cancelar
                        </Button>
                    </>
                }
            >
                <p>
                    Ela some da lista e ninguém mais compra. Quem já comprou continua com os
                    números. Você pode ativar de novo quando quiser.
                </p>
            </Folha>
        </AppLayout>
    );
}

function Situacao({ ativa }: { ativa: boolean }) {
    const Icone = ativa ? Eye : EyeOff;
    return (
        <span
            className={`inline-flex items-center gap-1 rounded-pill border-2 px-2.5 py-0.5 text-xs font-bold whitespace-nowrap ${
                ativa
                    ? 'border-grafite bg-accent text-grafite'
                    : 'border-dashed border-grafite bg-branco text-tinta-suave'
            }`}
        >
            <Icone aria-hidden="true" className="size-3.5" />
            {ativa ? 'Ativa' : 'Desativada'}
        </span>
    );
}

const linkDaRifa =
    'font-display-wide inline-flex min-h-11 items-center text-xl leading-tight wrap-anywhere text-grafite underline decoration-grafite/40 underline-offset-4 hover:decoration-grafite';

/** Celular e tablet: um cartão por rifa. */
function Cartoes({ rifas, arrecadado, acao }: ListaProps) {
    return (
        <>
            <div className="mb-5 rounded-ticket border-2 border-grafite bg-grafite px-5 py-3 text-papel">
                <p className="text-sm text-nevoa">Total arrecadado (fictício)</p>
                <p className="numero-display text-3xl text-accent">{formatarMoeda(arrecadado)}</p>
            </div>
            <ul className="grid gap-4">
                {rifas.map((r) => (
                    <li key={r.id}>
                        <Ticket
                            canhoto={<NumeroBilhete numero={r.id} />}
                            className="[--canhoto:2.75rem]"
                        >
                            <div className="flex flex-col gap-2.5 p-4 pt-2">
                                <div className="flex flex-wrap items-center justify-between gap-x-3">
                                    <h2 className="min-w-0">
                                        <Link
                                            href={`/rifas/${r.id}`}
                                            viewTransition={rumo('entrar')}
                                            className={linkDaRifa}
                                        >
                                            {r.titulo}
                                        </Link>
                                    </h2>
                                    <Situacao ativa={r.ativa} />
                                </div>
                                <p className="flex items-center gap-1.5 text-sm text-tinta-suave">
                                    <CalendarDays aria-hidden="true" className="size-4 shrink-0" />
                                    Sorteio: {formatarSorteio(r.data_sorteio, r.hora_sorteio)}
                                </p>
                                <BarraVendidos vendidos={r.vendidos} total={r.total} />
                                <dl className="grid grid-cols-[repeat(auto-fit,minmax(5.5rem,1fr))] gap-x-3 gap-y-1 text-sm">
                                    <Dado termo="Vendidos">
                                        {r.vendidos}/{r.total}
                                    </Dado>
                                    <Dado termo="Preço">{formatarMoeda(r.preco)}</Dado>
                                    <Dado termo="Arrecadado">{formatarMoeda(r.arrecadado)}</Dado>
                                </dl>
                                <div className="flex flex-wrap gap-2 [&>*]:flex-1">
                                    {r.vendidos > 0 && (
                                        <ButtonLink
                                            href={`/rifas/${r.id}/compradores`}
                                            viewTransition={rumo('entrar')}
                                            variant="contorno"
                                            compacto
                                        >
                                            <Users aria-hidden="true" className="size-4" />
                                            Compradores
                                            <span className="sr-only"> de {r.titulo}</span>
                                        </ButtonLink>
                                    )}
                                    {acao(r)}
                                </div>
                            </div>
                        </Ticket>
                    </li>
                ))}
            </ul>
        </>
    );
}

function Dado({ termo, children }: { termo: string; children: ReactNode }) {
    return (
        <div>
            <dt className="text-tinta-suave">{termo}</dt>
            <dd className="font-semibold text-grafite tabular-nums">{children}</dd>
        </div>
    );
}

/** A partir de 1024 px: linhas comparáveis, com o total no rodapé. */
function Tabela({ rifas, arrecadado, acao }: ListaProps) {
    const vendidos = rifas.reduce((soma, r) => soma + r.vendidos, 0);
    const total = rifas.reduce((soma, r) => soma + r.total, 0);
    const celula = 'px-4 py-3';
    const numero = `${celula} text-right tabular-nums whitespace-nowrap`;

    return (
        <div className="overflow-hidden rounded-ticket border-2 border-grafite bg-branco shadow-dura">
            <table className="w-full border-collapse text-left text-sm text-grafite">
                <caption className="sr-only">Suas rifas, com vendas e sorteio</caption>
                <thead className="border-b-2 border-grafite bg-papel">
                    <tr className="[&>th]:font-semibold">
                        <th scope="col" className={celula}>
                            Rifa
                        </th>
                        <th scope="col" className={celula}>
                            Situação
                        </th>
                        <th scope="col" className={celula}>
                            Sorteio
                        </th>
                        <th scope="col" className={celula}>
                            Vendidos
                        </th>
                        <th scope="col" className={numero}>
                            Preço
                        </th>
                        <th scope="col" className={numero}>
                            Arrecadado
                        </th>
                        <th scope="col" className={celula}>
                            <span className="sr-only">Ações</span>
                        </th>
                    </tr>
                </thead>
                <tbody className="divide-y-2 divide-dashed divide-grafite/25">
                    {rifas.map((r) => (
                        <tr key={r.id}>
                            <th scope="row" className={`${celula} min-w-44 font-normal`}>
                                <span className="block text-xs text-tinta-suave tabular-nums">
                                    Nº {String(r.id).padStart(3, '0')}
                                </span>
                                <Link
                                    href={`/rifas/${r.id}`}
                                    viewTransition={rumo('entrar')}
                                    className={linkDaRifa}
                                >
                                    {r.titulo}
                                </Link>
                            </th>
                            <td className={celula}>
                                <Situacao ativa={r.ativa} />
                            </td>
                            <td className={`${celula} whitespace-nowrap tabular-nums`}>
                                {formatarSorteio(r.data_sorteio, r.hora_sorteio)}
                            </td>
                            <td className={`${celula} min-w-36`}>
                                <span className="mb-1 block tabular-nums">
                                    <strong>{r.vendidos}</strong>/{r.total}
                                </span>
                                <BarraVendidos vendidos={r.vendidos} total={r.total} />
                                {r.vendidos > 0 && (
                                    <Link
                                        href={`/rifas/${r.id}/compradores`}
                                        viewTransition={rumo('entrar')}
                                        className="inline-flex min-h-11 items-center font-semibold underline decoration-grafite/40 underline-offset-4 hover:decoration-grafite"
                                    >
                                        Ver compradores
                                        <span className="sr-only"> de {r.titulo}</span>
                                    </Link>
                                )}
                            </td>
                            <td className={numero}>{formatarMoeda(r.preco)}</td>
                            <td className={`${numero} font-semibold`}>
                                {formatarMoeda(r.arrecadado)}
                            </td>
                            <td className={celula}>
                                <div className="flex justify-end gap-2">{acao(r)}</div>
                            </td>
                        </tr>
                    ))}
                </tbody>
                <tfoot className="superficie-escura bg-grafite text-papel">
                    <tr>
                        <th scope="row" colSpan={3} className={`${celula} font-semibold`}>
                            Total
                            <span className="ml-2 font-normal text-nevoa">
                                valores fictícios (vendidos × preço)
                            </span>
                        </th>
                        <td className={`${celula} tabular-nums`}>
                            <strong>{vendidos}</strong>/{total}
                        </td>
                        <td />
                        <td className={`${numero} numero-display text-xl text-accent`}>
                            {formatarMoeda(arrecadado)}
                        </td>
                        <td />
                    </tr>
                </tfoot>
            </table>
        </div>
    );
}
