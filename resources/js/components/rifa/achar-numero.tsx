import { Search } from 'lucide-react';
import { type FormEvent, useState } from 'react';

import { Button } from '@/components/ui/button';

/** Campo "Achar um número". Só confere se o número existe; o resto é de quem usa. */
export default function AcharNumero({
    total,
    aoAchar,
}: {
    total: number;
    aoAchar: (numero: number) => void;
}) {
    const [texto, setTexto] = useState('');
    const [erro, setErro] = useState('');

    const enviar = (e: FormEvent) => {
        e.preventDefault();
        const numero = Number(texto);
        if (!texto || numero < 1 || numero > total) {
            setErro(`Digite um número de 1 a ${total}.`);
            return;
        }
        setErro('');
        aoAchar(numero);
    };

    return (
        <form role="search" onSubmit={enviar} noValidate>
            <label htmlFor="achar" className="text-sm font-semibold text-grafite">
                Achar um número
            </label>
            <div className="mt-1 flex gap-2">
                <input
                    id="achar"
                    inputMode="numeric"
                    enterKeyHint="search"
                    autoComplete="off"
                    maxLength={String(total).length}
                    placeholder={`1 a ${total}`}
                    value={texto}
                    onChange={(e) => setTexto(e.target.value.replace(/\D/g, ''))}
                    aria-invalid={erro ? true : undefined}
                    aria-describedby={erro ? 'achar-erro' : undefined}
                    className="numero-display min-h-12 w-full min-w-0 flex-1 rounded-tile border-2 border-grafite bg-branco px-3 text-xl text-grafite placeholder:font-sans placeholder:text-base placeholder:font-normal placeholder:text-tinta-suave aria-invalid:border-erro"
                />
                <Button type="submit" variant="contorno">
                    <Search aria-hidden="true" className="size-5" />
                    Achar
                </Button>
            </div>
            {erro && (
                <p id="achar-erro" role="alert" className="mt-1 text-sm text-erro">
                    {erro}
                </p>
            )}
        </form>
    );
}
