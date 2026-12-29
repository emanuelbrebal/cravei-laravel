import { usePage } from '@inertiajs/react';
import type { ComponentProps } from 'react';

import { ButtonLink } from '@/components/ui/button';
import type { SharedData } from '@/types';

type Props = Omit<ComponentProps<typeof ButtonLink>, 'href' | 'method' | 'as'> & {
    papel: 'organizador' | 'comprador';
    /** Rifa para onde voltar depois de entrar. */
    rifa?: number;
};

/** Com a demo ligada, entra na conta demo com um clique; sem ela, abre o login. */
export default function BotaoEntrar({ papel, rifa, ...props }: Props) {
    const { demo } = usePage<SharedData>().props;

    return demo ? (
        <ButtonLink
            {...props}
            href={`/demo/${papel}`}
            method="post"
            as="button"
            data={rifa ? { rifa } : undefined}
        />
    ) : (
        <ButtonLink {...props} href={`/login?papel=${papel}${rifa ? `&rifa=${rifa}` : ''}`} />
    );
}
