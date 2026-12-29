<?php

namespace App\Support;

use App\Models\Rifa;
use Illuminate\Http\Request;

/**
 * Rifa para onde a pessoa volta depois de entrar ou se cadastrar.
 *
 * O cliente manda só o id, nunca uma URL: sem endereço vindo de fora, não há redirecionamento aberto.
 */
class RifaDeRetorno
{
    public static function buscar(Request $request): ?Rifa
    {
        $id = $request->input('rifa');

        if (! is_scalar($id) || preg_match('/^[1-9]\d{0,17}$/', (string) $id) !== 1) {
            return null;
        }

        return Rifa::where('ativado', true)->find((int) $id);
    }

    /** @return array{id: int, titulo: string}|null */
    public static function resumo(Request $request): ?array
    {
        $rifa = self::buscar($request);

        return $rifa ? ['id' => $rifa->id, 'titulo' => $rifa->titulo_rifa] : null;
    }
}
