import { describe, expect, it } from 'vitest';

import { indiceDaFaixa, livreMaisPerto, montarFaixas } from '@/lib/faixas';
import type { NumeroRifa } from '@/types/rifa';

const rifa = (total: number, vendidos: number[] = []): NumeroRifa[] =>
    Array.from({ length: total }, (_, i) => ({
        numero: i + 1,
        status: vendidos.includes(i + 1) ? 'vendido' : 'livre',
    }));

describe('faixas', () => {
    it('divide de 100 em 100, com a última menor, e conta os livres', () => {
        const faixas = montarFaixas(rifa(250, [1, 2, 101]));
        expect(faixas.map((f) => [f.inicio, f.fim, f.livres])).toEqual([
            [1, 100, 98],
            [101, 200, 99],
            [201, 250, 50],
        ]);
    });

    it('sabe em que faixa cada número cai', () => {
        expect([1, 100, 101, 777, 1000].map(indiceDaFaixa)).toEqual([0, 0, 1, 7, 9]);
    });

    it('acha o livre mais perto, pulando vendidos e já escolhidos', () => {
        const numeros = rifa(1000, [776, 777, 778]);
        expect(livreMaisPerto(numeros, 777)).toBe(775);
        expect(livreMaisPerto(numeros, 777, new Set([775]))).toBe(779);
        expect(livreMaisPerto(rifa(3, [1, 2, 3]), 2)).toBeNull();
    });
});
