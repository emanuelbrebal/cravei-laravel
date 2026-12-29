import { useCallback, useEffect, useRef, useState } from 'react';

import { guardar, lerGuardado } from '@/lib/guardados';

const doGuardado = (chave: string | undefined, limite: number): number[] => {
    const lido = chave ? lerGuardado(chave) : null;
    return Array.isArray(lido) ? lido.filter((n) => Number.isInteger(n)).slice(0, limite) : [];
};

/**
 * Seleção de números com limite. Com `chave`, sobrevive a recarregar e a sair da tela.
 * `herdarDe` é a chave de quando a pessoa ainda não tinha entrado: vale mais que a guardada na conta, e some.
 */
export function useSelecao(limite: number, chave?: string, herdarDe?: string) {
    const [selecionados, setSelecionados] = useState<ReadonlySet<number>>(() => {
        const herdados = doGuardado(herdarDe, limite);
        return new Set(herdados.length > 0 ? herdados : doGuardado(chave, limite));
    });
    const [limiteAtingido, setLimiteAtingido] = useState(false);
    const atual = useRef(selecionados); // dois toques antes do próximo render contam os dois

    const trocar = useCallback((proximo: ReadonlySet<number>) => {
        atual.current = proximo;
        setSelecionados(proximo);
    }, []);

    useEffect(() => {
        if (chave) guardar(chave, selecionados.size > 0 ? [...selecionados] : null);
    }, [chave, selecionados]);

    useEffect(() => {
        if (herdarDe) guardar(herdarDe, null);
    }, [herdarDe]);

    const alternar = useCallback(
        (numero: number) => {
            const proximo = new Set(atual.current);
            if (!proximo.delete(numero)) {
                if (proximo.size >= limite) {
                    setLimiteAtingido(true);
                    return;
                }
                proximo.add(numero);
            }
            setLimiteAtingido(false);
            trocar(proximo);
        },
        [limite, trocar],
    );

    const limpar = useCallback(() => {
        trocar(new Set());
        setLimiteAtingido(false);
    }, [trocar]);

    /** Mantém só os números que ainda satisfazem o predicado (ex.: continuam livres) e devolve os que saíram. */
    const manter = useCallback(
        (predicado: (numero: number) => boolean): number[] => {
            const sairam = [...atual.current].filter((n) => !predicado(n));
            if (sairam.length > 0) {
                trocar(new Set([...atual.current].filter(predicado)));
                setLimiteAtingido(false);
            }
            return sairam;
        },
        [trocar],
    );

    return { selecionados, alternar, limpar, manter, limiteAtingido };
}
