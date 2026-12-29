<?php

use App\Actions\ComprarNumeros;
use App\Models\Numero;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\Fabrica;

function edicao(array $extra = []): array
{
    return array_merge([
        'titulo_rifa' => 'Título novo',
        'preco_numeros' => '10,00',
        'premiacao' => 'Prêmio',
        'data_sorteio' => now()->addMonths(2)->toDateString(),
        'hora_sorteio' => '18:00',
    ], $extra);
}

beforeEach(fn () => Storage::fake('public'));

it('a dona edita tudo, menos a quantidade, enquanto ninguém comprou', function () {
    $dona = Fabrica::organizador();
    $rifa = Fabrica::rifa(20, [], $dona);

    $this->actingAs($dona)
        ->patch("/rifas/{$rifa->id}", edicao(['preco_numeros' => '7,50', 'premiacao' => 'Outro prêmio', 'qtd_num' => 500]))
        ->assertRedirect(route('rifas.minhas'))
        ->assertSessionHas('success');

    $rifa->refresh();
    expect($rifa->titulo_rifa)->toBe('Título novo')
        ->and((float) $rifa->preco_numeros)->toBe(7.5)
        ->and($rifa->premiacao)->toBe('Outro prêmio')
        ->and($rifa->qtd_num)->toBe(20)
        ->and(Numero::where('id_rifa', $rifa->id)->count())->toBe(20);
});

it('depois da primeira venda, preço e prêmio não mudam', function (array $mudanca) {
    $dona = Fabrica::organizador();
    $rifa = Fabrica::rifa(20, [], $dona);
    app(ComprarNumeros::class)->execute(Fabrica::comprador(), $rifa->id, [3]);

    $this->actingAs($dona)
        ->patch("/rifas/{$rifa->id}", edicao($mudanca))
        ->assertSessionHasErrors('preco_numeros');

    expect($rifa->refresh()->titulo_rifa)->toBe('Rifa de teste');
})->with([[['preco_numeros' => '20']], [['premiacao' => 'Outro prêmio']]]);

it('depois da primeira venda, título e sorteio ainda mudam', function () {
    $dona = Fabrica::organizador();
    $rifa = Fabrica::rifa(20, [], $dona);
    app(ComprarNumeros::class)->execute(Fabrica::comprador(), $rifa->id, [3]);

    $this->actingAs($dona)->patch("/rifas/{$rifa->id}", edicao())->assertSessionHasNoErrors();

    expect($rifa->refresh()->titulo_rifa)->toBe('Título novo')
        ->and($rifa->hora_sorteio)->toStartWith('18:00');
});

it('só a dona abre e salva a edição', function () {
    $rifa = Fabrica::rifa(10, [], Fabrica::organizador(1));

    foreach ([Fabrica::organizador(2), Fabrica::comprador()] as $outro) {
        $this->actingAs($outro)->get("/rifas/{$rifa->id}/editar")->assertForbidden();
        $this->actingAs($outro)->patch("/rifas/{$rifa->id}", edicao())->assertForbidden();
    }

    expect($rifa->refresh()->titulo_rifa)->toBe('Rifa de teste');
});

it('visitante é levado para entrar', function () {
    $rifa = Fabrica::rifa(10);

    $this->get("/rifas/{$rifa->id}/editar")->assertRedirect('/login');
    $this->patch("/rifas/{$rifa->id}", edicao())->assertRedirect('/login');
});

it('sorteio que já passou mantém a data, mas não aceita outra data passada', function () {
    $dona = Fabrica::organizador();
    $rifa = Fabrica::rifa(10, ['data_sorteio' => '2020-01-10'], $dona);

    $this->actingAs($dona)->patch("/rifas/{$rifa->id}", edicao(['data_sorteio' => '2020-01-10']))->assertSessionHasNoErrors();
    $this->actingAs($dona)->patch("/rifas/{$rifa->id}", edicao(['data_sorteio' => '2020-01-11']))->assertSessionHasErrors('data_sorteio');
});

it('trocar a foto apaga a antiga; não enviar foto mantém a atual', function () {
    $dona = Fabrica::organizador();
    $rifa = Fabrica::rifa(10, ['imagem' => UploadedFile::fake()->image('a.jpg')->store('rifas', 'public')], $dona);
    $antiga = $rifa->imagem;

    $this->actingAs($dona)->patch("/rifas/{$rifa->id}", edicao())->assertSessionHasNoErrors();
    expect($rifa->refresh()->imagem)->toBe($antiga);

    $this->actingAs($dona)->patch("/rifas/{$rifa->id}", edicao(['imagem' => UploadedFile::fake()->image('b.jpg')]));
    Storage::disk('public')->assertMissing($antiga);
    Storage::disk('public')->assertExists($rifa->refresh()->imagem);
});

it('a tela de edição diz quantos números já foram vendidos', function () {
    $dona = Fabrica::organizador();
    $rifa = Fabrica::rifa(10, [], $dona);
    app(ComprarNumeros::class)->execute(Fabrica::comprador(), $rifa->id, [1, 2]);

    $this->actingAs($dona)->get("/rifas/{$rifa->id}/editar")->assertInertia(fn (Assert $p) => $p
        ->component('rifas/create')
        ->where('rifa.vendidos', 2)
        ->where('rifa.total', 10));
});
