import { Head, Link, useForm, usePage } from '@inertiajs/react';
import type { FormEvent } from 'react';

import BotaoEntrar from '@/components/botao-entrar';
import Field from '@/components/field';
import BotaoEnviar from '@/components/ui/botao-enviar';
import { useFocoNoErro } from '@/hooks/use-foco-no-erro';
import AuthLayout from '@/layouts/auth-layout';
import type { SharedData } from '@/types';
import type { RifaDeRetorno } from '@/types/rifa';

type Papel = 'comprador' | 'organizador';

const PAPEIS: { valor: Papel; titulo: string; descricao: string }[] = [
    { valor: 'comprador', titulo: 'Quero comprar números', descricao: 'Participo de rifas.' },
    { valor: 'organizador', titulo: 'Quero organizar rifas', descricao: 'Crio e gerencio rifas.' },
];

const VOLTAR = { href: '/login', rotulo: 'Entrar' };

export default function Register({
    papel,
    rifa,
}: {
    papel?: Papel | null;
    rifa?: RifaDeRetorno | null;
}) {
    const { demo } = usePage<SharedData>().props;
    const form = useForm<{
        name: string;
        email: string;
        role: Papel | '';
        password: string;
        password_confirmation: string;
        rifa: number | null;
    }>({
        name: '',
        email: '',
        role: papel ?? '',
        password: '',
        password_confirmation: '',
        rifa: rifa?.id ?? null,
    });

    useFocoNoErro(form.errors);

    const enviar = (e: FormEvent) => {
        e.preventDefault();
        if (form.processing) return;
        form.post('/registro', {
            onFinish: () => form.reset('password', 'password_confirmation'),
        });
    };

    if (demo) {
        return (
            <AuthLayout title="Criar conta" rifa={rifa} voltar={VOLTAR}>
                <Head title="Criar conta" />
                <p className="text-tinta-suave">
                    Na demonstração o cadastro fica desligado. Entre com um toque:
                </p>
                <div className="flex flex-col gap-3">
                    <BotaoEntrar papel="comprador" rifa={rifa?.id}>
                        Entrar como comprador
                    </BotaoEntrar>
                    <BotaoEntrar papel="organizador" variant="contorno">
                        Entrar como instituição
                    </BotaoEntrar>
                </div>
            </AuthLayout>
        );
    }

    return (
        <AuthLayout title="Criar conta" rifa={rifa} voltar={VOLTAR}>
            <Head title="Criar conta" />
            <form onSubmit={enviar} className="flex flex-col gap-4" noValidate>
                <fieldset className="flex flex-col gap-2">
                    <legend className="text-sm font-medium">Como você vai usar o app?</legend>
                    {PAPEIS.map((p) => (
                        <label
                            key={p.valor}
                            className="flex min-h-11 items-start gap-3 py-1 text-sm"
                        >
                            <input
                                type="radio"
                                className="mt-0.5 size-5 shrink-0 accent-grafite"
                                aria-invalid={form.errors.role ? true : undefined}
                                name="role"
                                value={p.valor}
                                checked={form.data.role === p.valor}
                                onChange={() => form.setData('role', p.valor)}
                            />
                            <span>
                                <strong>{p.titulo}</strong>
                                <br />
                                <span className="text-tinta-suave">{p.descricao}</span>
                            </span>
                        </label>
                    ))}
                    {form.errors.role && (
                        <p role="alert" className="text-sm text-erro">
                            {form.errors.role}
                        </p>
                    )}
                </fieldset>
                <Field
                    label="Nome"
                    name="name"
                    autoComplete="name"
                    maxLength={255}
                    value={form.data.name}
                    onChange={(e) => form.setData('name', e.target.value)}
                    error={form.errors.name}
                    required
                />
                <Field
                    label="E-mail"
                    name="email"
                    type="email"
                    autoComplete="email"
                    maxLength={255}
                    value={form.data.email}
                    onChange={(e) => form.setData('email', e.target.value)}
                    error={form.errors.email}
                    required
                />
                <Field
                    label="Senha (mínimo 8 caracteres)"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    value={form.data.password}
                    onChange={(e) => form.setData('password', e.target.value)}
                    error={form.errors.password}
                    required
                />
                <Field
                    label="Confirmar senha"
                    name="password_confirmation"
                    type="password"
                    autoComplete="new-password"
                    value={form.data.password_confirmation}
                    onChange={(e) => form.setData('password_confirmation', e.target.value)}
                    error={form.errors.password_confirmation}
                    required
                />
                <BotaoEnviar processando={form.processing}>Criar conta</BotaoEnviar>
            </form>
            <p className="text-sm text-tinta-suave">
                Já tem conta?{' '}
                <Link
                    href={rifa ? `/login?rifa=${rifa.id}` : '/login'}
                    className="inline-flex min-h-11 items-center font-medium text-azul underline"
                >
                    Entrar
                </Link>
            </p>
        </AuthLayout>
    );
}
