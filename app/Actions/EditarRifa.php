<?php

namespace App\Actions;

use App\Exceptions\Compra\RifaComVendas;
use App\Models\Numero;
use App\Models\Rifa;
use Illuminate\Support\Facades\DB;

/**
 * Edita a rifa sem mudar as regras para quem já comprou: preço e prêmio travam na primeira venda,
 * e a quantidade de números nunca muda.
 *
 * Trava os números na mesma ordem de ComprarNumeros: uma compra em andamento termina antes da
 * conferência, e uma compra nova espera a edição acabar.
 */
class EditarRifa
{
    /**
     * @param  array<string, mixed>  $dados
     *
     * @throws RifaComVendas
     */
    public function execute(Rifa $rifa, array $dados): Rifa
    {
        unset($dados['qtd_num'], $dados['organizador_id']);

        return DB::transaction(function () use ($rifa, $dados) {
            $vendida = Numero::query()
                ->where('id_rifa', $rifa->id)
                ->orderBy('descricao')
                ->lockForUpdate()
                ->pluck('comprado')
                ->contains(true);

            $atual = Rifa::findOrFail($rifa->id);

            if ($vendida && $this->mudaORegra($atual, $dados)) {
                throw new RifaComVendas;
            }

            $atual->update($dados);

            return $atual;
        });
    }

    /** @param  array<string, mixed>  $dados */
    private function mudaORegra(Rifa $rifa, array $dados): bool
    {
        return round((float) $dados['preco_numeros'], 2) !== round((float) $rifa->preco_numeros, 2)
            || trim($dados['premiacao']) !== trim((string) $rifa->premiacao);
    }
}
