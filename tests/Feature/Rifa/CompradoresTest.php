<?php

use App\Actions\ComprarNumeros;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\Fabrica;

it('a dona vê o nome e os números de cada comprador', function () {
    $dona = Fabrica::organizador();
    $rifa = Fabrica::rifa(20, [], $dona);
    $comprar = app(ComprarNumeros::class);
    $comprar->execute(Fabrica::comprador(2), $rifa->id, [9]);
    $comprar->execute(Fabrica::comprador(1), $rifa->id, [12, 3]);
    $comprar->execute(Fabrica::comprador(1), $rifa->id, [1]);

    $this->actingAs($dona)->get("/rifas/{$rifa->id}/compradores")->assertOk()->assertInertia(fn (Assert $p) => $p
        ->component('rifas/compradores')
        ->has('compradores', 2)
        ->where('compradores.0', ['nome' => 'Comprador 1', 'numeros' => [1, 3, 12]])
        ->where('compradores.1', ['nome' => 'Comprador 2', 'numeros' => [9]]));
});

it('o e-mail do comprador não sai do servidor', function () {
    $dona = Fabrica::organizador();
    $rifa = Fabrica::rifa(20, [], $dona);
    app(ComprarNumeros::class)->execute(Fabrica::comprador(1), $rifa->id, [1]);

    $this->actingAs($dona)->get("/rifas/{$rifa->id}/compradores")->assertDontSee('comprador1@teste.dev');
});

it('outra instituição, comprador e visitante não veem os compradores', function () {
    $rifa = Fabrica::rifa(20, [], Fabrica::organizador(1));

    $this->get("/rifas/{$rifa->id}/compradores")->assertRedirect('/login');
    $this->actingAs(Fabrica::organizador(2))->get("/rifas/{$rifa->id}/compradores")->assertForbidden();
    $this->actingAs(Fabrica::comprador())->get("/rifas/{$rifa->id}/compradores")->assertForbidden();
});
