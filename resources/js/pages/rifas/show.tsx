import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, CalendarDays, Users } from 'lucide-react';
import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import ConfirmarCompraModal from '@/components/confirmar-compra-modal';
import NumberGrid, { Legenda } from '@/components/number-grid';
import AcharNumero from '@/components/rifa/achar-numero';
import BarraDeCompra, { AvisoDaBarra, ResultadoDaBusca } from '@/components/rifa/barra-de-compra';
import LinhaDeFaixas from '@/components/rifa/linha-de-faixas';
import { BarraVendidos, FotoDoPremio } from '@/components/rifa-card';
import { Aviso } from '@/components/ui/aviso';
import { Button, ButtonLink } from '@/components/ui/button';
import Ticket, { NumeroBilhete } from '@/components/ui/ticket';
import { useSelecao } from '@/hooks/use-selecao';
import AppLayout from '@/layouts/app-layout';
import { indiceDaFaixa, livreMaisPerto, montarFaixas, TAMANHO_DA_FAIXA } from '@/lib/faixas';
import { formatarMoeda, formatarNumero, formatarSorteio } from '@/lib/format';
import { guardar } from '@/lib/guardados';
import { ouvirFalha } from '@/lib/navegacao';
import type { SharedData } from '@/types';
import type { NumeroRifa, RifaDetalhe } from '@/types/rifa';

interface ShowProps {
    rifa: RifaDetalhe;
    numeros: NumeroRifa[];
    limite: number;
    pode_comprar: boolean;
    dono: boolean;
}

export default function RifaShow({ rifa, numeros, limite, pode_comprar, dono }: ShowProps) {
    const { auth } = usePage<SharedData>().props;
    const visitante = auth.user === null;
    const escolhe = pode_comprar || visitante;
    const deVisitante = `escolha:${rifa.id}:visitante`;

    const { selecionados, alternar, limpar, manter, limiteAtingido } = useSelecao(
        limite,
        // Cada conta tem a sua escolha; a de visitante passa para o comprador que entrar.
        visitante ? deVisitante : pode_comprar ? `escolha:${rifa.id}:${auth.user?.id}` : undefined,
        pode_comprar ? deVisitante : undefined,
    );
    useEffect(() => {
        if (escolhe) return;
        // Entrou com conta que não compra: a escolha de visitante não serve mais.
        limpar();
        guardar(deVisitante, null);
    }, [escolhe, limpar, deVisitante]);
    const escolhidos = useMemo(() => [...selecionados].sort((a, b) => a - b), [selecionados]);
    const [folha, setFolha] = useState(false);
    const [comprados, setComprados] = useState<number[] | null>(null);
    const [processando, setProcessando] = useState(false);
    const enviando = useRef(false); // trava duplo clique antes do re-render
    const [aviso, setAviso] = useState('');
    const [erro, setErro] = useState<ReactNode>('');

    const nome = useCallback((n: number) => formatarNumero(n, rifa.total), [rifa.total]);

    // A grade nova do servidor manda: o que foi vendido no meio-tempo sai da escolha, com aviso.
    useEffect(() => {
        const status = new Map(numeros.map((n) => [n.numero, n.status]));
        const sairam = manter((n) => status.get(n) === 'livre').filter(
            (n) => status.get(n) === 'vendido',
        );
        if (sairam.length > 0) {
            setAviso(
                sairam.length === 1
                    ? `O ${nome(sairam[0])} acabou de ser vendido e saiu da sua escolha.`
                    : `Acabaram de ser vendidos e saíram da sua escolha: ${sairam.map(nome).join(', ')}.`,
            );
        }
    }, [numeros, manter, nome]);

    const faixas = useMemo(() => montarFaixas(numeros), [numeros]);
    const emFaixas = numeros.length > TAMANHO_DA_FAIXA;
    const [indice, setIndice] = useState(() =>
        escolhidos.length > 0 && escolhidos[0] <= numeros.length
            ? indiceDaFaixa(escolhidos[0])
            : Math.max(
                  0,
                  faixas.findIndex((f) => f.livres > 0),
              ),
    );
    const faixa = faixas[indice];

    const [achado, setAchado] = useState<number | null>(null);
    const [resultado, setResultado] = useState<{ numero: number; perto: number | null } | null>(
        null,
    );
    // Aonde rolar e pôr o foco depois que a faixa certa estiver na tela.
    const [destino, setDestino] = useState<{ rolar: string; focar: string[] } | null>(null);
    useEffect(() => {
        if (!destino) return;
        document.getElementById(destino.rolar)?.scrollIntoView?.({ block: 'center' });
        destino.focar
            .map((id) => document.getElementById(id) as HTMLButtonElement | null)
            .find((el) => el && !el.disabled)
            ?.focus({ preventScroll: true });
    }, [destino]);

    const limparAvisos = () => {
        setAviso('');
        setErro('');
        setResultado(null);
        setAchado(null);
    };

    const mostrar = (numero: number) => {
        setIndice(indiceDaFaixa(numero));
        setAchado(numero);
        setDestino({
            rolar: `numero-${numero}`,
            focar: [`numero-${numero}`, 'escolher-achado', 'fechar-achado'],
        });
    };

    const achar = (numero: number) => {
        limparAvisos();
        const vendido = numeros[numero - 1]?.status === 'vendido';
        setResultado({
            numero,
            perto: vendido ? livreMaisPerto(numeros, numero, selecionados) : null,
        });
        mostrar(numero);
    };

    const tocar = (numero: number) => {
        limparAvisos();
        alternar(numero);
    };

    const escolherSugerido = (numero: number) => {
        limparAvisos();
        alternar(numero);
        mostrar(numero);
    };

    const irParaFaixa = (novo: number) => {
        limparAvisos();
        setIndice(novo);
        setDestino({ rolar: 'escolha', focar: [`faixa-${novo}`] });
    };

    const abrirConfirmacao = () => {
        if (escolhidos.length === 0) {
            setErro('Toque nos números que você quer antes de comprar.');
            return;
        }
        limparAvisos();
        setComprados(null);
        setFolha(true);
    };

    const confirmar = () => {
        if (enviando.current) return;
        enviando.current = true;
        setProcessando(true);
        let respondeu = false;
        const falha = ouvirFalha();
        router.post(
            `/rifas/${rifa.id}/comprar`,
            { numeros: escolhidos },
            {
                preserveScroll: true,
                onSuccess: (pagina) => {
                    respondeu = true;
                    const feitos = (pagina.props as unknown as SharedData).flash.numeros_comprados;
                    if (feitos.length === 0) return; // a sessão caiu e a resposta foi a tela de entrar
                    setComprados(feitos);
                    limpar();
                },
                onError: (erros) => {
                    respondeu = true;
                    setFolha(false);
                    setErro(`Nada foi comprado. ${erros.compra ?? Object.values(erros)[0] ?? ''}`);
                },
                onFinish: () => {
                    enviando.current = false;
                    setProcessando(false);
                    const status = falha.parar();
                    if (respondeu) return;
                    setFolha(false);
                    if (status === 419) {
                        setErro(
                            <>
                                Sua sessão expirou.{' '}
                                <Link
                                    href={`/login?rifa=${rifa.id}`}
                                    className="font-semibold underline underline-offset-2"
                                >
                                    Entre de novo
                                </Link>
                                . Sua escolha fica guardada.
                            </>,
                        );
                    } else if (status) {
                        setErro(
                            'O servidor falhou. Veja em Minhas cotas se a compra entrou antes de tentar de novo.',
                        );
                    } else {
                        setErro(
                            'Sem conexão. Veja em Minhas cotas se a compra entrou antes de tentar de novo.',
                        );
                    }
                },
            },
        );
    };

    const livres = numeros.filter((n) => n.status === 'livre').length;

    const avisos = (
        <>
            {limiteAtingido && (
                <AvisoDaBarra tom="erro">
                    Limite de {limite} números por compra. Tire um para trocar.
                </AvisoDaBarra>
            )}
            {(erro || aviso) && (
                <AvisoDaBarra tom={erro ? 'erro' : 'info'}>
                    {erro || aviso}
                    {erro && aviso ? ' Sua escolha foi atualizada.' : ''}
                </AvisoDaBarra>
            )}
            {resultado && (
                <ResultadoDaBusca
                    {...lerResultado(resultado, numeros, selecionados, nome)}
                    aoEscolher={escolhe ? (n) => escolherSugerido(n) : undefined}
                    aoFechar={() => {
                        setResultado(null);
                        document.getElementById('achar')?.focus({ preventScroll: true });
                    }}
                />
            )}
        </>
    );

    const rodape =
        escolhe && livres > 0 ? (
            <BarraDeCompra
                numeros={escolhidos}
                preco={rifa.preco}
                total={rifa.total}
                visitante={visitante}
                rifa={rifa.id}
                aoTirar={tocar}
                aoLimpar={() => {
                    limparAvisos();
                    limpar();
                }}
                aoComprar={abrirConfirmacao}
            >
                {avisos}
            </BarraDeCompra>
        ) : (
            <BarraSemCompra dono={dono} esgotada={escolhe}>
                {avisos}
            </BarraSemCompra>
        );

    return (
        <AppLayout
            voltar={
                dono
                    ? { href: '/minhas-rifas', rotulo: 'Minhas rifas' }
                    : { href: '/rifas', rotulo: 'Rifas' }
            }
            rodape={rodape}
        >
            <Head title={rifa.titulo} />

            <Ticket
                as="section"
                aria-labelledby="titulo-rifa"
                canhoto={
                    <div className="flex w-full items-center justify-between gap-3 text-sm">
                        <NumeroBilhete numero={rifa.id} />
                        <p
                            className={
                                livres === 0 ? 'font-semibold text-erro' : 'text-tinta-suave'
                            }
                        >
                            {livres === 0 ? (
                                'Esgotada'
                            ) : (
                                <>
                                    <strong className="text-grafite">{livres}</strong> de{' '}
                                    {rifa.total} livres
                                </>
                            )}
                        </p>
                    </div>
                }
                className="[--canhoto:2.5rem]"
            >
                <div className="flex flex-col gap-3 p-3 pb-2.5">
                    <div className="flex flex-wrap items-start gap-3">
                        <FotoDoPremio
                            src={rifa.imagem}
                            alt={`Prêmio: ${rifa.premiacao}`}
                            className="aspect-square w-28 shrink-0 @md:w-36"
                        />
                        <div className="flex min-w-32 flex-1 flex-col items-start gap-2">
                            <h1
                                id="titulo-rifa"
                                className="font-display-wide text-2xl leading-none wrap-anywhere text-grafite @md:text-3xl"
                            >
                                {rifa.titulo}
                            </h1>
                            <p className="rounded-pill border-2 border-grafite bg-accent px-3 py-0.5 text-sm font-bold whitespace-nowrap text-grafite">
                                {formatarMoeda(rifa.preco)}
                                <span className="font-medium"> /número</span>
                            </p>
                            <p className="text-sm wrap-anywhere">
                                <span className="sr-only">Prêmio: </span>
                                {rifa.premiacao}
                            </p>
                        </div>
                    </div>
                    {!rifa.ativado && <Aviso tom="info">Desativada: só você vê esta rifa.</Aviso>}
                    <dl className="flex flex-col gap-1 text-sm">
                        <Dado icone={<CalendarDays />} termo="Sorteio">
                            {formatarSorteio(rifa.data_sorteio, rifa.hora_sorteio)}
                        </Dado>
                        <Dado icone={<Users />} termo="Organizador">
                            {rifa.organizador}
                        </Dado>
                    </dl>
                    <BarraVendidos vendidos={rifa.total - livres} total={rifa.total} />
                </div>
            </Ticket>

            <section aria-labelledby="escolha" className="mt-6 flex flex-col gap-3">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <h2 id="escolha" className="font-display-wide text-2xl text-grafite">
                        {escolhe ? 'Escolha seus números' : 'Números'}
                    </h2>
                    {escolhe && (
                        <p className="text-sm text-tinta-suave">Até {limite} por compra.</p>
                    )}
                </div>
                {emFaixas && (
                    <>
                        <AcharNumero total={rifa.total} aoAchar={achar} />
                        <LinhaDeFaixas
                            faixas={faixas}
                            atual={indice}
                            selecionados={selecionados}
                            aoTrocar={(i) => {
                                limparAvisos();
                                setIndice(i);
                            }}
                        />
                    </>
                )}
                <NumberGrid
                    emCinco
                    numeros={faixa?.numeros ?? []}
                    total={rifa.total}
                    selecionados={selecionados}
                    onToggle={tocar}
                    desabilitada={!escolhe}
                    achado={achado}
                />
                {emFaixas && (
                    <div className="flex justify-between gap-3">
                        {indice > 0 && (
                            <Button
                                variant="contorno"
                                compacto
                                onClick={() => irParaFaixa(indice - 1)}
                            >
                                <ArrowLeft aria-hidden="true" className="size-4" />
                                <span className="sr-only">Faixa anterior: </span>
                                {faixas[indice - 1].inicio}–{faixas[indice - 1].fim}
                            </Button>
                        )}
                        {indice < faixas.length - 1 && (
                            <Button
                                variant="contorno"
                                compacto
                                className="ml-auto"
                                onClick={() => irParaFaixa(indice + 1)}
                            >
                                <span className="sr-only">Próxima faixa: </span>
                                {faixas[indice + 1].inicio}–{faixas[indice + 1].fim}
                                <ArrowRight aria-hidden="true" className="size-4" />
                            </Button>
                        )}
                    </div>
                )}
                <Legenda className="mt-1" />
            </section>

            <ConfirmarCompraModal
                aberta={folha}
                comprados={comprados}
                numeros={escolhidos}
                preco={rifa.preco}
                total={rifa.total}
                titulo={rifa.titulo}
                bilhete={rifa.id}
                processando={processando}
                onConfirmar={confirmar}
                onCancelar={() => setFolha(false)}
            />
        </AppLayout>
    );
}

/** O que dizer sobre o número procurado, e qual oferecer. */
function lerResultado(
    { numero, perto }: { numero: number; perto: number | null },
    numeros: NumeroRifa[],
    selecionados: ReadonlySet<number>,
    nome: (n: number) => string,
): { texto: string; sugerido: number | null; sugestao: string } {
    const status = numeros[numero - 1]?.status;
    if (status === 'vendido') {
        return {
            texto:
                perto === null
                    ? `${nome(numero)} já foi vendido, e não sobrou livre.`
                    : `${nome(numero)} já foi vendido. Livre mais perto: ${nome(perto)}.`,
            sugerido: perto,
            sugestao: perto === null ? '' : `Escolher ${nome(perto)}`,
        };
    }
    if (status === 'meu') return { texto: `${nome(numero)} é seu.`, sugerido: null, sugestao: '' };
    if (selecionados.has(numero)) {
        return { texto: `${nome(numero)} já está na sua escolha.`, sugerido: null, sugestao: '' };
    }
    return { texto: `${nome(numero)} está livre.`, sugerido: numero, sugestao: 'Escolher' };
}

/** Rodapé de quem não compra aqui: a dona da rifa, outra instituição, ou rifa esgotada. */
function BarraSemCompra({
    dono,
    esgotada,
    children,
}: {
    dono: boolean;
    esgotada: boolean;
    children: ReactNode;
}) {
    return (
        <div className="flex flex-col gap-2 px-(--margem) pt-2.5 pb-1">
            <div aria-live="polite" className="flex flex-col gap-2 empty:hidden">
                {children}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                <p className="min-w-40 flex-1 text-sm">
                    <strong className="block text-base">
                        {dono ? 'Esta rifa é sua' : esgotada ? 'Esgotada' : 'Conta de instituição'}
                    </strong>
                    <span className="text-nevoa">
                        {dono
                            ? 'É assim que os compradores a veem.'
                            : esgotada
                              ? 'Todos os números foram vendidos.'
                              : 'Só conta de comprador compra números.'}
                    </span>
                </p>
                <ButtonLink href={esgotada ? '/rifas' : '/minhas-rifas'}>
                    {esgotada ? 'Outras rifas' : 'Minhas rifas'}
                </ButtonLink>
            </div>
        </div>
    );
}

function Dado({
    icone,
    termo,
    children,
}: {
    icone: ReactNode;
    termo: string;
    children: ReactNode;
}) {
    return (
        <div className="flex items-start gap-2">
            <dt className="flex shrink-0 items-center gap-1.5 text-tinta-suave [&>svg]:size-4">
                <span aria-hidden="true" className="[&>svg]:size-4">
                    {icone}
                </span>
                {termo}
            </dt>
            <dd className="min-w-0 font-medium wrap-anywhere text-grafite">{children}</dd>
        </div>
    );
}
