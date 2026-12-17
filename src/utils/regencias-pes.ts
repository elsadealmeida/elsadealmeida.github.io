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

/* ------------------------------------------------------------------ Por ano */

/** Número do ano de escolaridade de uma turma ou de «7.º Ano»: «11.º G» → 11. */
export const numeroDoAno = (t: string) => Number(t.match(/\d+/)?.[0]) || 0;
/** Uma entrada cujo título é só o ano («7.º Ano») não tem turma própria. */
const ehSoAno = (t: string) => /^\s*\d+\s*\.?\s*[º°ª]?\s*ano\s*$/i.test(t);
/** Endereço da página de um ano: «2026/2027», 8 → «2026-2027/8-ano». */
export const slugAno = (anoLetivo: string, ano: number) => `${anoLetivo.replace('/', '-')}/${ano}-ano`;

export interface AulaAno extends AulaTurma {
  /** Etiquetas da aula (normalmente as turmas). Escritas à mão no Pages CMS, aparecem tal como estão. */
  turmas: string[];
  /** false quando está marcada como «Não realizada» no Pages CMS. */
  realizada: boolean;
}

/** «Não realizada» (com ou sem acento, maiúsculas ou não) → false; tudo o resto → true. */
export function estaRealizada(estado?: string | null) {
  return !/^n[aã]o(\s|-|$)/.test((estado ?? '').trim().toLowerCase());
}

export interface AnoRegencias {
  slug: string;
  anoLetivo: string;
  anoNumero: number;
  /** «8.º Ano». */
  ano: string;
  turmas: string[];
  disciplinas: string[];
  aulas: AulaAno[];
  minutos: number;
  de: string;
  ate: string;
  unidades: string[];
  supervisionada: boolean;
  /** Entradas do Pages CMS deste ano (para evidências e reflexão). */
  entradas: CollectionEntry<'pesRegencias'>[];
}

const chave = (data: string, turma: string) => `${data}|${normalizar(turma)}`;
// Turmas pelo ano (7.º, 8.º…) e letra; etiquetas sem ano (ex.: «Desdobramento») no fim.
const ordenarTurmas = (l: string[]) => [...new Set(l.map((t) => t.trim()).filter(Boolean))].sort((a, b) => (numeroDoAno(a) || 99) - (numeroDoAno(b) || 99) || a.localeCompare(b, 'pt'));

/**
 * Regências agrupadas por ano letivo e, dentro dele, por ano de escolaridade.
 * Cada aula do Pages CMS pode indicar várias turmas (etiquetas); a turma da entrada
 * conta sempre. As aulas regidas da aplicação são associadas pela data e pela turma;
 * as que não estão no Pages CMS aparecem com a sua turma.
 */
export async function regenciasPorAno(avisar = false) {
  const regidas = aulasRegidas();
  const entradas = await getCollection('pesRegencias', (e) => e.data.publicado);

  type Interna = AulaAno & { anoNumero: number; chaves: Set<string>; proprias: boolean };
  const aulas: Interna[] = [];
  const entradasPorAula = new Map<Interna, CollectionEntry<'pesRegencias'>>();
  for (const e of entradas) {
    const base = turmaDaEntrada(e);
    const anoEntrada = numeroDoAno(base);
    for (const a of e.data.aulas) {
      if (!a.data) continue;
      // Etiquetas escritas à mão: aparecem exatamente como escritas (sem acrescentar as da aplicação).
      const escritas = unicos((a.turmas ?? []).map((t) => t.trim()));
      const daEntrada = ehSoAno(base) ? [] : [base];
      const turmas = escritas.length ? ordenarTurmas(escritas) : daEntrada;
      const x: Interna = {
        data: a.data, inicio: '', duracao: 0, unidade: '', supervisionadaFlup: false,
        titulo: a.titulo || '', descricao: a.descricao || '', materiais: a.materiais, naAplicacao: false,
        turmas, realizada: estaRealizada(a.estado), proprias: escritas.length > 0,
        anoNumero: anoEntrada || numeroDoAno(escritas.find((t) => numeroDoAno(t)) ?? ''),
        chaves: new Set([...daEntrada, ...escritas].map((t) => chave(a.data!, t))),
      };
      aulas.push(x);
      entradasPorAula.set(x, e);
    }
  }
  for (const r of regidas) {
    const k = chave(r.data, r.turma);
    const anoR = numeroDoAno(r.ano || r.turma);
    // 1.º a aula do CMS com esta turma nesta data; 2.º uma aula «só do ano» nesta data, sem turmas.
    const alvo = aulas.find((a) => a.chaves.has(k)) ?? aulas.find((a) => a.data === r.data && a.anoNumero === anoR && a.turmas.length === 0);
    if (alvo) {
      if (!alvo.naAplicacao) Object.assign(alvo, { inicio: r.inicio, duracao: r.duracao, unidade: r.unidade, naAplicacao: true });
      else alvo.duracao = Math.max(alvo.duracao, r.duracao);
      alvo.supervisionadaFlup ||= r.supervisionadaFlup;
      if (!alvo.proprias && !alvo.turmas.some((t) => normalizar(t) === normalizar(r.turma))) alvo.turmas = ordenarTurmas([...alvo.turmas, r.turma]);
      alvo.chaves.add(k);
    } else {
      aulas.push({ data: r.data, inicio: r.inicio, duracao: r.duracao, unidade: r.unidade, supervisionadaFlup: r.supervisionadaFlup, titulo: '', descricao: '', materiais: [], naAplicacao: true, turmas: [r.turma], realizada: true, proprias: false, anoNumero: anoR, chaves: new Set([k]) });
    }
  }
  if (avisar) for (const a of aulas) if (!a.naAplicacao && a.realizada) console.warn(`[regências] A aula de ${a.data} (${a.turmas.join(', ') || 'sem turma'}) não corresponde a nenhuma aula regida realizada na aplicação.`);

  const grupos = new Map<string, AnoRegencias>();
  for (const a of aulas.sort((x, y) => (x.data + x.inicio).localeCompare(y.data + y.inicio))) {
    const anoLetivo = anoLetivoDe(a.data);
    const k = `${anoLetivo}|${a.anoNumero}`;
    let g = grupos.get(k);
    if (!g) {
      g = { slug: slugAno(anoLetivo, a.anoNumero), anoLetivo, anoNumero: a.anoNumero, ano: a.anoNumero ? `${a.anoNumero}.º Ano` : 'Outras', turmas: [], disciplinas: [], aulas: [], minutos: 0, de: a.data, ate: a.data, unidades: [], supervisionada: false, entradas: [] };
      grupos.set(k, g);
    }
    const { anoNumero: _n, chaves: _c, proprias: _p, ...publica } = a;
    g.aulas.push(publica);
    g.ate = a.data;
    g.supervisionada ||= a.supervisionadaFlup;
    const e = entradasPorAula.get(a);
    if (e && !g.entradas.includes(e)) g.entradas.push(e);
  }
  for (const g of grupos.values()) {
    const daApp = regidas.filter((r) => anoLetivoDe(r.data) === g.anoLetivo && numeroDoAno(r.ano || r.turma) === g.anoNumero);
    g.turmas = ordenarTurmas(unicos(g.aulas.flatMap((a) => a.turmas)));
    g.disciplinas = unicos(daApp.map((r) => r.disciplina));
    g.minutos = g.aulas.filter((a) => a.realizada).reduce((s, a) => s + a.duracao, 0);
    g.unidades = unicos(g.aulas.map((a) => a.unidade));
  }
  const anos = [...grupos.values()].sort((a, b) => b.anoLetivo.localeCompare(a.anoLetivo) || a.anoNumero - b.anoNumero);

  const totalMin = regidas.reduce((s, a) => s + a.duracao, 0);
  const meta = Number(copiaMaisRecente()?.dados?.config?.metas?.regencia) || null;
  return { anos, total: { aulas: regidas.length, minutos: totalMin, meta } };
}
