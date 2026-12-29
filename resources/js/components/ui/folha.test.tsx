// Primeiro, como em app.tsx: o ouvinte de `popstate` tem de vir antes do que faz as vezes do Inertia.
import { depoisDeFechar } from '@/lib/voltar';

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import Folha from '@/components/ui/folha';

const inertia = vi.fn();
window.addEventListener('popstate', inertia);

const aoIr = vi.fn();

function Tela({ travada = false }: { travada?: boolean }) {
    const [aberta, setAberta] = useState(false);
    return (
        <>
            <button onClick={() => setAberta(true)}>Abrir</button>
            <Folha
                aberta={aberta}
                titulo="Conta"
                aoFechar={() => setAberta(false)}
                travada={travada}
            >
                <button
                    onClick={() => {
                        setAberta(false);
                        depoisDeFechar(aoIr);
                    }}
                >
                    Ir
                </button>
            </Folha>
        </>
    );
}

const abrir = async (travada = false) => {
    const user = userEvent.setup();
    render(<Tela travada={travada} />);
    await user.click(screen.getByRole('button', { name: 'Abrir' }));
    return user;
};
const fechou = () => waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());

describe('Folha', () => {
    beforeEach(() => {
        inertia.mockClear();
        aoIr.mockClear();
        window.history.pushState({ page: 'rifa' }, '', '/rifas/1');
    });
    afterEach(() => window.sessionStorage.clear());

    it('recebe o foco ao abrir e devolve a quem abriu', async () => {
        const user = await abrir();
        expect(screen.getByRole('dialog', { name: 'Conta' })).toHaveFocus();
        await user.keyboard('{Escape}');
        await fechou();
        expect(screen.getByRole('button', { name: 'Abrir' })).toHaveFocus();
    });

    it('o voltar só fecha a folha: o Inertia nem fica sabendo', async () => {
        await abrir();
        window.history.back();
        await fechou();
        expect(inertia).not.toHaveBeenCalled();
        expect(window.history.state).toEqual({ page: 'rifa' });
    });

    it('fechar por X ou Escape não deixa entrada sobrando: o voltar seguinte é do Inertia', async () => {
        const user = await abrir();
        await user.click(screen.getByRole('button', { name: 'Fechar' }));
        await waitFor(() => expect(window.history.state).toEqual({ page: 'rifa' }));
        expect(inertia).not.toHaveBeenCalled();

        window.history.back();
        await waitFor(() => expect(inertia).toHaveBeenCalledTimes(1));
    });

    it('travada, não fecha por voltar, Escape nem X', async () => {
        const user = await abrir(true);
        await user.keyboard('{Escape}');
        await user.click(screen.getByRole('button', { name: 'Fechar' }));
        window.history.back();
        await new Promise((r) => setTimeout(r, 50));
        expect(screen.getByRole('dialog')).toBeInTheDocument();
        expect(window.history.state).toMatchObject({ folha: true });
    });

    it('ir para outra tela espera a folha sair do histórico', async () => {
        const user = await abrir();
        let estado: unknown;
        aoIr.mockImplementation(() => (estado = window.history.state));
        await user.click(screen.getByRole('button', { name: 'Ir' }));
        await waitFor(() => expect(aoIr).toHaveBeenCalledTimes(1));
        expect(estado).toEqual({ page: 'rifa' });
    });
});
