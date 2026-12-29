const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export const formatarMoeda = (valor: number): string => moeda.format(valor);

/** Recebe "AAAA-MM-DD" e devolve "DD/MM/AAAA" sem passar por fuso horário. */
export function formatarData(data: string | null): string {
    if (!data) return 'A definir';
    const [ano, mes, dia] = data.split('-');
    return `${dia}/${mes}/${ano}`;
}

/** "31/12/2026 às 14:30" */
export const formatarSorteio = (data: string | null, hora: string | null): string =>
    formatarData(data) + (data && hora ? ` às ${hora}` : '');

/** O mesmo número tem a mesma cara em toda tela: tantos dígitos quantos o total da rifa pede. */
export const formatarNumero = (numero: number, total: number): string =>
    String(numero).padStart(String(total).length, '0');

/**
 * Lê o preço como o servidor lê (CriarRifaRequest): "7,50" e "1.250,00" à brasileira;
 * ponto com exatamente três dígitos depois é milhar ("1.250"), senão é decimal ("7.50").
 * Devolve null se não der para entender.
 */
export function lerPreco(texto: string): number | null {
    const limpo = texto.trim();
    if (/^((\d+|\d{1,3}(\.\d{3})+),\d{1,2}|[1-9]\d{0,2}(\.\d{3})+)$/.test(limpo)) {
        return Number(limpo.replaceAll('.', '').replace(',', '.'));
    }
    return /^\d+(\.\d+)?$/.test(limpo) ? Number(limpo) : null;
}
