import type { InputHTMLAttributes } from 'react';

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
    label: string;
    error?: string;
    /** Ajuda curta, sempre visível. */
    dica?: string;
}

export default function Field({ label, error, dica, id, ...props }: FieldProps) {
    const fieldId = id ?? props.name;

    return (
        <div className="flex flex-col gap-1">
            <label htmlFor={fieldId} className="text-sm font-semibold text-grafite">
                {label}
            </label>
            <input
                id={fieldId}
                aria-invalid={error ? true : undefined}
                aria-describedby={
                    [error && `${fieldId}-erro`, dica && `${fieldId}-dica`]
                        .filter(Boolean)
                        .join(' ') || undefined
                }
                className="min-h-12 w-full min-w-0 rounded-tile border-2 border-grafite bg-branco px-3 py-2 text-grafite file:mr-3 file:rounded-pill file:border-2 file:border-grafite file:bg-papel file:px-3 file:py-1 file:font-semibold read-only:border-dashed read-only:bg-papel read-only:text-tinta-suave aria-invalid:border-erro"
                {...props}
            />
            {dica && (
                <p id={`${fieldId}-dica`} className="text-sm text-tinta-suave">
                    {dica}
                </p>
            )}
            {error && (
                <p id={`${fieldId}-erro`} role="alert" className="text-sm text-erro">
                    {error}
                </p>
            )}
        </div>
    );
}
