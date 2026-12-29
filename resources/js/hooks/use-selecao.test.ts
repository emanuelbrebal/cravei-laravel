import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useSelecao } from '@/hooks/use-selecao';
import { limparGuardados } from '@/lib/guardados';

const abrir = (rifa = 1, limite = 20) => renderHook(() => useSelecao(limite, `escolha:${rifa}`));

describe('useSelecao guardada', () => {
    beforeEach(() => window.sessionStorage.clear());
    afterEach(() => vi.restoreAllMocks());

    it('sobrevive a sair da tela, uma escolha por rifa', () => {
        const tela = abrir(1);
        act(() => tela.result.current.alternar(5));
        act(() => tela.result.current.alternar(250));
        tela.unmount();

        expect([...abrir(1).result.current.selecionados]).toEqual([5, 250]);
        expect(abrir(2).result.current.selecionados.size).toBe(0);
    });

    it('limpar e sair da conta apagam o que foi guardado', () => {
        const tela = abrir();
        act(() => tela.result.current.alternar(5));
        act(() => tela.result.current.limpar());
        expect(abrir().result.current.selecionados.size).toBe(0);

        act(() => tela.result.current.alternar(6));
        tela.unmount();
        window.sessionStorage.setItem('de-outro', '1');
        limparGuardados();
        expect(abrir().result.current.selecionados.size).toBe(0);
        expect(window.sessionStorage.getItem('de-outro')).toBe('1');
    });

    it('manter devolve o que saiu', () => {
        const { result } = abrir();
        act(() => [1, 2, 3].forEach(result.current.alternar));
        let sairam: number[] = [];
        act(() => {
            sairam = result.current.manter((n) => n !== 2);
        });
        expect(sairam).toEqual([2]);
        expect([...result.current.selecionados]).toEqual([1, 3]);
    });

    it('o que passa do limite não entra, nem vindo do guardado', () => {
        const { result, unmount } = abrir(1, 2);
        act(() => [1, 2, 3].forEach(result.current.alternar)); // três toques antes de um render
        expect([...result.current.selecionados]).toEqual([1, 2]);
        expect(result.current.limiteAtingido).toBe(true);
        unmount();

        window.sessionStorage.setItem('cravei:escolha:1', '[1,2,3,"x",null]');
        expect(abrir(1, 2).result.current.selecionados.size).toBe(2);
    });

    it('sem armazenamento ou com lixo guardado, só não lembra', () => {
        window.sessionStorage.setItem('cravei:escolha:1', '{quebrado');
        expect(abrir().result.current.selecionados.size).toBe(0);

        vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
            throw new Error('bloqueado');
        });
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new Error('cheio');
        });
        const { result } = abrir();
        act(() => result.current.alternar(5));
        expect([...result.current.selecionados]).toEqual([5]);
    });
});
