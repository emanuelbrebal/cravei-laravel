import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import ConfirmarCompraModal from '@/components/confirmar-compra-modal';

const base = {
    aberta: true,
    numeros: [3, 7, 12],
    preco: 12.5,
    total: 25,
    titulo: 'Moto 0 km',
    bilhete: 2,
    onConfirmar: vi.fn(),
    onCancelar: vi.fn(),
};

describe('ConfirmarCompraModal', () => {
    it('mostra o aviso de demonstração, os números e o total correto', () => {
        render(<ConfirmarCompraModal {...base} processando={false} />);

        expect(screen.getByText('Demonstração: nenhum pagamento é real.')).toBeInTheDocument();
        expect(screen.getByText('03, 07, 12')).toBeInTheDocument();
        // 3 números x R$ 12,50
        expect(screen.getByText(/37,50/)).toBeInTheDocument();
    });

    it('trava os botões enquanto envia, sem derrubar o foco', async () => {
        const onConfirmar = vi.fn();
        const user = userEvent.setup();
        render(<ConfirmarCompraModal {...base} onConfirmar={onConfirmar} processando />);

        const botao = screen.getByRole('button', { name: 'Enviando...' });
        expect(botao).toHaveAttribute('aria-disabled', 'true');
        expect(botao).toBeEnabled(); // `disabled` jogaria o foco para o início da página
        await user.click(botao);
        await user.click(botao);
        expect(onConfirmar).not.toHaveBeenCalled();
    });

    it('confirma uma vez e cancela com Escape', async () => {
        const onConfirmar = vi.fn();
        const onCancelar = vi.fn();
        const user = userEvent.setup();
        render(
            <ConfirmarCompraModal
                {...base}
                onConfirmar={onConfirmar}
                onCancelar={onCancelar}
                processando={false}
            />,
        );

        await user.click(screen.getByRole('button', { name: 'Confirmar compra' }));
        expect(onConfirmar).toHaveBeenCalledTimes(1);
        await user.keyboard('{Escape}');
        expect(onCancelar).toHaveBeenCalled();
    });

    it('depois de comprar, diz que a compra foi feita, lista os números e que nada foi cobrado', () => {
        render(
            <ConfirmarCompraModal {...base} numeros={[]} comprados={[3, 7]} processando={false} />,
        );

        expect(screen.getByRole('dialog', { name: 'Compra feita' })).toHaveFocus();
        expect(screen.getByText('Números comprados: 03, 07')).toBeInTheDocument();
        expect(screen.getByText(/nada foi cobrado/)).toBeInTheDocument();
        expect(screen.queryByText(/reservad/)).toBeNull();
        expect(screen.getByRole('link', { name: 'Ver em Minhas cotas' })).toHaveAttribute(
            'href',
            '/minhas-cotas',
        );
    });
});
