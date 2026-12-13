/**
 * Adaptador dos dados públicos da PES (dados/pes.json).
 *
 * A aplicação «Gestão da PES» continua a ser a fonte principal dos registos.
 * Este ficheiro apenas lê uma exportação agregada e prepara-a para a
 * dashboard. Quando o formato de exportação da aplicação for conhecido,
 * basta adaptar a função `converterExportacao()` — as páginas não mudam.
 *
 * Formato esperado (ver modelos/pes-exemplo.json):
 * {
 *   "publicar": true,
 *   "fonte": "Aplicação Gestão da PES",
 *   "atualizadoEm": "2026-12-01",
 *   "indicadores": [{ "rotulo": "Prática autónoma", "valor": 750, "formato": "minutos" }],
 *   "progresso":   [{ "rotulo": "Regências", "valor": 6, "meta": 12, "unidade": "aulas" }],
 *   "distribuicao": { "titulo": "Horas por mês", "unidade": "h", "series": [{ "rotulo": "out.", "valor": 12 }] },
 *   "notas": "Texto opcional"
 * }
 */
import bruto from '../../dados/pes.json';

export type Formato = 'numero' | 'minutos' | 'percentagem';

export interface Indicador {
  rotulo: string;
  valor: number;
  unidade?: string;
  formato?: Formato;
  descricao?: string;
}

export interface Progresso extends Indicador {
  meta: number;
}

export interface DadosPES {
  publicar: boolean;
  fonte: string;
  atualizadoEm?: Date;
  indicadores: Indicador[];
  progresso: Progresso[];
  distribuicao?: { titulo: string; unidade?: string; series: { rotulo: string; valor: number }[] };
  notas?: string;
  problemas: string[];
}

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : typeof v === 'string' && v.trim() !== '' && !Number.isNaN(Number(v)) ? Number(v) : undefined);

/** Ponto de adaptação para o formato de exportação da aplicação Gestão da PES. */
export function converterExportacao(dados: any): DadosPES {
  const problemas: string[] = [];
  const indicadores: Indicador[] = [];
  for (const [i, x] of (Array.isArray(dados?.indicadores) ? dados.indicadores : []).entries()) {
    const valor = num(x?.valor);
    if (!x?.rotulo || valor === undefined) {
      problemas.push(`Indicador n.º ${i + 1} ignorado: falta «rotulo» ou «valor» numérico.`);
      continue;
    }
    indicadores.push({ rotulo: String(x.rotulo), valor, unidade: x.unidade, formato: x.formato, descricao: x.descricao });
  }
  const progresso: Progresso[] = [];
  for (const [i, x] of (Array.isArray(dados?.progresso) ? dados.progresso : []).entries()) {
    const valor = num(x?.valor);
    const meta = num(x?.meta);
    if (!x?.rotulo || valor === undefined || !meta) {
      problemas.push(`Meta n.º ${i + 1} ignorada: falta «rotulo», «valor» ou «meta».`);
      continue;
    }
    progresso.push({ rotulo: String(x.rotulo), valor, meta, unidade: x.unidade, formato: x.formato, descricao: x.descricao });
  }
  const series = (Array.isArray(dados?.distribuicao?.series) ? dados.distribuicao.series : [])
    .map((s: any) => ({ rotulo: String(s?.rotulo ?? ''), valor: num(s?.valor) }))
    .filter((s: any) => s.rotulo && s.valor !== undefined) as { rotulo: string; valor: number }[];
  const data = dados?.atualizadoEm ? new Date(dados.atualizadoEm) : undefined;

  return {
    publicar: dados?.publicar === true,
    fonte: dados?.fonte || 'Aplicação Gestão da PES',
    atualizadoEm: data && !Number.isNaN(data.getTime()) ? data : undefined,
    indicadores,
    progresso,
    distribuicao: series.length ? { titulo: dados.distribuicao.titulo || 'Distribuição temporal', unidade: dados.distribuicao.unidade, series } : undefined,
    notas: dados?.notas || undefined,
    problemas,
  };
}

let avisado = false;
export function dadosPES(): DadosPES {
  const d = converterExportacao(bruto);
  if (!avisado && d.problemas.length) {
    avisado = true;
    for (const p of d.problemas) console.warn(`[dados/pes.json] ${p}`);
  }
  return d;
}

/** Há dados suficientes e autorizados para mostrar a dashboard? */
export function temDados(d: DadosPES) {
  return d.publicar && (d.indicadores.length > 0 || d.progresso.length > 0 || !!d.distribuicao);
}

export function formatarValor(valor: number, formato?: Formato, unidade?: string) {
  if (formato === 'minutos') {
    const h = Math.floor(valor / 60);
    const m = Math.round(valor % 60);
    return m ? `${h} h ${m} min` : `${h} h`;
  }
  if (formato === 'percentagem') return `${valor.toLocaleString('pt-PT')} %`;
  return `${valor.toLocaleString('pt-PT')}${unidade ? ' ' + unidade : ''}`;
}
