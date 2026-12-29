<?php

namespace Database\Seeders;

use App\Models\Numero;
use App\Models\Rifa;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class VendaSeeder extends Seeder
{
    /** Números já vendidos em cada rifa do RifaSeeder; o que não é da Lara vai para outros compradores. */
    private const VENDAS = [
        'Carro 0 km' => ['vendidos' => 412, 'lara' => 5],
        'Moto 0 km' => ['vendidos' => 17, 'lara' => 2],
        'Pintura a óleo' => ['vendidos' => 86, 'lara' => 0],
        'Kit cozinha' => ['vendidos' => 6, 'lara' => 0],
    ];

    /**
     * Vendas fictícias, para a demonstração não abrir vazia. Grava em lote, sem
     * passar por ComprarNumeros: o banco acabou de ser criado e não há disputa.
     */
    public function run(): void
    {
        $lara = User::where('email', 'laraveloso@example.com')->firstOrFail()->id;
        $outros = $this->outrosCompradores();

        foreach (self::VENDAS as $titulo => ['vendidos' => $vendidos, 'lara' => $daLara]) {
            $rifa = Rifa::where('titulo_rifa', $titulo)->firstOrFail();

            // A ordem pelo hash espalha as vendas pela grade e é igual a cada demo:reset.
            $sorteados = collect(range(1, (int) $rifa->qtd_num))
                ->sortBy(fn (int $n) => md5("{$titulo}-{$n}"))
                ->take($vendidos)
                ->values();

            $this->vender($rifa->id, $lara, $sorteados->take($daLara)->all());

            $sorteados->skip($daLara)->split(count($outros))->each(
                fn ($numeros, int $i) => $this->vender($rifa->id, $outros[$i], $numeros->all())
            );
        }
    }

    /**
     * Compradores sem entrada: a senha é aleatória e não fica guardada.
     *
     * @return list<int>
     */
    private function outrosCompradores(): array
    {
        return array_map(
            fn (string $nome) => User::forceCreate([
                'name' => $nome,
                'email' => Str::slug($nome, '.').'@example.com',
                'password' => Str::random(40),
                'role' => User::ROLE_COMPRADOR,
            ])->id,
            ['Bento Farias', 'Iara Monteiro', 'Tomás Queiroz'],
        );
    }

    /** @param  array<int, int>  $numeros */
    private function vender(int $rifaId, int $compradorId, array $numeros): void
    {
        Numero::where('id_rifa', $rifaId)
            ->whereIn('descricao', $numeros)
            ->update(['comprado' => true, 'comprador_id' => $compradorId]);
    }
}
