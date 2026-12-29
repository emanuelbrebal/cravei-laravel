import { Link, usePage } from '@inertiajs/react';
import { ArrowLeft, CircleUser, FlaskConical, Ticket } from 'lucide-react';
import { type ReactNode, useState } from 'react';

import FolhaConta from '@/components/folha-conta';
import Abas from '@/components/ui/abas';
import { Aviso } from '@/components/ui/aviso';
import { rumo } from '@/lib/navegacao';
import type { SharedData } from '@/types';

interface AppLayoutProps {
    children: ReactNode;
    /** Tela de dentro: seta com o nome da tela de cima, no lugar da marca. */
    voltar?: { href: string; rotulo: string };
    /** Tarefa focada: ocupa o rodapé no lugar das abas. `null` tira as abas e não põe nada. */
    rodape?: ReactNode;
    /** Tela da instituição: vira painel largo a partir de 1024 px. */
    painel?: boolean;
}

/**
 * Casca do app: uma coluna de --app-width em qualquer tela, com barra no topo e no rodapé.
 * As barras são `sticky`: ficam presas à coluna e já reservam o próprio espaço.
 */
export default function AppLayout({ children, voltar, rodape, painel = false }: AppLayoutProps) {
    const { auth, flash } = usePage<SharedData>().props;
    const [conta, setConta] = useState(false);
    const miolo = painel ? 'lg:mx-auto lg:w-full lg:max-w-6xl lg:px-8' : '';
    const largo = painel ? 'lg:max-w-none lg:border-x-0' : '';

    return (
        <div className="casca-app min-h-dvh bg-mesa text-tinta">
            <a
                href="#conteudo"
                className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-40 focus:rounded-full focus:border-2 focus:border-grafite focus:bg-accent focus:px-4 focus:py-2 focus:text-grafite"
            >
                Pular para o conteúdo
            </a>
            <div
                className={`mx-auto flex min-h-dvh w-full max-w-(--app-width) flex-col border-grafite bg-papel min-[30rem]:border-x-2 ${largo}`}
            >
                <header className="superficie-escura barra-topo sticky top-0 z-20 bg-grafite pt-[env(safe-area-inset-top)] text-papel">
                    <div
                        className={`flex min-h-12 items-center justify-between gap-3 px-(--margem) ${miolo}`}
                    >
                        {voltar ? (
                            <Link
                                href={voltar.href}
                                viewTransition={rumo('voltar')}
                                className="-ml-2 inline-flex min-h-11 min-w-0 items-center gap-2 rounded-pill pr-3 pl-2 font-semibold hover:text-accent"
                            >
                                <ArrowLeft aria-hidden="true" className="size-5 shrink-0" />
                                <span className="sr-only">Voltar para </span>
                                <span className="truncate">{voltar.rotulo}</span>
                            </Link>
                        ) : (
                            <Link
                                href="/"
                                className="font-display-wide inline-flex min-h-11 items-center gap-2 text-lg hover:text-accent"
                            >
                                <Ticket aria-hidden="true" className="size-6 text-accent" />
                                Cravei!
                            </Link>
                        )}
                        {painel && !voltar && (
                            <NavDoPainel
                                nome={auth.user?.name}
                                aoAbrirConta={() => setConta(true)}
                            />
                        )}
                    </div>
                    <p className="border-t-2 border-dashed border-papel/20 bg-grafite-2 px-(--margem) py-1 text-center text-xs leading-5 text-nevoa">
                        <FlaskConical
                            aria-hidden="true"
                            className="mr-1.5 inline size-3.5 align-[-2px]"
                        />
                        Demonstração · nenhum pagamento é real
                    </p>
                </header>

                <main
                    id="conteudo"
                    tabIndex={-1}
                    className={`@container flex-1 px-(--margem) pt-5 pb-8 outline-none ${miolo}`}
                >
                    {flash.entrou && (
                        <Aviso tom="info" role="status" className="mb-4">
                            Você entrou como {flash.entrou}, conta de demonstração.
                        </Aviso>
                    )}
                    {children}
                </main>

                {rodape !== null && (
                    <div
                        className={`barra-baixo sticky bottom-0 z-20 border-t-2 border-grafite pb-[max(0.5rem,env(safe-area-inset-bottom))] ${
                            rodape ? 'superficie-escura bg-grafite text-papel' : 'bg-branco'
                        } ${painel ? 'lg:hidden' : ''}`}
                    >
                        {rodape ?? (
                            <Abas
                                user={auth.user}
                                contaAberta={conta}
                                aoAbrirConta={() => setConta(true)}
                            />
                        )}
                    </div>
                )}
            </div>
            <FolhaConta aberta={conta} aoFechar={() => setConta(false)} />
        </div>
    );
}

/** No painel largo, as abas do rodapé viram links no topo. */
function NavDoPainel({ nome, aoAbrirConta }: { nome?: string; aoAbrirConta: () => void }) {
    const caminho = usePage().url.split('?')[0];
    const item =
        'inline-flex min-h-11 items-center gap-2 rounded-pill px-3 text-sm font-semibold hover:text-accent aria-[current=page]:text-accent aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8';

    return (
        <nav aria-label="Principal" className="flex items-center gap-1 max-lg:hidden">
            {[
                { href: '/minhas-rifas', rotulo: 'Minhas rifas' },
                { href: '/rifas', rotulo: 'Rifas ativas' },
            ].map(({ href, rotulo }) => (
                <Link
                    key={href}
                    href={href}
                    aria-current={caminho === href ? 'page' : undefined}
                    className={item}
                >
                    {rotulo}
                </Link>
            ))}
            <button type="button" aria-haspopup="dialog" onClick={aoAbrirConta} className={item}>
                <CircleUser aria-hidden="true" className="size-5" />
                <span className="sr-only">Conta: </span>
                {nome}
            </button>
        </nav>
    );
}

/** Título da tela, com a ação principal ao lado no painel largo. */
export function TituloPagina({ children, acao }: { children: ReactNode; acao?: ReactNode }) {
    return (
        <div className="mb-5 flex items-center justify-between gap-4">
            <h1 className="font-display-wide text-3xl leading-none text-grafite">{children}</h1>
            {acao}
        </div>
    );
}
