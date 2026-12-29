import { Head, Link, useForm, usePage } from '@inertiajs/react';
import type { FormEvent } from 'react';

import BotaoEntrar from '@/components/botao-entrar';
import Field from '@/components/field';
import BotaoEnviar from '@/components/ui/botao-enviar';
import { useFocoNoErro } from '@/hooks/use-foco-no-erro';
import AuthLayout from '@/layouts/auth-layout';
import type { SharedData } from '@/types';
import type { RifaDeRetorno } from '@/types/rifa';

export default function Login({
    papel,
    rifa,
}: {
    papel?: string | null;
    rifa?: RifaDeRetorno | null;
}) {
    const { demo } = usePage<SharedData>().props;
    const form = useForm({ email: '', password: '', remember: false, rifa: rifa?.id ?? null });

    useFocoNoErro(form.errors);

    const enviar = (e: FormEvent) => {
        e.preventDefault();
        if (form.processing) return;
        form.post('/login', {
            onFinish: () => form.reset('password'),
        });
    };

    const cadastro = new URLSearchParams();
    if (papel) cadastro.set('papel', papel);
    if (rifa) cadastro.set('rifa', String(rifa.id));

    return (
        <AuthLayout title="Entrar" rifa={rifa}>
            <Head title="Entrar" />
            {demo && (
                <div className="flex flex-col gap-3 border-b-2 border-dashed border-grafite/40 pb-5">
                    <p className="text-sm text-tinta-suave">
                        Na demonstração, entre com um toque, sem cadastro.
                    </p>
                    <BotaoEntrar papel="comprador" rifa={rifa?.id}>
                        Entrar como comprador
                    </BotaoEntrar>
                    {!rifa && (
                        <BotaoEntrar papel="organizador" variant="contorno">
                            Entrar como instituição
                        </BotaoEntrar>
                    )}
                </div>
            )}
            <form onSubmit={enviar} className="flex flex-col gap-4" noValidate>
                <Field
                    label="E-mail"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={form.data.email}
                    onChange={(e) => form.setData('email', e.target.value)}
                    error={form.errors.email}
                    required
                />
                <Field
                    label="Senha"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    value={form.data.password}
                    onChange={(e) => form.setData('password', e.target.value)}
                    error={form.errors.password}
                    required
                />
                <label className="flex min-h-11 items-center gap-3 text-sm">
                    <input
                        type="checkbox"
                        className="size-5 accent-grafite"
                        checked={form.data.remember}
                        onChange={(e) => form.setData('remember', e.target.checked)}
                    />
                    Manter conectado
                </label>
                <BotaoEnviar processando={form.processing} variant={demo ? 'contorno' : 'primary'}>
                    Entrar
                </BotaoEnviar>
            </form>
            {!demo && (
                <p className="text-sm text-tinta-suave">
                    Ainda não tem conta?{' '}
                    <Link
                        href={`/registro${cadastro.size > 0 ? `?${cadastro}` : ''}`}
                        className="inline-flex min-h-11 items-center font-medium text-azul underline"
                    >
                        Cadastre-se
                    </Link>
                </p>
            )}
        </AuthLayout>
    );
}
