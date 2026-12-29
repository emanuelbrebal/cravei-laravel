<?php

use App\Models\Rifa;
use App\Models\User;
use Illuminate\Support\Arr;
use Tests\Support\Fabrica;

/** Nada de mensagem em inglês: toda regra do Laravel tem frase em pt-BR. */
function formularioDeRifa(array $extra = []): array
{
    return array_merge([
        'titulo_rifa' => 'Cesta', 'preco_numeros' => '5', 'premiacao' => 'Cesta de café', 'qtd_num' => 10,
        'data_sorteio' => now()->addDays(10)->toDateString(), 'hora_sorteio' => '10:00',
    ], $extra);
}

beforeEach(fn () => config(['demo.enabled' => true])); // cria rifa sem precisar de imagem

it('cobre em pt-BR todas as regras de validação do Laravel', function () {
    $ingles = require base_path('vendor/laravel/framework/src/Illuminate/Translation/lang/en/validation.php');
    $portugues = require lang_path('pt_BR/validation.php');

    expect(app()->getLocale())->toBe('pt_BR')
        ->and(array_diff(array_keys(Arr::dot(Arr::except($ingles, ['custom', 'attributes']))), array_keys(Arr::dot($portugues))))->toBe([]);
});

it('título e prêmio longos explicam o limite em pt-BR', function () {
    $this->actingAs(Fabrica::organizador())
        ->post('/rifas', formularioDeRifa(['titulo_rifa' => str_repeat('a', 121), 'premiacao' => str_repeat('b', 256)]))
        ->assertSessionHasErrors([
            'titulo_rifa' => 'O título deve ter no máximo 120 caracteres.',
            'premiacao' => 'O prêmio deve ter no máximo 255 caracteres.',
        ]);
});

it('cadastro e compra respondem em pt-BR', function () {
    config(['demo.enabled' => false]);
    $longo = str_repeat('a', 256);
    $this->post('/registro', ['name' => $longo, 'email' => $longo, 'role' => 'comprador'])->assertSessionHasErrors([
        'name' => 'O nome deve ter no máximo 255 caracteres.',
        'email' => 'Informe um e-mail válido.',
        'password' => 'Informe a senha.',
    ]);

    $rifa = Fabrica::rifa(5);
    $this->actingAs(Fabrica::comprador())->post("/rifas/{$rifa->id}/comprar", ['numeros' => [0]])
        ->assertSessionHasErrors(['numeros.0' => 'Algum dos números escolhidos não existe nesta rifa.']);
});

it('excesso de tentativas de login vira erro em pt-BR no formulário', function () {
    User::factory()->create(['email' => 'l@teste.dev']);
    foreach (range(1, 5) as $i) {
        $this->post('/login', ['email' => 'l@teste.dev', 'password' => 'errada']);
    }

    $this->from('/login')->withHeaders(['X-Inertia' => 'true'])
        ->post('/login', ['email' => 'l@teste.dev', 'password' => 'errada'])
        ->assertRedirect('/login');

    expect(session('errors')->first('email'))->toStartWith('Muitas tentativas. Tente de novo em');
});

it('aceita preço com vírgula e com ponto', function (string $digitado, string $gravado) {
    $this->actingAs(Fabrica::organizador())
        ->post('/rifas', formularioDeRifa(['preco_numeros' => $digitado]))
        ->assertSessionHasNoErrors();

    expect((float) Rifa::sole()->preco_numeros)->toBe((float) $gravado);
})->with([
    ['7,50', '7.50'],
    ['7,5', '7.5'],
    [' 7,50 ', '7.50'],
    ['1.250,00', '1250'],
    ['1250,00', '1250'],
    ['12.345,67', '12345.67'],
    // Ponto com três dígitos depois é milhar; senão, decimal.
    ['1.250', '1250'],
    ['12.500', '12500'],
    ['1.000.000', '1000000'],
    ['7.50', '7.50'],
    ['0.500', '0.5'],
    ['10', '10'],
    ['1000000', '1000000'],
]);

it('recusa preço malformado com uma dica em pt-BR', function (string $digitado, string $mensagem) {
    $this->actingAs(Fabrica::organizador())
        ->post('/rifas', formularioDeRifa(['preco_numeros' => $digitado]))
        ->assertSessionHasErrors(['preco_numeros' => $mensagem]);

    expect(Rifa::count())->toBe(0);
})->with([
    ['1,250.00', 'Escreva o preço como 7,50.'],
    ['7,5,0', 'Escreva o preço como 7,50.'],
    ['12.34,00', 'Escreva o preço como 7,50.'],
    ['sete', 'Escreva o preço como 7,50.'],
    ['0,00', 'O preço dos números deve ser no mínimo R$ 0,01.'],
    ['-1,00', 'Escreva o preço como 7,50.'],
    ['1.000.000,01', 'O preço dos números deve ser no máximo R$ 1.000.000,00.'],
]);
