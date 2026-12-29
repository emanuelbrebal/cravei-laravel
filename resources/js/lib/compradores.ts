import { formatarNumero } from '@/lib/format';
import type { Comprador } from '@/types/rifa';

const simples = (texto: string) =>
    texto
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();

/** Só dígitos procura o dono do número; qualquer outra coisa procura por nome, sem ligar para acento. */
export function buscarCompradores(
    compradores: Comprador[],
    busca: string,
    total: number,
): { lista: Comprador[]; aviso: string; numero: number | null } {
    const termo = busca.trim();
    if (!termo) return { lista: compradores, aviso: '', numero: null };

    if (/^\d+$/.test(termo)) {
        const numero = Number(termo);
        if (numero < 1 || numero > total) {
            return { lista: [], aviso: `Esta rifa vai de 1 a ${total}.`, numero: null };
        }
        const nome = formatarNumero(numero, total);
        const dono = compradores.find((c) => c.numeros.includes(numero));
        return dono
            ? { lista: [dono], aviso: `${nome} é de ${dono.nome}.`, numero }
            : { lista: [], aviso: `${nome} ainda está livre.`, numero };
    }

    const lista = compradores.filter((c) => simples(c.nome).includes(simples(termo)));
    return { lista, aviso: lista.length ? '' : `Ninguém com “${termo}”.`, numero: null };
}
