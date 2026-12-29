import { LogIn, Ticket as TicketIcon, X } from 'lucide-react';
import { type ReactNode, useRef } from 'react';

import BotaoEntrar from '@/components/botao-entrar';
import { Aviso } from '@/components/ui/aviso';
import { Button } from '@/components/ui/button';
import { formatarMoeda, formatarNumero } from '@/lib/format';

interface Props {
    numeros: number[];
    preco: number;
    total: number;
    /** Visitante escolhe antes e entra na hora de comprar. */
    visitante: boolean;
    rifa: number;
    /** Avisos: limite, número vendido, resultado da busca. */
    children?: ReactNode;
    aoTirar: (numero: number) => void;
    aoLimpar: () => void;
    aoComprar: () => void;
}

/** Rodapé da rifa: avisos, os números escolhidos em fichas e a ação. */
export default function BarraDeCompra({
    numeros,
    preco,
    total,
    visitante,
    rifa,
    children,
    aoTirar,
    aoLimpar,
    aoComprar,
}: Props) {
    const barra = useRef<HTMLDivElement>(null);
    const fichas = useRef<HTMLUListElement>(null);
    const qtd = numeros.length;

    // A ficha tocada some: o foco vai para a vizinha, ou para a barra se era a última.
    const tirar = (numero: number, i: number) => {
        const botoes = fichas.current?.querySelectorAll('button');
        const vizinha = qtd > 1 ? (botoes?.[i + 1 < qtd ? i + 1 : i - 1] ?? null) : null;
        (vizinha ?? barra.current)?.focus({ preventScroll: true }); // a ficha tocada já estava à vista
        aoTirar(numero);
    };

    return (
        <div
            ref={barra}
            role="region"
            aria-label="Sua escolha"
            tabIndex={-1}
            className="@container flex flex-col gap-2 px-(--margem) pt-2.5 pb-1 outline-none"
        >
            <div aria-live="polite" className="flex flex-col gap-2 empty:hidden">
                {children}
            </div>
            {qtd > 0 && (
                <ul
                    ref={fichas}
                    aria-label="Números escolhidos"
                    // `relative` prende aqui os textos só para leitor de tela, que senão alargam a página.
                    className="relative -mx-(--margem) flex [scrollbar-width:none] gap-2 overflow-x-auto px-(--margem) py-1 [&::-webkit-scrollbar]:hidden"
                >
                    {numeros.map((n, i) => (
                        <li key={n} className="shrink-0">
                            <button
                                type="button"
                                onClick={() => tirar(n, i)}
                                className="toque numero-display inline-flex min-h-11 items-center gap-1.5 rounded-tile border-2 border-papel/40 bg-azul pr-2 pl-3 text-lg text-branco hover:border-papel"
                            >
                                <span className="sr-only">Tirar o </span>
                                {formatarNumero(n, total)}
                                <X aria-hidden="true" className="size-4" strokeWidth={3} />
                            </button>
                        </li>
                    ))}
                    {qtd > 1 && (
                        <li className="shrink-0">
                            <button
                                type="button"
                                onClick={() => {
                                    barra.current?.focus({ preventScroll: true });
                                    aoLimpar();
                                }}
                                className="min-h-11 rounded-tile px-3 text-sm font-semibold text-papel underline underline-offset-4"
                            >
                                Tirar todos
                            </button>
                        </li>
                    )}
                </ul>
            )}
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                <p aria-live="polite" aria-atomic="true" className="leading-tight">
                    <span className="block text-sm text-nevoa">
                        {qtd === 1 ? '1 número' : `${qtd} números`}
                    </span>
                    <strong className="numero-display text-xl whitespace-nowrap @2xs:text-2xl">
                        {formatarMoeda(qtd * preco)}
                    </strong>
                </p>
                {visitante ? (
                    <BotaoEntrar papel="comprador" rifa={rifa}>
                        <LogIn aria-hidden="true" className="hidden size-5 @2xs:block" />
                        Entrar para comprar
                    </BotaoEntrar>
                ) : (
                    <Button
                        aria-disabled={qtd === 0 || undefined}
                        onClick={aoComprar}
                        className="aria-disabled:opacity-60"
                    >
                        <TicketIcon aria-hidden="true" className="hidden size-5 @2xs:block" />
                        Comprar
                    </Button>
                )}
            </div>
        </div>
    );
}

/** Resultado de "Achar um número": fica na barra, à vista mesmo com a grade rolada. */
export function ResultadoDaBusca({
    texto,
    sugerido,
    sugestao,
    aoEscolher,
    aoFechar,
}: {
    texto: string;
    /** Número oferecido, com o texto do botão. */
    sugerido: number | null;
    sugestao: string;
    aoEscolher?: (numero: number) => void;
    aoFechar: () => void;
}) {
    return (
        <div className="flex flex-wrap items-center justify-end gap-2">
            <p className="min-w-40 flex-1 text-sm font-medium">{texto}</p>
            {aoEscolher && sugerido !== null && (
                <Button
                    id="escolher-achado"
                    variant="ghost"
                    compacto
                    onClick={() => aoEscolher(sugerido)}
                >
                    {sugestao}
                </Button>
            )}
            <button
                type="button"
                id="fechar-achado"
                aria-label="Fechar resultado"
                onClick={aoFechar}
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-pill hover:text-accent"
            >
                <X aria-hidden="true" className="size-5" />
            </button>
        </div>
    );
}

export function AvisoDaBarra({ children, tom }: { children: ReactNode; tom: 'erro' | 'info' }) {
    return (
        <Aviso tom={tom} role={tom === 'erro' ? 'alert' : undefined}>
            {children}
        </Aviso>
    );
}
