<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ComprarRequest extends FormRequest
{
    public function authorize(): bool
    {
        // Só comprador compra; organizador recebe 403.
        return $this->user()?->isComprador() ?? false;
    }

    public function rules(): array
    {
        return [
            'numeros' => ['required', 'array', 'min:1'],
            'numeros.*' => ['integer', 'min:1'],
        ];
    }

    public function messages(): array
    {
        return [
            'numeros.required' => 'Escolha ao menos um número.',
            'numeros.array' => 'Escolha ao menos um número.',
            'numeros.min' => 'Escolha ao menos um número.',
            'numeros.*.integer' => 'Os números escolhidos devem ser inteiros.',
            'numeros.*.min' => 'Algum dos números escolhidos não existe nesta rifa.',
        ];
    }
}
