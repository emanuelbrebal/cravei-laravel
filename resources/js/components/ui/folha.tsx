import { X } from 'lucide-react';
import { AnimatePresence, motion, useDragControls, useReducedMotion } from 'motion/react';
import { type ReactNode, useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';

import { abrirNoHistorico, fecharNoHistorico, sincronizarHistorico } from '@/lib/voltar';

interface FolhaProps {
    aberta: boolean;
    titulo: string;
    /** Linha curta sob o título. */
    subtitulo?: ReactNode;
    aoFechar: () => void;
    /** Enquanto envia: X, Escape, toque fora e voltar não fecham. */
    travada?: boolean;
    children: ReactNode;
    /** Botões, com a ação principal primeiro. */
    acoes?: ReactNode;
}

const GAVETA = [0.32, 0.72, 0, 1] as const;

/** Tira o resto da página do teclado, do leitor de tela e da rolagem. Devolve como desfazer. */
function isolar() {
    const raiz = document.getElementById('app');
    const { style, clientWidth } = document.documentElement;
    raiz?.setAttribute('inert', '');
    style.paddingRight = `${window.innerWidth - clientWidth}px`; // a barra de rolagem some sem empurrar a página
    style.overflow = 'hidden';
    return () => {
        raiz?.removeAttribute('inert');
        style.paddingRight = '';
        style.overflow = '';
    };
}

/**
 * Folha que sobe do rodapé da coluna, igual no celular e no computador.
 * Fecha por X, Escape, toque fora, arraste da alça e voltar do celular.
 */
export default function Folha({
    aberta,
    titulo,
    subtitulo,
    aoFechar,
    travada = false,
    children,
    acoes,
}: FolhaProps) {
    const id = useId();
    const painel = useRef<HTMLDivElement>(null);
    const reduzir = useReducedMotion();
    const arraste = useDragControls();

    const fechar = () => {
        if (!travada) aoFechar();
    };
    const fecharAtual = useRef(fechar);
    const travadaAtual = useRef(travada);
    useEffect(() => {
        fecharAtual.current = fechar;
        travadaAtual.current = travada;
        if (aberta) sincronizarHistorico();
    });

    useEffect(() => {
        if (!aberta) return;
        const anterior = document.activeElement as HTMLElement | null;
        const desfazer = isolar();
        const aoTeclar = (e: KeyboardEvent) => {
            if (e.key === 'Escape') fecharAtual.current();
        };
        document.addEventListener('keydown', aoTeclar);
        abrirNoHistorico({
            fechar: () => fecharAtual.current(),
            travada: () => travadaAtual.current,
        });
        return () => {
            document.removeEventListener('keydown', aoTeclar);
            desfazer();
            fecharNoHistorico();
            // Quem abriu pode ter sumido da tela: aí o foco vai para o conteúdo.
            const volta = anterior?.isConnected ? anterior : document.getElementById('conteudo');
            volta?.focus({ preventScroll: true });
        };
    }, [aberta]);

    // O foco entra na folha ao abrir e quando o assunto muda (confirmar vira compra feita).
    useEffect(() => {
        if (aberta) painel.current?.focus({ preventScroll: true });
    }, [aberta, titulo]);

    return createPortal(
        <div
            className={`fixed inset-0 z-40 flex items-end justify-center ${aberta ? '' : 'pointer-events-none'}`}
        >
            <AnimatePresence>
                {aberta && (
                    <motion.div
                        key="fundo"
                        aria-hidden="true"
                        className="absolute inset-0 touch-none bg-grafite/70"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        onClick={fechar}
                    />
                )}
                {aberta && (
                    <motion.div
                        key="painel"
                        ref={painel}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby={id}
                        tabIndex={-1}
                        className="relative flex max-h-[92dvh] w-full max-w-(--app-width) flex-col rounded-t-ticket border-2 border-b-0 border-grafite bg-branco text-grafite outline-none"
                        initial={reduzir ? { opacity: 0 } : { y: '100%' }}
                        animate={reduzir ? { opacity: 1 } : { y: 0 }}
                        exit={{
                            ...(reduzir ? { opacity: 0 } : { y: '100%' }),
                            transition: { duration: 0.24, ease: GAVETA },
                        }}
                        transition={{ duration: 0.36, ease: GAVETA }}
                        drag={travada ? false : 'y'}
                        dragListener={false}
                        dragControls={arraste}
                        dragConstraints={{ top: 0, bottom: 0 }}
                        dragElastic={{ top: 0, bottom: 1 }}
                        onDragEnd={(_, { offset, velocity }) => {
                            if (offset.y > 90 || velocity.y > 600) fechar();
                        }}
                    >
                        <div
                            className="shrink-0 cursor-grab touch-none border-b-2 border-dashed border-grafite/40 pt-2 active:cursor-grabbing"
                            onPointerDown={(e) => arraste.start(e)}
                        >
                            <span
                                aria-hidden="true"
                                className="mx-auto block h-1.5 w-12 rounded-pill bg-linha"
                            />
                            <div className="flex items-start justify-between gap-3 pt-1 pr-2 pb-3 pl-5">
                                <div className="min-w-0 pt-2.5">
                                    <h2 id={id} className="font-display-wide text-2xl leading-none">
                                        {titulo}
                                    </h2>
                                    {subtitulo && (
                                        <p className="mt-1.5 text-sm wrap-anywhere text-tinta-suave">
                                            {subtitulo}
                                        </p>
                                    )}
                                </div>
                                <button
                                    type="button"
                                    aria-label="Fechar"
                                    aria-disabled={travada || undefined}
                                    onPointerDown={(e) => e.stopPropagation()}
                                    onClick={fechar}
                                    className="inline-flex size-11 shrink-0 items-center justify-center rounded-pill hover:bg-papel aria-disabled:opacity-40"
                                >
                                    <X aria-hidden="true" className="size-6" />
                                </button>
                            </div>
                        </div>
                        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5">
                            {children}
                        </div>
                        <div
                            className={`shrink-0 px-5 ${acoes ? 'flex flex-col gap-3 border-t-2 border-grafite pt-4' : ''}`}
                            style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}
                        >
                            {acoes}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>,
        document.body,
    );
}
