/**
 * Acesso centralizado aos conteúdos.
 * Todas as páginas obtêm os conteúdos através destas funções, que excluem
 * automaticamente o que não está publicado (publicado: false).
 */
import { turmaDaEntrada, slugAno, anoLetivoDe, numeroDoAno, documentosDoMaterial } from './regencias-pes';
import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { textoSimples } from './markdown';

export type UC = CollectionEntry<'unidades'>;
export type Publicacao = CollectionEntry<'diario'>;
export type Recurso = CollectionEntry<'recursos'>;
export type Documento = UC['data']['trabalhos'][number];

/* ---------- Dados gerais ---------- */

export async function configuracao() {
  const e = await getEntry('configuracao', 'configuracao-site');
  if (!e) throw new Error('Falta o ficheiro dados/configuracao-site.yml');
  return e.data;
}

type Contactos = CollectionEntry<'contactos'>['data'];

export async function contactos(): Promise<Contactos> {
  const e = await getEntry('contactos', 'contactos');
  return e?.data ?? ({ mostrarEmail: false } as Contactos);
}

export async function configuracaoFeedback() {
  const e = await getEntry('feedback', 'feedback');
  return e?.data;
}

export async function apresentacao(id: string) {
  return getEntry('apresentacoes', id);
}

/* ---------- Unidades curriculares ---------- */

export const SEMESTRES = [
  { id: '1-semestre', numero: 1, nome: '1.º Semestre' },
  { id: '2-semestre', numero: 2, nome: '2.º Semestre' },
] as const;

export function semestreDe(uc: UC) {
  const id = uc.id.split('/')[0];
  return SEMESTRES.find((s) => s.id === id) ?? SEMESTRES[0];
}

export function slugDe(entry: { id: string }) {
  return entry.id.split('/').pop() as string;
}

export function urlUC(uc: UC) {
  return `/mestrado/1-ano/${semestreDe(uc).id}/${slugDe(uc)}/`;
}

export async function unidades(semestre?: string) {
  const todas = await getCollection('unidades', (e) => e.data.publicado);
  return todas
    .filter((u) => !semestre || semestreDe(u).id === semestre)
    .sort((a, b) => semestreDe(a).numero - semestreDe(b).numero || a.data.ordem - b.data.ordem);
}

/* ---------- Diário de Bordo ---------- */

export async function publicacoes() {
  const todas = await getCollection('diario', (e) => e.data.publicado);
  return todas.sort((a, b) => b.data.data.getTime() - a.data.data.getTime());
}

export const urlPublicacao = (p: Publicacao) => `/diario-de-bordo/${slugDe(p)}/`;

export async function categoriasDiario() {
  const c = await getCollection('categorias');
  return c.sort((a, b) => a.data.ordem - b.data.ordem).map((e) => ({ id: e.id, ...e.data }));
}

/** Publicações relacionadas: mesma categoria e etiquetas em comum. */
export function relacionadas(atual: Publicacao, todas: Publicacao[], n = 3) {
  return todas
    .filter((p) => p.id !== atual.id)
    .map((p) => {
      let pontos = 0;
      if (p.data.categoria && p.data.categoria === atual.data.categoria) pontos += 2;
      pontos += p.data.etiquetas.filter((t) => atual.data.etiquetas.includes(t)).length;
      return { p, pontos };
    })
    .filter((x) => x.pontos > 0)
    .sort((a, b) => b.pontos - a.pontos || b.p.data.data.getTime() - a.p.data.data.getTime())
    .slice(0, n)
    .map((x) => x.p);
}

/** Texto completo de uma publicação (corpo + secções do modelo reflexivo). */
export function textoPublicacao(p: Publicacao) {
  const d = p.data;
  return [p.body, d.observar, d.interpretar, d.problematizar, d.reformular].filter(Boolean).join('\n\n');
}

/* ---------- Recursos digitais ---------- */

export const CATEGORIAS_RECURSOS = [
  {
    id: 'recurso-educativo',
    nome: 'Recursos educativos',
    descricao: 'Materiais e projetos destinados ao ensino e aprendizagem da História.',
  },
  {
    id: 'ferramenta-gestao',
    nome: 'Ferramentas de gestão docente',
    descricao: 'Aplicações destinadas à organização da atividade profissional.',
  },
] as const;

export async function recursos() {
  const todos = await getCollection('recursos', (e) => e.data.publicado);
  return todos.sort((a, b) => a.data.ordem - b.data.ordem);
}

export const urlRecurso = (r: Recurso) => `/recursos-digitais/${slugDe(r)}/`;

/* ---------- PES ---------- */

export async function regencias() {
  return getCollection('pesRegencias', (e) => e.data.publicado);
}

export async function atividades() {
  const a = await getCollection('pesAtividades', (e) => e.data.publicado);
  return a.sort((x, y) => y.data.data.getTime() - x.data.data.getTime());
}

export const urlAtividade = (a: CollectionEntry<'pesAtividades'>) =>
  `/mestrado/2-ano/pes/atividades/${slugDe(a)}/`;

export async function trabalhosSeminario() {
  const t = await getCollection('seminario', (e) => e.data.publicado);
  return t.sort((a, b) => (b.data.data?.getTime() ?? 0) - (a.data.data?.getTime() ?? 0));
}

/* ---------- Biblioteca documental ---------- */

export interface EntradaBiblioteca {
  documento: Documento;
  area: string;
  origem: string;
  origemUrl: string;
}

/**
 * Reúne todos os documentos referidos nos conteúdos publicados.
 * Um mesmo ficheiro usado em várias páginas aparece uma só vez,
 * com a lista de todas as páginas onde é utilizado.
 */
export async function biblioteca() {
  const entradas: EntradaBiblioteca[] = [];
  const add = (docs: Documento[], area: string, origem: string, origemUrl: string) =>
    docs.forEach((documento) => entradas.push({ documento, area, origem, origemUrl }));

  for (const u of await unidades()) {
    add(u.data.trabalhos, `Mestrado · 1.º Ano · ${semestreDe(u).nome}`, u.data.nome, urlUC(u));
  }
  const semUC = (await getCollection('seminarioUC', (e) => e.data.publicado))[0];
  if (semUC) add(semUC.data.trabalhos, 'Mestrado · 2.º Ano · Seminário', semUC.data.nome, '/mestrado/2-ano/seminario/');
  for (const t of await trabalhosSeminario()) {
    add(t.data.documentos, 'Mestrado · 2.º Ano · Seminário', t.data.titulo, '/mestrado/2-ano/seminario/');
  }
  const plano = (await getCollection('pesPlano'))[0];
  if (plano) {
    const docs = [...plano.data.planos, ...plano.data.evidencias];
    if (plano.data.documento) docs.unshift(plano.data.documento);
    add(docs, 'Mestrado · 2.º Ano · PES', 'Plano de Formação', '/mestrado/2-ano/pes/plano-de-formacao/');
  }
  const pratica = (await getCollection('pesPratica'))[0];
  if (pratica) add(pratica.data.documentos, 'Mestrado · 2.º Ano · PES', pratica.data.titulo, '/mestrado/2-ano/pes/pratica-letiva-autonoma/');
  for (const r of await regencias()) {
    const turma = turmaDaEntrada(r);
    const primeira = r.data.aulas.map((a) => a.data).filter(Boolean).sort()[0];
    add([...r.data.plano, ...r.data.materiais, ...r.data.aulas.flatMap((a) => a.materiais.flatMap((m) => documentosDoMaterial(m)))], 'Mestrado · 2.º Ano · PES', `Regências ${turma}`, `/mestrado/2-ano/pes/pratica-letiva-autonoma/${primeira && numeroDoAno(turma) ? `${slugAno(anoLetivoDe(primeira), numeroDoAno(turma))}/` : ''}`);
  }
  for (const a of await atividades()) {
    add(a.data.evidencias, 'Mestrado · 2.º Ano · PES', a.data.titulo, urlAtividade(a));
  }
  for (const p of await publicacoes()) {
    add(p.data.documentos, 'Diário de Bordo', p.data.titulo, urlPublicacao(p));
  }
  for (const r of await recursos()) {
    add(r.data.documentacao, 'Recursos Digitais', r.data.nome, urlRecurso(r));
  }

  // Agrupar pelo ficheiro (ou ligação) para evitar duplicações.
  const mapa = new Map<string, { documento: Documento; area: string; usos: { origem: string; origemUrl: string }[] }>();
  for (const e of entradas) {
    const chave = e.documento.ficheiro || e.documento.ligacao || e.documento.titulo;
    const existente = mapa.get(chave);
    if (existente) {
      if (!existente.usos.some((u) => u.origemUrl === e.origemUrl)) existente.usos.push({ origem: e.origem, origemUrl: e.origemUrl });
    } else {
      mapa.set(chave, { documento: e.documento, area: e.area, usos: [{ origem: e.origem, origemUrl: e.origemUrl }] });
    }
  }
  return [...mapa.values()];
}

export { textoSimples };
