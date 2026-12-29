<?php

namespace App\Http\Controllers;

use App\Actions\ComprarNumeros;
use App\Exceptions\Compra\CompraException;
use App\Exceptions\Compra\NumeroIndisponivel;
use App\Http\Requests\ComprarRequest;
use App\Models\Rifa;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;

class CompraController extends Controller
{
    public function store(ComprarRequest $request, Rifa $rifa, ComprarNumeros $comprarNumeros): RedirectResponse|JsonResponse
    {
        try {
            $comprados = $comprarNumeros->execute($request->user(), $rifa->id, $request->validated('numeros'));
        } catch (CompraException $e) {
            // Clientes JSON (API/testes) recebem 422 com a lista; o front Inertia recebe redirect com o erro
            // e a grade recarregada com o estado atual do servidor.
            if (! $request->header('X-Inertia') && $request->expectsJson()) {
                return response()->json([
                    'message' => $e->getMessage(),
                    'numeros_indisponiveis' => $e instanceof NumeroIndisponivel ? $e->numeros : [],
                ], 422);
            }

            return redirect()->back()
                ->withErrors(['compra' => $e->getMessage()]);
        }

        $numeros = $comprados->pluck('descricao')->map(fn ($d) => (int) $d)->values()->all();

        return redirect()->back()
            ->with('success', sprintf(
                'Compra feita: %s. Demonstração: nada foi cobrado.',
                count($numeros) === 1 ? '1 número é seu' : count($numeros).' números são seus',
            ))
            ->with('numeros_comprados', $numeros);
    }
}
