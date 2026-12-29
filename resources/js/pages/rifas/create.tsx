import { Head, useForm, usePage } from '@inertiajs/react';
import { type FormEvent, useEffect, useMemo, useState } from 'react';

import Field from '@/components/field';
import RifaCard from '@/components/rifa-card';
import { Aviso } from '@/components/ui/aviso';
import BotaoEnviar from '@/components/ui/botao-enviar';
import Ticket from '@/components/ui/ticket';
import { useFocoNoErro } from '@/hooks/use-foco-no-erro';
import { useTelaLarga } from '@/hooks/use-tela-larga';
import AppLayout, { TituloPagina } from '@/layouts/app-layout';
import { formatarMoeda, lerPreco } from '@/lib/format';
import { guardar, lerGuardado } from '@/lib/guardados';
import type { SharedData } from '@/types';
import type { RifaEditavel } from '@/types/rifa';

const VAZIO = {
    titulo_rifa: '',
    premiacao: '',
    preco_numeros: '',
    qtd_num: '',
    data_sorteio: '',
    hora_sorteio: '',
};
type Rascunho = typeof VAZIO;

/** Só os campos de texto conhecidos; a foto nunca é guardada. */
function lerRascunho(chave: string): Rascunho {
    const lido = lerGuardado(chave);
    const campos = Object.keys(VAZIO) as (keyof Rascunho)[];
    return campos.reduce((rascunho, campo) => {
        const valor = (lido as Partial<Rascunho> | null)?.[campo];
        return { ...rascunho, [campo]: typeof valor === 'string' ? valor : '' };
    }, VAZIO);
}

const temAlgo = (rascunho: Rascunho) => Object.values(rascunho).some((valor) => valor !== '');

const paraFormulario = (rifa: RifaEditavel): Rascunho => ({
    titulo_rifa: rifa.titulo,
    premiacao: rifa.premiacao,
    preco_numeros: rifa.preco.toFixed(2).replace('.', ','),
    qtd_num: String(rifa.total),
    data_sorteio: rifa.data_sorteio ?? '',
    hora_sorteio: rifa.hora_sorteio ?? '',
});

/** Cria uma rifa nova ou, com `rifa`, edita uma que já existe. */
export default function FormularioRifa({
    max_numeros,
    rifa,
}: {
    max_numeros: number;
    rifa?: RifaEditavel;
}) {
    const { auth, demo } = usePage<SharedData>().props;
    const largo = useTelaLarga();
    // Por conta: se a sessão cair e outra pessoa entrar nesta aba, o rascunho não passa para ela.
    const chave = `rascunho-rifa:${auth.user?.id}`;
    const [inicial] = useState(() => (rifa ? paraFormulario(rifa) : lerRascunho(chave)));
    const [recuperado, setRecuperado] = useState(() => !rifa && temAlgo(inicial));
    // Quem já comprou não pode ver a regra mudar: preço e prêmio param na primeira venda.
    const travada = (rifa?.vendidos ?? 0) > 0;
    const form = useForm<Rascunho & { imagem: File | null }>({ ...inicial, imagem: null });
    const { data } = form;
    useFocoNoErro(form.errors);

    useEffect(() => {
        if (rifa) return;
        const texto = { ...data, imagem: undefined };
        delete texto.imagem;
        guardar(chave, temAlgo(texto) ? texto : null);
    }, [chave, data, rifa]);

    const descartar = () => {
        form.setData({ ...VAZIO, imagem: null });
        form.clearErrors();
        setRecuperado(false);
        document.getElementById('titulo_rifa')?.focus();
    };

    const enviar = (e: FormEvent) => {
        e.preventDefault();
        if (form.processing) return;
        if (rifa) {
            // Arquivo só viaja em POST; o Laravel lê o método em `_method`.
            form.transform((dados) => ({ ...dados, _method: 'patch' }));
            form.post(`/rifas/${rifa.id}`, { forceFormData: true });
            return;
        }
        form.post('/rifas', {
            forceFormData: true,
            onSuccess: () => guardar(chave, null),
        });
    };

    const campo = (nome: keyof Rascunho) => ({
        name: nome,
        value: data[nome],
        onChange: (e: { target: { value: string } }) => form.setData(nome, e.target.value),
        error: form.errors[nome],
        required: true,
    });

    const preco = lerPreco(data.preco_numeros);
    const foto = useMemo(
        () => (data.imagem ? URL.createObjectURL(data.imagem) : null),
        [data.imagem],
    );
    useEffect(() => () => void (foto && URL.revokeObjectURL(foto)), [foto]);

    const titulo = rifa ? 'Editar rifa' : 'Criar rifa';
    const botao = (
        <BotaoEnviar form="criar-rifa" processando={form.processing} className="w-full">
            {rifa
                ? form.processing
                    ? 'Salvando...'
                    : 'Salvar mudanças'
                : form.processing
                  ? 'Criando...'
                  : 'Criar rifa'}
        </BotaoEnviar>
    );

    return (
        <AppLayout
            painel
            voltar={{ href: '/minhas-rifas', rotulo: 'Minhas rifas' }}
            rodape={<div className="px-(--margem) pt-3 pb-1">{botao}</div>}
        >
            <Head title={titulo} />
            <TituloPagina>{titulo}</TituloPagina>
            {travada && (
                <Aviso tom="info" className="mb-4 lg:mr-[27.5rem]">
                    {rifa?.vendidos === 1
                        ? '1 número já foi vendido.'
                        : `${rifa?.vendidos} números já foram vendidos.`}{' '}
                    Preço e prêmio não mudam mais.
                </Aviso>
            )}
            {recuperado && (
                <div className="mb-4 flex flex-wrap items-center justify-between gap-x-3 rounded-tile border-2 border-dashed border-grafite/50 bg-branco py-1 pr-1 pl-3 text-sm lg:mr-[27.5rem]">
                    <p className="py-1.5">
                        Continuando de onde você parou.
                        {!demo && ' Escolha a foto de novo.'}
                    </p>
                    <button
                        type="button"
                        onClick={descartar}
                        className="min-h-11 rounded-pill px-3 font-semibold underline underline-offset-4"
                    >
                        Começar do zero
                    </button>
                </div>
            )}
            <div className="lg:grid lg:grid-cols-[minmax(0,42rem)_minmax(0,25rem)] lg:items-start lg:justify-between lg:gap-10">
                <Ticket
                    as="div"
                    canhoto={
                        <p className="text-sm font-semibold text-grafite">
                            {rifa
                                ? `Bilhete nº ${String(rifa.id).padStart(3, '0')}`
                                : 'Novo bilhete'}
                        </p>
                    }
                    className="[--canhoto:2.75rem]"
                >
                    <form
                        id="criar-rifa"
                        onSubmit={enviar}
                        className="@container flex flex-col gap-4 p-5"
                        noValidate
                    >
                        <Field label="Título" maxLength={120} {...campo('titulo_rifa')} />
                        <Field
                            label="Prêmio"
                            maxLength={255}
                            readOnly={travada}
                            {...campo('premiacao')}
                        />
                        <div className="grid items-start gap-4 @sm:grid-cols-2">
                            <Field
                                label="Preço por número (R$)"
                                inputMode="decimal"
                                autoComplete="off"
                                placeholder="7,50"
                                dica={preco ? `Fica ${formatarMoeda(preco)} cada.` : undefined}
                                readOnly={travada}
                                {...campo('preco_numeros')}
                            />
                            <Field
                                label={
                                    rifa
                                        ? 'Quantos números'
                                        : `Quantos números (1 a ${max_numeros})`
                                }
                                type="number"
                                inputMode="numeric"
                                min="1"
                                max={max_numeros}
                                readOnly={Boolean(rifa)}
                                dica={rifa ? 'A quantidade não muda.' : undefined}
                                {...campo('qtd_num')}
                            />
                            <Field label="Data do sorteio" type="date" {...campo('data_sorteio')} />
                            <Field label="Hora do sorteio" type="time" {...campo('hora_sorteio')} />
                        </div>
                        {demo ? (
                            <p className="text-sm text-tinta-suave">
                                {rifa
                                    ? 'Na demonstração a foto não muda.'
                                    : 'Na demonstração a rifa é criada sem foto.'}
                            </p>
                        ) : (
                            <Field
                                key={recuperado ? 'foto' : 'foto-nova'}
                                label={
                                    rifa
                                        ? 'Trocar a foto (opcional, até 2 MB)'
                                        : 'Foto do prêmio (até 2 MB)'
                                }
                                name="imagem"
                                type="file"
                                accept="image/*"
                                onChange={(e) =>
                                    form.setData('imagem', e.target.files?.[0] ?? null)
                                }
                                error={form.errors.imagem}
                                required={!rifa}
                            />
                        )}
                        {largo && <div className="mt-2">{botao}</div>}
                    </form>
                </Ticket>
                {largo && (
                    <section aria-label="Prévia" className="sticky top-28">
                        <RifaCard
                            rifa={{
                                titulo: data.titulo_rifa || 'Título da rifa',
                                preco: preco ?? 0,
                                data_sorteio: data.data_sorteio || null,
                                imagem: foto ?? rifa?.imagem ?? null,
                                total: Number(data.qtd_num) || 0,
                                livres: (Number(data.qtd_num) || 0) - (rifa?.vendidos ?? 0),
                            }}
                        />
                    </section>
                )}
            </div>
        </AppLayout>
    );
}
