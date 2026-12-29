<?php

namespace App\Exceptions\Compra;

class NumeroIndisponivel extends CompraException
{
    /**
     * @param  list<int>  $numeros  todos os pedidos que já têm dono
     * @param  int  $total  números da rifa: define quantos dígitos aparecem, como na grade
     * @param  list<int>  $meus  os que já são de quem está comprando
     */
    public function __construct(public readonly array $numeros, int $total, array $meus = [])
    {
        $frase = function (array $lista, string $um, string $varios) use ($total): ?string {
            $lista = array_map(fn (int $n) => str_pad((string) $n, strlen((string) $total), '0', STR_PAD_LEFT), array_values($lista));

            return match (count($lista)) {
                0 => null,
                1 => "O {$lista[0]} {$um}.",
                default => 'Os números '.implode(', ', $lista)." {$varios}.",
            };
        };

        parent::__construct(implode(' ', array_filter([
            $frase(array_diff($numeros, $meus), 'já foi vendido', 'já foram vendidos'),
            $frase($meus, 'já é seu', 'já são seus'),
        ])));
    }
}
