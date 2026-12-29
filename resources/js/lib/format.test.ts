import { describe, expect, it } from 'vitest';

import { formatarNumero, formatarSorteio, lerPreco } from '@/lib/format';

describe('format', () => {
    it('o número tem tantos dígitos quantos o total', () => {
        expect([formatarNumero(7, 10), formatarNumero(7, 100), formatarNumero(778, 1000)]).toEqual([
            '07',
            '007',
            '0778',
        ]);
    });

    it('lê o preço como o servidor', () => {
        expect(lerPreco('7,50')).toBe(7.5);
        expect(lerPreco(' 1.250,00 ')).toBe(1250);
        expect(lerPreco('1.250')).toBe(1250);
        expect(lerPreco('1.000.000')).toBe(1_000_000);
        expect(lerPreco('7.50')).toBe(7.5);
        expect(lerPreco('0.500')).toBe(0.5);
        expect(lerPreco('10')).toBe(10);
        for (const ruim of ['', '1,250.00', '7,5,0', '12.34,00', 'sete', '-1']) {
            expect(lerPreco(ruim)).toBeNull();
        }
    });

    it('junta data e hora do sorteio', () => {
        expect(formatarSorteio('2027-03-10', '19:30')).toBe('10/03/2027 às 19:30');
        expect(formatarSorteio(null, '19:30')).toBe('A definir');
    });
});
