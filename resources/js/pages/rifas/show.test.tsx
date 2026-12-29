import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import RifaShow from '@/pages/rifas/show';
import type { NumeroRifa } from '@/types/rifa';

let papel: 'comprador' | 'organizador' | null = 'comprador';
const { post, on } = vi.hoisted(() => ({ post: vi.fn(), on: vi.fn(() => () => {}) }));

vi.mock('@inertiajs/react', () => ({
    Head: () => null,
    router: { post, on },
    usePage: () => ({
        url: '/rifas/1',
        props: {
            auth: { user: papel && { id: 1, name: 'Ana', email: 'a@a.com', role: papel } },
            demo: true,
            flash: {},
            errors: {},
        },
    }),
    Link: ({
        href,
        children,
        data,
    }: {
        href: string;
        children: React.ReactNode;
        data?: object;
    }) => (
        <a href={href} data-dados={JSON.stringify(data)}>
            {children}
        </a>
    ),
}));

const gerar = (total: number, vendidos: number[] = [], meus: number[] = []): NumeroRifa[] =>
    Array.from({ length: total }, (_, i) => ({
        numero: i + 1,
        status: vendidos.includes(i + 1) ? 'vendido' : meus.includes(i + 1) ? 'meu' : 'livre',
    }));

const tela = (numeros: NumeroRifa[], dono = false) => (
    <RifaShow
        rifa={{
            id: 1,
            titulo: 'Carro 0 km',
            premiacao: 'Carro',
            preco: 10,
            data_sorteio: '2027-01-16',
            hora_sorteio: '14:30',
            imagem: null,
            total: numeros.length,
            ativado: true,
            organizador: 'Casa X',
        }}
        numeros={numeros}
        limite={20}
        pode_comprar={papel === 'comprador'}
        dono={dono}
    />
);

const grade = () => screen.getByRole('list', { name: 'Números da rifa' });
const escolhidos = () =>
    within(screen.getByRole('list', { name: 'Números escolhidos' }))
        .getAllByRole('button', { name: /^Tirar o/ })
        .map((b) => b.textContent?.replace('Tirar o ', ''));
const achar = async (user: ReturnType<typeof userEvent.setup>, n: string) => {
    const campo = screen.getByLabelText('Achar um número');
    await user.clear(campo);
    await user.type(campo, `${n}{Enter}`);
};

describe('página da rifa', () => {
    beforeEach(() => {
        window.sessionStorage.clear();
        post.mockClear();
        papel = 'comprador';
    });

    it('rifa grande mostra uma faixa por vez; pequena, tudo e sem busca', () => {
        const { unmount } = render(tela(gerar(1000)));
        expect(within(grade()).getAllByRole('button')).toHaveLength(100);
        expect(screen.getByRole('button', { name: /^901–1000/ })).toBeInTheDocument();
        unmount();

        render(tela(gerar(100)));
        expect(within(grade()).getAllByRole('button')).toHaveLength(100);
        expect(screen.queryByLabelText('Achar um número')).toBeNull();
    });

    it('achar um número vendido abre a faixa dele e oferece o livre mais perto', async () => {
        const user = userEvent.setup();
        render(tela(gerar(1000, [777])));

        await achar(user, '777');
        expect(screen.getByRole('button', { name: 'Número 0777, vendido' })).toHaveClass('achado');
        expect(
            screen.getByText('0777 já foi vendido. Livre mais perto: 0776.'),
        ).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Escolher 0776' })).toHaveFocus();

        await user.keyboard('{Enter}');
        expect(escolhidos()).toEqual(['0776']);
        expect(screen.getByRole('button', { name: 'Número 0776' })).toHaveFocus();
    });

    it('diz se o número está livre, se é seu e se não existe', async () => {
        const user = userEvent.setup();
        render(tela(gerar(1000, [], [500])));

        await achar(user, '300');
        expect(screen.getByText('0300 está livre.')).toBeInTheDocument();
        await achar(user, '500');
        expect(screen.getByText('0500 é seu.')).toBeInTheDocument();
        await achar(user, '1001');
        expect(screen.getByRole('alert')).toHaveTextContent('Digite um número de 1 a 1000.');
    });

    it('o limite de 20 vale para a escolha inteira, não por faixa', async () => {
        const user = userEvent.setup();
        window.sessionStorage.setItem(
            'cravei:escolha:1:1',
            JSON.stringify(Array.from({ length: 19 }, (_, i) => i + 1)),
        );
        render(tela(gerar(1000)));

        await user.click(screen.getByRole('button', { name: /^101–200/ }));
        await user.click(screen.getByRole('button', { name: 'Número 0101' }));
        await user.click(screen.getByRole('button', { name: 'Número 0102' }));

        expect(escolhidos()).toHaveLength(20);
        expect(screen.getByRole('button', { name: 'Número 0102' })).toHaveAttribute(
            'aria-pressed',
            'false',
        );
        expect(screen.getByRole('alert')).toHaveTextContent('Limite de 20 números por compra.');
    });

    it('número guardado que foi vendido sai da escolha, com aviso', () => {
        window.sessionStorage.setItem('cravei:escolha:1:1', '[5,250]');
        render(tela(gerar(1000, [5])));

        expect(escolhidos()).toEqual(['0250']);
        expect(
            screen.getByText('O 0005 acabou de ser vendido e saiu da sua escolha.'),
        ).toBeInTheDocument();
    });

    it('tirar uma ficha leva o foco à vizinha', async () => {
        const user = userEvent.setup();
        window.sessionStorage.setItem('cravei:escolha:1:1', '[5,6]');
        render(tela(gerar(1000)));

        await user.click(screen.getByRole('button', { name: /^Tirar o ?0005$/ }));
        expect(escolhidos()).toEqual(['0006']);
        expect(screen.getByRole('button', { name: /^Tirar o ?0006$/ })).toHaveFocus();
    });

    it('visitante escolhe e o botão de entrar leva o id da rifa', async () => {
        papel = null;
        const user = userEvent.setup();
        render(tela(gerar(25)));

        await user.click(screen.getByRole('button', { name: 'Número 04' }));
        expect(escolhidos()).toEqual(['04']);
        expect(screen.getByRole('link', { name: 'Entrar para comprar' })).toHaveAttribute(
            'data-dados',
            '{"rifa":1}',
        );
    });

    it('a dona vê que a rifa é dela, sem convite para entrar nem compra', () => {
        papel = 'organizador';
        render(tela(gerar(25), true));

        expect(screen.getByText('Esta rifa é sua')).toBeInTheDocument();
        expect(screen.queryByText(/Entrar/)).toBeNull();
        expect(screen.getByRole('button', { name: 'Número 04' })).toBeDisabled();
        expect(screen.getByRole('link', { name: /^Voltar para ?Minhas rifas$/ })).toHaveAttribute(
            'href',
            '/minhas-rifas',
        );
    });

    it('a escolha de visitante passa para o comprador que entrar, e só uma vez', () => {
        window.sessionStorage.setItem('cravei:escolha:1:visitante', '[4,5]');
        render(tela(gerar(25)));

        expect(escolhidos()).toEqual(['04', '05']);
        expect(window.sessionStorage.getItem('cravei:escolha:1:visitante')).toBeNull();
        expect(window.sessionStorage.getItem('cravei:escolha:1:1')).toBe('[4,5]');
    });

    it('a escolha de uma conta não aparece em outra', () => {
        window.sessionStorage.setItem('cravei:escolha:1:99', '[4,5]');
        render(tela(gerar(25)));
        expect(screen.queryByRole('list', { name: 'Números escolhidos' })).toBeNull();
    });

    it('conta que não compra ignora e apaga a escolha de visitante', () => {
        papel = 'organizador';
        window.sessionStorage.setItem('cravei:escolha:1:visitante', '[4]');
        render(tela(gerar(25)));

        expect(screen.getByRole('button', { name: 'Número 04' })).toHaveAttribute(
            'aria-pressed',
            'false',
        );
        expect(window.sessionStorage.getItem('cravei:escolha:1:visitante')).toBeNull();
    });

    it.each([
        [419, /Sua sessão expirou\. Entre de novo/],
        [500, /O servidor falhou/],
        [null, /Sem conexão/],
    ])('falha %s ao comprar tem texto próprio e mantém a escolha', async (status, texto) => {
        const user = userEvent.setup();
        window.sessionStorage.setItem('cravei:escolha:1:1', '[4]');
        const ouvintes: Record<string, (e: unknown) => void> = {};
        on.mockImplementation(((nome: string, f: (e: unknown) => void) => {
            ouvintes[nome] = f;
            return () => {};
        }) as never);
        const evento = { preventDefault: vi.fn(), detail: { response: { status } } };
        post.mockImplementation((_url, _dados, opcoes) => {
            ouvintes[status ? 'invalid' : 'exception'](evento);
            opcoes.onFinish();
        });
        render(tela(gerar(25)));

        await user.click(screen.getByRole('button', { name: 'Comprar' }));
        await user.click(screen.getByRole('button', { name: 'Confirmar compra' }));

        expect(screen.getByRole('alert')).toHaveTextContent(texto);
        expect(evento.preventDefault).toHaveBeenCalled();
        expect(escolhidos()).toEqual(['04']);
    });

    it('comprar sem número explica em vez de ficar mudo', async () => {
        const user = userEvent.setup();
        render(tela(gerar(25)));
        await user.click(screen.getByRole('button', { name: 'Comprar' }));
        expect(screen.getByRole('alert')).toHaveTextContent('Toque nos números que você quer');
        expect(screen.queryByRole('dialog')).toBeNull();
    });
});
