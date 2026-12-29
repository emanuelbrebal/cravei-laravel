import type { PropsWithChildren } from 'react';

import Ticket from '@/components/ui/ticket';
import AppLayout from '@/layouts/app-layout';
import type { RifaDeRetorno } from '@/types/rifa';

interface AuthLayoutProps {
    title: string;
    /** Veio de uma rifa: a seta leva de volta para ela, e as abas saem da frente. */
    rifa?: RifaDeRetorno | null;
    voltar?: { href: string; rotulo: string };
}

export default function AuthLayout({
    title,
    rifa,
    voltar,
    children,
}: PropsWithChildren<AuthLayoutProps>) {
    return (
        <AppLayout
            voltar={rifa ? { href: `/rifas/${rifa.id}`, rotulo: rifa.titulo } : voltar}
            rodape={rifa || voltar ? null : undefined}
        >
            <Ticket as="div" canhoto={<p className="text-sm text-tinta-suave">Dados fictícios</p>}>
                <div className="flex flex-col gap-5 p-5">
                    <h1 className="font-display-wide text-3xl leading-none text-grafite">
                        {title}
                    </h1>
                    {rifa && (
                        <p className="-mt-2 text-sm wrap-anywhere text-tinta-suave">
                            Depois você volta para <strong>{rifa.titulo}</strong>, com os números
                            que escolheu.
                        </p>
                    )}
                    {children}
                </div>
            </Ticket>
        </AppLayout>
    );
}
