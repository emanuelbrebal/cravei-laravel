import { Link, usePage } from '@inertiajs/react';
import {
    CircleUser,
    LogIn,
    type LucideIcon,
    Plus,
    ScrollText,
    TicketCheck,
    Tickets,
} from 'lucide-react';

import type { AuthUser } from '@/types';

interface Aba {
    rotulo: string;
    href: string;
    Icone: LucideIcon;
    destaque?: boolean;
}

const RIFAS: Aba = { rotulo: 'Rifas', href: '/rifas', Icone: Tickets };

function abasDe(user: AuthUser | null): Aba[] {
    if (!user) return [RIFAS, { rotulo: 'Entrar', href: '/login', Icone: LogIn }];
    if (user.role === 'comprador') {
        return [RIFAS, { rotulo: 'Minhas cotas', href: '/minhas-cotas', Icone: TicketCheck }];
    }
    return [
        { rotulo: 'Minhas rifas', href: '/minhas-rifas', Icone: ScrollText },
        { rotulo: 'Criar', href: '/rifas/criar', Icone: Plus, destaque: true },
    ];
}

const item =
    'toque flex min-h-14 w-full flex-col items-center justify-center gap-0.5 px-1 text-center text-xs leading-tight font-semibold text-grafite';
const marca = 'inline-flex h-7 w-14 items-center justify-center rounded-pill border-2';

/** Barra de abas do rodapé: ícone com texto, a conta por último. */
export default function Abas({
    user,
    contaAberta,
    aoAbrirConta,
}: {
    user: AuthUser | null;
    contaAberta: boolean;
    aoAbrirConta: () => void;
}) {
    const caminho = usePage().url.split('?')[0];

    return (
        <nav aria-label="Principal" className="px-2 pt-1.5">
            <ul className="flex">
                {abasDe(user).map(({ rotulo, href, Icone, destaque }) => {
                    const atual = caminho === href;
                    return (
                        <li key={href} className="flex-1">
                            <Link
                                href={href}
                                aria-current={atual ? 'page' : undefined}
                                className={item}
                            >
                                <span
                                    className={
                                        destaque
                                            ? 'botao-duro -mt-5 inline-flex size-12 items-center justify-center rounded-pill border-2 border-grafite bg-accent'
                                            : `${marca} ${atual ? 'border-grafite bg-accent' : 'border-transparent'}`
                                    }
                                >
                                    <Icone
                                        aria-hidden="true"
                                        className={destaque ? 'size-6' : 'size-5'}
                                    />
                                </span>
                                {rotulo}
                            </Link>
                        </li>
                    );
                })}
                {user && (
                    <li className="flex-1">
                        <button
                            type="button"
                            aria-haspopup="dialog"
                            aria-expanded={contaAberta}
                            onClick={aoAbrirConta}
                            className={item}
                        >
                            <span className={`${marca} border-transparent`}>
                                <CircleUser aria-hidden="true" className="size-5" />
                            </span>
                            Conta
                        </button>
                    </li>
                )}
            </ul>
        </nav>
    );
}
