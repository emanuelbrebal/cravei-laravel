<?php

namespace App\Exceptions\Compra;

/** Alguém já comprou: preço e prêmio não mudam mais. */
class RifaComVendas extends CompraException
{
    public function __construct()
    {
        parent::__construct('Alguém já comprou um número. Preço e prêmio não mudam mais.');
    }
}
