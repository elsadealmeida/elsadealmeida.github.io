/**
 * Regências da Prática Letiva Autónoma.
 *
 * As aulas vêm da cópia mais recente da aplicação Gestão da PES (dados/gestao-pes/):
 * só aulas realizadas, de prática autónoma e regidas (modalidade A, papel R).
 * Cada entrada da coleção «pesRegencias» agrupa aulas numa sequência e acrescenta
 * plano, materiais, evidências e reflexão. Aulas regidas ainda não agrupadas aparecem
 * à parte, para nada ficar esquecido.
 *
 * Só são usados campos de identificação (data, turma, duração, unidade, AE, supervisão):
 * sumários, observações e reflexões da aplicação nunca são publicados aqui.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { copiaMaisRecente } from './gestao-pes';
import { slugDe } from './conteudos';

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

export interface Sequencia {
  entrada: CollectionEntry<'pesRegencias'> | null;
  slug: string;
  titulo: string;
  aulas: AulaRegida[];
  turmas: string[];
  de: string;
  ate: string;
  minutos: number;
  unidades: string[];
  ae: string[];
  supervisionada: boolean;
}

const normalizar = (t: string) => t.toLowerCase().replace(/\s+/g, '').replace(/[ºª°]/g, 'º');
const chave = (data: string, turma: string) => `${data}|${normalizar(turma)}`;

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

function resumir(entrada: Sequencia['entrada'], slug: string, titulo: string, aulas: AulaRegida[]): Sequencia {
  const ae = unicos(aulas.flatMap((a) => a.ae.split(/;\s*/).map((x) => x.trim().replace(/\.$/, ''))));
  return {
    entrada,
    slug,
    titulo,
    aulas,
    turmas: unicos(aulas.map((a) => a.turma)),
    de: aulas[0]?.data ?? '',
    ate: aulas[aulas.length - 1]?.data ?? '',
    minutos: aulas.reduce((s, a) => s + a.duracao, 0),
    unidades: unicos(aulas.map((a) => a.unidade)),
    ae,
    supervisionada: aulas.some((a) => a.supervisionadaFlup),
  };
}

/** Sequências documentadas e aulas regidas ainda por agrupar. */
export async function sequenciasRegencias(avisar = false) {
  const aulas = aulasRegidas();
  const porChave = new Map<string, AulaRegida[]>();
  for (const a of aulas) {
    const k = chave(a.data, a.turma);
    porChave.set(k, [...(porChave.get(k) ?? []), a]);
  }
  const usadas = new Set<string>();
  const entradas = await getCollection('pesRegencias', (e) => e.data.publicado);
  const sequencias: Sequencia[] = [];
  for (const e of entradas) {
    const lista: AulaRegida[] = [];
    for (const ref of e.data.aulas) {
      const [data = '', turma = ''] = ref.split(/\s*[·|,;]\s*|\s+-\s+/);
      const encontradas = porChave.get(chave(data.trim(), turma.trim())) ?? [];
      if (!encontradas.length && avisar) console.warn(`[regências] «${ref}» (${e.id}) não corresponde a nenhuma aula regida realizada na aplicação.`);
      for (const a of encontradas) if (!usadas.has(a.id)) { usadas.add(a.id); lista.push(a); }
    }
    lista.sort((x, y) => (x.data + x.inicio).localeCompare(y.data + y.inicio));
    if (lista.length) sequencias.push(resumir(e, slugDe(e), e.data.titulo, lista));
  }
  sequencias.sort((a, b) => a.de.localeCompare(b.de));

  // Aulas por agrupar: por turma e unidade.
  const grupos = new Map<string, AulaRegida[]>();
  for (const a of aulas.filter((x) => !usadas.has(x.id))) {
    const k = `${a.turma}|${a.unidade}`;
    grupos.set(k, [...(grupos.get(k) ?? []), a]);
  }
  const porAgrupar = [...grupos.values()].map((l) => resumir(null, '', l[0].turma, l)).sort((a, b) => a.de.localeCompare(b.de));

  const totalMin = aulas.reduce((s, a) => s + a.duracao, 0);
  const meta = Number(copiaMaisRecente()?.dados?.config?.metas?.regencia) || null;
  return { sequencias, porAgrupar, total: { aulas: aulas.length, minutos: totalMin, meta } };
}
