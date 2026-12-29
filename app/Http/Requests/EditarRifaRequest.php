<?php

namespace App\Http\Requests;

class EditarRifaRequest extends CriarRifaRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('update', $this->route('rifa')) ?? false;
    }

    /** Como na criação, sem a quantidade; a foto só vem quando troca. */
    public function rules(): array
    {
        $regras = parent::rules();
        unset($regras['qtd_num']);

        // Sorteio que já passou pode continuar com a data que tem.
        if ($this->input('data_sorteio') === $this->route('rifa')->data_sorteio?->toDateString()) {
            $regras['data_sorteio'] = 'required|date';
        }

        $regras['imagem'] = config('demo.enabled') ? 'prohibited' : 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048';

        return $regras;
    }
}
