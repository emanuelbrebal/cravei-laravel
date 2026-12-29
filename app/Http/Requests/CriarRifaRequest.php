<?php

namespace App\Http\Requests;

use App\Models\Rifa;
use Illuminate\Foundation\Http\FormRequest;

class CriarRifaRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        // Só organizador cria rifa; o organizador vem da sessão, não do formulário.
        return $this->user()?->can('create', Rifa::class) ?? false;
    }

    /**
     * Preço escrito à brasileira vira o formato do banco: "7,50" → "7.50", "1.250,00" e "1.250" → "1250".
     * Ponto com exatamente três dígitos depois é milhar; nos outros casos segue decimal ("7.50").
     */
    protected function prepareForValidation(): void
    {
        $preco = $this->input('preco_numeros');

        if (is_string($preco) && preg_match('/^((\d+|\d{1,3}(\.\d{3})+),\d{1,2}|[1-9]\d{0,2}(\.\d{3})+)$/', trim($preco)) === 1) {
            $this->merge(['preco_numeros' => str_replace(['.', ','], ['', '.'], trim($preco))]);
        }
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'titulo_rifa' => 'required|string|max:120',
            'qtd_num' => 'required|integer|min:1|max:1000',
            'preco_numeros' => 'required|numeric|min:0.01|max:1000000',
            'premiacao' => 'required|string|max:255',
            'data_sorteio' => 'required|date|after:today',
            'hora_sorteio' => 'required|date_format:H:i',
            // Na demonstração ninguém envia arquivo: o disco do provedor é público e temporário.
            'imagem' => config('demo.enabled') ? 'prohibited' : 'required|image|mimes:jpeg,png,jpg,webp|max:2048',
        ];
    }

    public function messages(): array
    {
        return [
            'titulo_rifa.required' => 'O título da rifa é obrigatório.',
            'titulo_rifa.string' => 'O título da rifa deve ser um texto.',
            'titulo_rifa.max' => 'O título deve ter no máximo 120 caracteres.',

            'qtd_num.required' => 'A quantidade de números é obrigatória.',
            'qtd_num.integer' => 'A quantidade de números deve ser um número inteiro.',
            'qtd_num.min' => 'A quantidade de números deve ser no mínimo 1.',
            'qtd_num.max' => 'A quantidade de números deve ser no máximo 1000.',

            'preco_numeros.required' => 'O preço dos números é obrigatório.',
            'preco_numeros.numeric' => 'Escreva o preço como 7,50.',
            'preco_numeros.min' => 'O preço dos números deve ser no mínimo R$ 0,01.',
            'preco_numeros.max' => 'O preço dos números deve ser no máximo R$ 1.000.000,00.',

            'premiacao.required' => 'A premiação é obrigatória.',
            'premiacao.string' => 'A premiação deve ser um texto.',
            'premiacao.max' => 'O prêmio deve ter no máximo 255 caracteres.',

            'data_sorteio.required' => 'A data do sorteio é obrigatória.',
            'data_sorteio.date' => 'A data do sorteio deve ser uma data válida.',
            'data_sorteio.after' => 'A data do sorteio deve ser após o dia de hoje.',

            'hora_sorteio.required' => 'O campo "Hora do Sorteio" é obrigatório.',
            'hora_sorteio.date_format' => 'O campo "Hora do Sorteio" deve ser uma hora válida no formato HH:mm (exemplo: 14:30).',

            'imagem.prohibited' => 'Na demonstração o envio de imagem fica desligado.',
            'imagem.required' => 'A imagem é obrigatória.',
            'imagem.image' => 'A imagem deve ser um arquivo de imagem.',
            'imagem.mimes' => 'A imagem deve ser dos tipos jpeg, png, jpg ou webp.',
            'imagem.max' => 'A imagem não pode ter mais de 2 MB.',
            'imagem.uploaded' => 'O envio da imagem falhou. Use um arquivo de até 2 MB.',
        ];
    }
}
