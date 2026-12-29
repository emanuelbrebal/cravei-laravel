import { describe, expect, it } from 'vitest';

import { buscarCompradores } from '@/lib/compradores';

const gente = [
    { nome: 'Débora Lins', numeros: [3, 77] },
    { nome: 'Lara Veloso', numeros: [9] },
];

describe('buscarCompradores', () => {
    it('sem busca mostra todos', () => {
        expect(buscarCompradores(gente, ' ', 100).lista).toEqual(gente);
    });

    it('número vendido mostra só o dono, com ou sem zeros', () => {
        for (const busca of ['77', '077']) {
            const r = buscarCompradores(gente, busca, 100);
            expect(r).toEqual({ lista: [gente[0]], aviso: '077 é de Débora Lins.', numero: 77 });
        }
    });

    it('número livre e número fora da rifa dizem isso', () => {
        expect(buscarCompradores(gente, '50', 100).aviso).toBe('050 ainda está livre.');
        expect(buscarCompradores(gente, '101', 100).aviso).toBe('Esta rifa vai de 1 a 100.');
    });

    it('nome é achado sem acento', () => {
        expect(buscarCompradores(gente, 'debora', 100).lista).toEqual([gente[0]]);
        expect(buscarCompradores(gente, 'zé', 100).aviso).toBe('Ninguém com “zé”.');
    });
});
