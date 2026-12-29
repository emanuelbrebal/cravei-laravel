<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\Fabrica;

/** Quem entra para comprar volta para a rifa em que estava. */
function cadastro(array $extra = []): array
{
    return array_merge([
        'name' => 'Ana Souza', 'email' => 'ana@teste.dev', 'role' => 'comprador',
        'password' => 'senha-segura', 'password_confirmation' => 'senha-segura',
    ], $extra);
}

beforeEach(fn () => config(['demo.enabled' => false]));

it('login, cadastro e botão de demonstração voltam para a rifa', function () {
    $rifa = Fabrica::rifa(10);
    $destino = route('rifas.show', $rifa);
    User::factory()->create(['email' => 'l@teste.dev', 'password' => 'segredo123']);

    $this->post('/login', ['email' => 'l@teste.dev', 'password' => 'segredo123', 'rifa' => $rifa->id])
        ->assertRedirect($destino);
    auth()->logout();

    $this->post('/registro', cadastro(['rifa' => (string) $rifa->id]))->assertRedirect($destino);
    auth()->logout();

    config(['demo.enabled' => true, 'demo.contas.comprador' => 'ana@teste.dev']);
    $this->post('/demo/comprador', ['rifa' => $rifa->id])->assertRedirect($destino);
});

it('ignora destino que não seja o id de uma rifa ativa', function (mixed $destino) {
    User::factory()->create(['email' => 'l@teste.dev', 'password' => 'segredo123']);

    $this->post('/login', ['email' => 'l@teste.dev', 'password' => 'segredo123', 'rifa' => $destino])
        ->assertRedirect(route('rifas.index'));
    auth()->logout();

    $this->post('/registro', cadastro(['rifa' => $destino]))->assertRedirect(route('rifas.index'));
    auth()->logout();

    config(['demo.enabled' => true, 'demo.contas.comprador' => 'ana@teste.dev']);
    $this->post('/demo/comprador', ['rifa' => $destino])->assertRedirect(route('rifas.index'));
})->with([
    'url externa' => 'https://malicioso.example',
    'sem protocolo' => '//malicioso.example',
    'caminho' => '/minhas-cotas',
    'id com sufixo' => '1@malicioso.example',
    'inexistente' => 999999,
    'número enorme' => '99999999999999999999999',
    'lista' => [['1']],
]);

it('não volta para rifa desativada', function () {
    $rifa = Fabrica::rifa(10);
    $rifa->forceFill(['ativado' => false])->save();
    User::factory()->create(['email' => 'l@teste.dev', 'password' => 'segredo123']);

    $this->post('/login', ['email' => 'l@teste.dev', 'password' => 'segredo123', 'rifa' => $rifa->id])
        ->assertRedirect(route('rifas.index'));
});

it('as telas de entrar e criar conta sabem de qual rifa a pessoa veio', function (string $rota) {
    $rifa = Fabrica::rifa(10, ['titulo_rifa' => 'Moto']);

    $this->get("{$rota}?rifa={$rifa->id}")
        ->assertInertia(fn (Assert $p) => $p->where('rifa', ['id' => $rifa->id, 'titulo' => 'Moto']));
    $this->get("{$rota}?rifa=https://malicioso.example")
        ->assertInertia(fn (Assert $p) => $p->where('rifa', null));
})->with(['/login', '/registro']);
