import { Link } from '@inertiajs/react';
import type { ComponentProps } from 'react';

type Variante = 'primary' | 'ghost' | 'contorno' | 'azul';

const base =
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-full border-2 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50';

const variantes: Record<Variante, string> = {
    // Verde sempre como preenchimento, texto grafite (contraste 7,4:1).
    primary: 'botao-duro border-grafite bg-accent text-grafite hover:bg-accent-hover',
    // Para superfícies escuras (landing, barra fixa).
    ghost: 'border-landing-fg/30 bg-transparent text-landing-fg hover:border-accent hover:text-accent',
    // Para superfícies claras.
    contorno: 'botao-duro border-grafite bg-branco text-grafite hover:bg-papel',
    azul: 'botao-duro border-grafite bg-azul text-branco hover:bg-azul-escuro',
};

export function classesDoBotao(variant: Variante = 'primary', extra = '', compacto = false) {
    // A margem interna encolhe em tela estreita, para a letra grande não quebrar o rótulo.
    const tamanho = compacto ? 'px-4 py-1.5 text-sm' : 'px-[min(1.5rem,6vw)] py-3 text-base';
    return `${base} ${tamanho} ${variantes[variant]} ${extra}`.trim();
}

interface Aparencia {
    variant?: Variante;
    /** Menor, para dentro de cartão, tabela ou barra. O alvo continua com 44 px. */
    compacto?: boolean;
}

type ButtonProps = ComponentProps<'button'> & Aparencia;

export function Button({
    variant = 'primary',
    compacto = false,
    className = '',
    ...props
}: ButtonProps) {
    return (
        <button type="button" className={classesDoBotao(variant, className, compacto)} {...props} />
    );
}

type ButtonLinkProps = ComponentProps<typeof Link> & Aparencia;

export function ButtonLink({
    variant = 'primary',
    compacto = false,
    className = '',
    href,
    ...props
}: ButtonLinkProps) {
    return <Link href={href} className={classesDoBotao(variant, className, compacto)} {...props} />;
}
