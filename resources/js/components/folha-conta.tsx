import { router, usePage } from '@inertiajs/react';
import { ChevronRight, House, LogOut, Tickets } from 'lucide-react';
import type { ReactNode } from 'react';

import Folha from '@/components/ui/folha';
import { sair } from '@/lib/navegacao';
import { depoisDeFechar } from '@/lib/voltar';
import type { SharedData } from '@/types';

/** Quem está na conta, os caminhos que não cabem nas abas e o Sair. */
export default function FolhaConta({
    aberta,
    aoFechar,
}: {
    aberta: boolean;
    aoFechar: () => void;
}) {
    const { auth, demo } = usePage<SharedData>().props;
    const user = auth.user;
    if (!user) return null;

    const ir = (acao: () => void) => () => {
        aoFechar();
        depoisDeFechar(acao);
    };

    return (
        <Folha aberta={aberta} aoFechar={aoFechar} titulo="Conta">
            <dl className="flex flex-col gap-3">
                <Dado termo="Nome">{user.name}</Dado>
                <Dado termo="E-mail">{user.email}</Dado>
                <Dado termo="Tipo de conta">
                    {user.role === 'organizador' ? 'Instituição' : 'Comprador'}
                    {demo && ' · demonstração'}
                </Dado>
            </dl>
            <ul className="mt-5 flex flex-col divide-y-2 divide-dashed divide-grafite/25 border-t-2 border-dashed border-grafite/25">
                {user.role === 'organizador' && (
                    <Linha icone={<Tickets />} onClick={ir(() => router.visit('/rifas'))}>
                        Rifas ativas
                    </Linha>
                )}
                <Linha icone={<House />} onClick={ir(() => router.visit('/'))}>
                    Página inicial
                </Linha>
                <Linha icone={<LogOut />} onClick={ir(sair)}>
                    Sair
                </Linha>
            </ul>
        </Folha>
    );
}

function Dado({ termo, children }: { termo: string; children: ReactNode }) {
    return (
        <div>
            <dt className="text-xs font-semibold text-tinta-suave">{termo}</dt>
            <dd className="font-medium wrap-anywhere">{children}</dd>
        </div>
    );
}

function Linha({
    icone,
    onClick,
    children,
}: {
    icone: ReactNode;
    onClick: () => void;
    children: ReactNode;
}) {
    return (
        <li>
            <button
                type="button"
                onClick={onClick}
                className="flex min-h-14 w-full items-center gap-3 text-left font-semibold hover:bg-papel active:bg-papel"
            >
                <span aria-hidden="true" className="[&>svg]:size-5">
                    {icone}
                </span>
                <span className="flex-1">{children}</span>
                <ChevronRight aria-hidden="true" className="size-5 text-tinta-suave" />
            </button>
        </li>
    );
}
