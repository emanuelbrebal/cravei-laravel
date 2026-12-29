<?php

namespace App\Exceptions\Compra;

class NumeroInexistente extends CompraException
{
    /** @param  list<int>  $numeros */
    public function __construct(public readonly array $numeros = [])
    {
        parent::__construct(
            count($numeros) === 1
                ? "O número {$numeros[0]} não existe nesta rifa."
                : 'Algum dos números escolhidos não existe nesta rifa.'
        );
    }
}
