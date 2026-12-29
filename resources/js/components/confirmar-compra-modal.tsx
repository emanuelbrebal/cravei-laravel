import { router } from '@inertiajs/react';
import { Check, FlaskConical } from 'lucide-react';
import type { CSSProperties } from 'react';

import { Button, classesDoBotao } from '@/components/ui/button';
import Folha from '@/components/ui/folha';
import Ticket from '@/components/ui/ticket';
import { formatarMoeda, formatarNumero } from '@/lib/format';
import { depoisDeFechar } from '@/lib/voltar';

interface Props {
    aberta: boolean;
    /** Números já comprados: a mesma folha passa de "Confirmar compra" para "Compra feita". */
    comprados?: number[] | null;
    numeros: number[];
    preco: number;
    /** Quantos números a rifa tem (define os dígitos). */
    total: number;
    processando: boolean;
    onConfirmar: () => void;
    onCancelar: () => void;
    /** Título da rifa, mostrado no resumo. */
    titulo: string;
    /** Número do bilhete (id da rifa), mostrado no canhoto. */
    bilhete: number;
}

/** Inclinação de cada carimbo: irregular como à mão, mas sempre a mesma. */
const GIROS = ['-3deg', '2deg', '-1deg', '4deg', '-2deg', '1deg'];

export default function ConfirmarCompraModal({
    aberta,
    comprados = null,
    numeros,
    preco,
    total,
    processando,
    onConfirmar,
    onCancelar,
    titulo,
    bilhete,
}: Props) {
    const feita = comprados !== null;
    const lista = comprados ?? numeros;
    const qtd = lista.length;
    const porExtenso = lista.map((n) => formatarNumero(n, total)).join(', ');
    const valor = formatarMoeda(qtd * preco);

    if (feita) {
        return (
            <Folha
                aberta={aberta}
                aoFechar={onCancelar}
                titulo="Compra feita"
                subtitulo={
                    qtd === 1
                        ? 'Este número é seu e está em Minhas cotas.'
                        : `Estes ${qtd} números são seus e estão em Minhas cotas.`
                }
                acoes={
                    <>
                        <a
                            href="/minhas-cotas"
                            className={classesDoBotao()}
                            onClick={(e) => {
                                e.preventDefault();
                                onCancelar();
                                depoisDeFechar(() => router.visit('/minhas-cotas'));
                            }}
                        >
                            Ver em Minhas cotas
                        </a>
                        <Button variant="contorno" onClick={onCancelar}>
                            Escolher mais números
                        </Button>
                    </>
                }
            >
                <Ticket
                    as="div"
                    canhoto={
                        // Por extenso e pequeno: aqui quem manda são os números comprados.
                        <p className="text-sm text-tinta-suave">
                            Rifa nº {String(bilhete).padStart(3, '0')}
                        </p>
                    }
                    className="[--canhoto:2.75rem]"
                >
                    <div className="p-4">
                        <p className="font-display-wide text-xl leading-tight wrap-anywhere">
                            {titulo}
                        </p>
                        <p className="sr-only">Números comprados: {porExtenso}</p>
                        <ul aria-hidden="true" className="mt-4 flex flex-wrap gap-2.5">
                            {lista.map((n, i) => (
                                <li
                                    key={n}
                                    className="carimbado numero-display inline-flex h-11 min-w-14 items-center justify-center gap-1 rounded-tile border-2 border-grafite bg-meu px-2 text-xl"
                                    style={
                                        {
                                            '--ordem': i,
                                            '--passo': `${Math.min(50, 300 / qtd)}ms`,
                                            '--giro': GIROS[i % GIROS.length],
                                        } as CSSProperties
                                    }
                                >
                                    {formatarNumero(n, total)}
                                    <Check className="size-4" strokeWidth={3} />
                                </li>
                            ))}
                        </ul>
                    </div>
                </Ticket>
                <p className="mt-4 flex items-start gap-2 text-sm text-tinta-suave">
                    <FlaskConical aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                    <span>
                        Total de {valor} só no papel. É uma demonstração: nada foi cobrado e não
                        falta pagar nada.
                    </span>
                </p>
            </Folha>
        );
    }

    return (
        <Folha
            aberta={aberta}
            aoFechar={onCancelar}
            travada={processando}
            titulo="Confirmar compra"
            subtitulo={titulo}
            acoes={
                <>
                    <Button
                        variant="azul"
                        aria-disabled={processando || undefined}
                        onClick={() => {
                            if (!processando) onConfirmar();
                        }}
                        className="aria-disabled:cursor-wait aria-disabled:opacity-70"
                    >
                        {processando ? 'Enviando...' : 'Confirmar compra'}
                    </Button>
                    <Button
                        variant="contorno"
                        aria-disabled={processando || undefined}
                        onClick={() => {
                            if (!processando) onCancelar();
                        }}
                        className="aria-disabled:opacity-50"
                    >
                        Cancelar
                    </Button>
                </>
            }
        >
            <div className="flex flex-col gap-4">
                <div>
                    <p className="mb-2 text-sm font-semibold text-tinta-suave">
                        {qtd === 1 ? 'Seu número' : `Seus ${qtd} números`}
                    </p>
                    <ul aria-hidden="true" className="flex flex-wrap gap-2">
                        {lista.map((n) => (
                            <li
                                key={n}
                                className="numero-display inline-flex h-10 min-w-12 items-center justify-center rounded-tile border-2 border-grafite bg-azul px-2 text-lg text-branco"
                            >
                                {formatarNumero(n, total)}
                            </li>
                        ))}
                    </ul>
                    <p className="sr-only">{porExtenso}</p>
                </div>

                <div className="rounded-tile border-2 border-grafite bg-papel p-3 text-sm">
                    <p className="text-tinta-suave">
                        {qtd} × {formatarMoeda(preco)}
                    </p>
                    <p className="mt-1 flex flex-wrap items-baseline justify-between gap-x-3 border-t-2 border-dashed border-grafite/30 pt-2">
                        <span className="font-semibold">Total</span>
                        <strong className="numero-display text-2xl">{valor}</strong>
                    </p>
                </div>

                <p className="flex items-start gap-2 text-sm font-medium">
                    <FlaskConical aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                    <span>Demonstração: nenhum pagamento é real.</span>
                </p>
                <p className="text-sm text-tinta-suave">
                    A instituição vê seu nome junto dos números.
                </p>
            </div>
        </Folha>
    );
}
