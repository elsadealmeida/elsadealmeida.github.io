/**
 * Publica os dados da versão de consulta da Gestão da PES em /aplicacoes/gestao-pes/dados.json.
 *
 * Lê as cópias de segurança colocadas em dados/gestao-pes/ (ficheiros .json exportados pela
 * aplicação em «Relatórios › Cópia de segurança») e publica a mais recente (campo criadoEm).
 * Se não houver nenhuma, publica null e a aplicação mostra «Dados ainda não publicados».
 */
import type { APIRoute } from 'astro';
import { copiaMaisRecente } from '../../../utils/gestao-pes';

/**
 * Proteção de dados: retira nomes próprios a seguir a «aluno/aluna/alunos/alunas»
 * (ex.: «pelas alunas Ana e Rita» → «pelas alunas [nome omitido]»).
 * É uma rede de segurança: os registos devem, ainda assim, evitar nomes de alunos.
 */
const MAIUSCULA = "[A-ZÀ-ÖØ-Ý]";
const PALAVRA = `${MAIUSCULA}[\\p{L}'’-]*`;
const NOMES = new RegExp(`\\b([Aa]lun[oa]s?|[Ee]studantes?|[Mm][ãa]e|[Pp]ai|[Ee]ncarregad[oa]s? de educa[çc][ãa]o)(\\s+)(${PALAVRA}(?:(?:\\s*,\\s*|\\s+e\\s+|\\s+)${PALAVRA})*)`, 'gu');
let omitidos = 0;

/**
 * Campos que não são publicados, por poderem identificar alunos ou famílias:
 * - aulas: sumário, observações, estratégias, evidências e reflexões (separadores «Registo de aulas»
 *   e «Reflexões», ocultos na versão de consulta);
 * - atividades extracurriculares: observações, evidências e reflexões.
 * As mesmas chaves são retiradas do histórico de alterações.
 */
const OCULTOS_AULA = ['sumario', 'observacoes', 'estrategias', 'evidencias', 'reflexao', 'reflexaoDitado', 'reflexaoRedigida'];
const OCULTOS_EXTRA = ['observacoes', 'evidencias', 'reflexao', 'reflexaoDitado', 'reflexaoRedigida'];
const SEM_SUMARIO = 'Sumário não publicado';

function limparAula(a: any) {
  const r = { ...a };
  // Uma aula realizada sem unidade nem sumário seria assinalada como incompleta; mantém-se a marca.
  const tinhaSumario = String(r.sumario ?? '').trim() !== '';
  for (const k of OCULTOS_AULA) if (k in r) r[k] = '';
  if (tinhaSumario && !String(r.unidade ?? '').trim()) r.sumario = SEM_SUMARIO;
  if (r.supDet && typeof r.supDet === 'object') r.supDet = { ...r.supDet, link: '' };
  return r;
}
function limparExtra(e: any) {
  const r = { ...e };
  for (const k of OCULTOS_EXTRA) if (k in r) r[k] = '';
  return r;
}
function limparHistorico(h: any) {
  if (!h?.alteracoes || typeof h.alteracoes !== 'object') return h;
  const ocultos = h.tipo === 'extra' ? OCULTOS_EXTRA : OCULTOS_AULA;
  const alteracoes = Object.fromEntries(Object.entries(h.alteracoes).filter(([k]) => !ocultos.includes(k) && k !== 'supDet'));
  return { ...h, alteracoes };
}
function anonimizar(v: unknown): unknown {
  if (typeof v === 'string') return v.replace(NOMES, (_m, termo, esp) => { omitidos++; return `${termo}${esp}[nome omitido]`; });
  if (Array.isArray(v)) return v.map(anonimizar);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, anonimizar(x)]));
  return v;
}

export const GET: APIRoute = () => {
  const m = copiaMaisRecente(true);
  let dados: any = m?.dados ?? null;
  if (m) console.log(`[gestao-pes] A publicar ${m.ficheiro} (${m.criadoEm}).`);
  if (dados) {
    omitidos = 0;
    dados = {
      ...dados,
      aulas: anonimizar((dados.aulas ?? []).map(limparAula)),
      extras: anonimizar((dados.extras ?? []).map(limparExtra)),
      historico: anonimizar((dados.historico ?? []).map(limparHistorico)),
    };
    if (omitidos) console.log(`[gestao-pes] ${omitidos} referência(s) a nomes de alunos ou familiares omitida(s).`);
  }
  return new Response(JSON.stringify(dados), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
