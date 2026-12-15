/**
 * Regências da Prática Letiva Autónoma.
 *
 * As aulas vêm da cópia mais recente da aplicação Gestão da PES (dados/gestao-pes/):
 * só aulas realizadas, de prática autónoma e regidas (modalidade A, papel R).
 * As regências são organizadas por turma (uma página por turma, apresentada pelo ano:
 * «11.º Ano», «12.º Ano»…). Cada entrada da coleção «pesRegencias» corresponde a uma
 * turma e acrescenta, a cada aula, um título e vários materiais (ficheiros, ligações,
 * imagens), além de evidências e reflexão da turma. Aulas regidas sem entrada também
 * aparecem, para nada ficar esquecido.
 *
 * Só são usados campos de identificação (data, turma, duração, unidade, AE, supervisão):
 * sumários, observações e reflexões da aplicação nunca são publicados aqui.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { copiaMaisRecente } from './gestao-pes';
import type { Documento as DocumentoSite } from './conteudos';

export interface AulaRegida {
  id: string;
  data: string; // AAAA-MM-DD
  inicio: string;
  turma: string;
  ano: string;
  disciplina: string;
  duracao: number;
  unidade: string;
  ae: string;
  supervisionadaFlup: boolean;
}

const normalizar = (t: string) => t.toLowerCase().replace(/\s+/g, '').replace(/[ºª°]/g, 'º');

export function aulasRegidas(): AulaRegida[] {
  const copia = copiaMaisRecente();
  if (!copia) return [];
  const { config, aulas } = copia.dados;
  const turmas = new Map<string, any>((config?.turmas ?? []).map((t: any) => [t.id, t]));
  return (aulas ?? [])
    .filter((a: any) => a.estado === 'realizada' && a.modalidade === 'A' && a.papel === 'R')
    .map((a: any) => {
      const t = turmas.get(a.turmaId) ?? {};
      return {
        id: String(a.id),
        data: String(a.data),
        inicio: String(a.inicio ?? ''),
        turma: String(t.nome ?? '—'),
        ano: String(t.ano ?? ''),
        disciplina: String(a.disciplina || t.disciplina || ''),
        duracao: Number(a.duracao) || 0,
        unidade: String(a.unidade ?? '').trim(),
        ae: String(a.ae ?? '').trim(),
        supervisionadaFlup: a.supervisao === 'flup' || a.supervisao === 'ambos',
      };
    })
    .sort((x: AulaRegida, y: AulaRegida) => (x.data + x.inicio).localeCompare(y.data + y.inicio));
}

const unicos = (l: string[]) => [...new Set(l.filter(Boolean))];

/** Turma de uma entrada: o título até ao primeiro «·» (ex.: «8.º D · …» → «8.º D»). */
export const turmaDaEntrada = (e: CollectionEntry<'pesRegencias'>) => e.data.titulo.split('·')[0].trim();
/** Endereço da página de uma turma: «11.º G» → «11-g». */
export const slugTurma = (turma: string) =>
  turma.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[º°ª.]/g, '').trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'turma';

export type MaterialAula = CollectionEntry<'pesRegencias'>['data']['aulas'][number]['materiais'][number];
type Documento = MaterialAula;

/** Nome legível de um ficheiro: «/documentos/Plano_Aula_04-11.pdf» → «Plano Aula 04-11». */
const nomeDoFicheiro = (f: string) => decodeURIComponent(f.split('/').pop() ?? f).replace(/\.[a-z0-9]+$/i, '').replace(/[_]+/g, ' ').trim();
const nomeDaLigacao = (u: string) => {
  try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return u; }
};

/**
 * Documentos de uma categoria de materiais, no formato usado em ListaDocumentos.
 * Com um só ficheiro (ou ligação), o documento fica com o título da categoria;
 * com vários, cada um fica com o nome do ficheiro (ou o endereço da ligação).
 */
export function documentosDoMaterial(m: MaterialAula, sempreNomes = false): DocumentoSite[] {
  const { ficheiro, ligacao, ...resto } = m;
  const n = ficheiro.length + ligacao.length;
  if (n <= 1 && !sempreNomes) {
    const nome = resto.titulo || (ficheiro[0] ? nomeDoFicheiro(ficheiro[0]) : ligacao[0] ? nomeDaLigacao(ligacao[0]) : 'Anexo');
    return [{ ...resto, titulo: nome, ficheiro: ficheiro[0], ligacao: ligacao[0] }];
  }
  const base = { ...resto, descricao: undefined, etiquetas: [] as string[] };
  return [
    ...ficheiro.map((f) => ({ ...base, titulo: nomeDoFicheiro(f), ficheiro: f, ligacao: undefined })),
    ...ligacao.map((l) => ({ ...base, titulo: nomeDaLigacao(l), tipo: undefined, ficheiro: undefined, ligacao: l })),
  ];
}

export interface AulaTurma {
  data: string;
  inicio: string;
  duracao: number;
  unidade: string;
  supervisionadaFlup: boolean;
  /** Título escrito no Pages CMS (pode estar vazio). */
  titulo: string;
  descricao: string;
  materiais: Documento[];
  /** false quando a aula está no Pages CMS mas não na aplicação. */
  naAplicacao: boolean;
}

export interface Turma {
  entrada: CollectionEntry<'pesRegencias'> | null;
  slug: string;
  turma: string;
  /** «11.º Ano». */
  ano: string;
  anoNumero: number;
  anoLetivo: string;
  disciplina: string;
  aulas: AulaTurma[];
  minutos: number;
  de: string;
  ate: string;
  unidades: string[];
  supervisionada: boolean;
}

/** Ano letivo de uma data (setembro a agosto): «2026/2027». */
export function anoLetivoDe(data: string) {
  const [a, m] = data.split('-').map(Number);
  const inicio = m >= 9 ? a : a - 1;
  return `${inicio}/${inicio + 1}`;
}

/** Regências agrupadas por turma, ordenadas pelo ano de escolaridade. */
export async function regenciasPorTurma(avisar = false) {
  const regidas = aulasRegidas();
  const entradas = await getCollection('pesRegencias', (e) => e.data.publicado);
  const nomes = new Map<string, string>();
  for (const a of regidas) nomes.set(normalizar(a.turma), a.turma);
  for (const e of entradas) if (!nomes.has(normalizar(turmaDaEntrada(e)))) nomes.set(normalizar(turmaDaEntrada(e)), turmaDaEntrada(e));

  const turmas: Turma[] = [];
  for (const [n, nome] of nomes) {
    const daApp = regidas.filter((a) => normalizar(a.turma) === n);
    const minhas = entradas.filter((e) => normalizar(turmaDaEntrada(e)) === n);
    const entrada = minhas[0] ?? null;
    if (minhas.length > 1 && avisar) console.warn(`[regências] Há ${minhas.length} entradas para a turma ${nome}; é usada a primeira (${entrada!.id}).`);
    const doCms = new Map<string, { titulo: string; descricao: string; materiais: Documento[] }>();
    for (const a of entrada?.data.aulas ?? []) {
      if (!a.data) continue;
      const atual = doCms.get(a.data);
      doCms.set(a.data, { titulo: atual?.titulo || a.titulo || '', descricao: atual?.descricao || a.descricao || '', materiais: [...(atual?.materiais ?? []), ...a.materiais] });
    }
    const aulas: AulaTurma[] = [];
    const vistas = new Set<string>();
    for (const a of daApp) {
      const c = vistas.has(a.data) ? undefined : doCms.get(a.data);
      vistas.add(a.data);
      aulas.push({ data: a.data, inicio: a.inicio, duracao: a.duracao, unidade: a.unidade, supervisionadaFlup: a.supervisionadaFlup, titulo: c?.titulo ?? '', descricao: c?.descricao ?? '', materiais: c?.materiais ?? [], naAplicacao: true });
    }
    for (const [data, c] of doCms) {
      if (vistas.has(data)) continue;
      if (avisar) console.warn(`[regências] A aula de ${data} (${nome}) não corresponde a nenhuma aula regida realizada na aplicação.`);
      aulas.push({ data, inicio: '', duracao: 0, unidade: '', supervisionadaFlup: false, titulo: c.titulo, descricao: c.descricao, materiais: c.materiais, naAplicacao: false });
    }
    aulas.sort((x, y) => (x.data + x.inicio).localeCompare(y.data + y.inicio));
    if (!aulas.length) continue;
    const anoTxt = daApp[0]?.ano || (nome.match(/\d+/)?.[0] ?? '') + '.º';
    const anoNumero = Number(anoTxt.match(/\d+/)?.[0]) || 0;
    turmas.push({
      entrada,
      slug: slugTurma(nome),
      turma: nome,
      ano: anoNumero ? `${anoNumero}.º Ano` : nome,
      anoNumero,
      anoLetivo: anoLetivoDe(aulas[0].data),
      disciplina: daApp[0]?.disciplina ?? '',
      aulas,
      minutos: aulas.reduce((s, a) => s + a.duracao, 0),
      de: aulas[0].data,
      ate: aulas[aulas.length - 1].data,
      unidades: unicos(aulas.map((a) => a.unidade)),
      supervisionada: aulas.some((a) => a.supervisionadaFlup),
    });
  }
  turmas.sort((a, b) => a.anoNumero - b.anoNumero || a.turma.localeCompare(b.turma, 'pt'));

  const totalMin = regidas.reduce((s, a) => s + a.duracao, 0);
  const meta = Number(copiaMaisRecente()?.dados?.config?.metas?.regencia) || null;
  return { turmas, total: { aulas: regidas.length, minutos: totalMin, meta } };
}
