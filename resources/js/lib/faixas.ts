import type { NumeroRifa } from '@/types/rifa';

/** Rifa com mais números que isto mostra uma faixa por vez. */
export const TAMANHO_DA_FAIXA = 100;

export interface Faixa {
    inicio: number;
    fim: number;
    numeros: NumeroRifa[];
    livres: number;
}

export function montarFaixas(numeros: NumeroRifa[]): Faixa[] {
    const faixas: Faixa[] = [];
    for (let i = 0; i < numeros.length; i += TAMANHO_DA_FAIXA) {
        const parte = numeros.slice(i, i + TAMANHO_DA_FAIXA);
        faixas.push({
            inicio: parte[0].numero,
            fim: parte[parte.length - 1].numero,
            numeros: parte,
            livres: parte.filter((n) => n.status === 'livre').length,
        });
    }
    return faixas;
}

export const indiceDaFaixa = (numero: number) => Math.floor((numero - 1) / TAMANHO_DA_FAIXA);

/** O livre mais próximo do alvo, sem contar os já escolhidos. No empate, o menor. */
export function livreMaisPerto(
    numeros: NumeroRifa[],
    alvo: number,
    escolhidos: ReadonlySet<number> = new Set(),
): number | null {
    let melhor: number | null = null;
    for (const { numero, status } of numeros) {
        if (status !== 'livre' || escolhidos.has(numero) || numero === alvo) continue;
        if (melhor === null || Math.abs(numero - alvo) < Math.abs(melhor - alvo)) melhor = numero;
    }
    return melhor;
}
