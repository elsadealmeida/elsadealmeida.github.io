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
 * Campos que não são publicados (anotações pessoais e horários):
 * - aulas: sumário, aprendizagens essenciais, observações, estratégias, evidências, reflexões,
 *   hora de início e de fim, origem da importação;
 * - atividades extracurriculares: descrição, observações, evidências, reflexões, hora de início e de fim;
 * - turmas: horários semanais;
 * - histórico de alterações: não é publicado (guardava as anotações antigas).
 * A unidade didática e o título continuam publicados (são o que o plano de regências mostra).
 */
const OCULTOS_AULA = ['sumario', 'ae', 'observacoes', 'estrategias', 'evidencias', 'reflexao', 'reflexaoDitado', 'reflexaoRedigida', 'inicio', 'fim', 'origemImport'];
const OCULTOS_EXTRA = ['descricao', 'observacoes', 'evidencias', 'reflexao', 'reflexaoDitado', 'reflexaoRedigida', 'inicio', 'fim', 'origemImport'];
const SEM_SUMARIO = 'Sumário não publicado';

function limparAula(a: any) {
  const r = { ...a };
  // Uma aula realizada sem unidade nem sumário seria assinalada como incompleta; mantém-se a marca.
  const tinhaSumario = String(r.sumario ?? '').trim() !== '';
  for (const k of OCULTOS_AULA) if (k in r) r[k] = '';
  if (tinhaSumario && !String(r.unidade ?? '').trim()) r.sumario = SEM_SUMARIO;
  if (r.supDet && typeof r.supDet === 'object') r.supDet = { ...r.supDet, link: '', orientador: '', supervisor: '' };
  return r;
}
function limparExtra(e: any) {
  const r = { ...e };
  for (const k of OCULTOS_EXTRA) if (k in r) r[k] = '';
  return r;
}
function limparConfig(c: any) {
  if (!c || typeof c !== 'object') return c;
  return { ...c, turmas: (c.turmas ?? []).map((t: any) => ({ ...t, horarios: [] })) };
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
      config: limparConfig(dados.config),
      aulas: anonimizar((dados.aulas ?? []).map(limparAula)),
      extras: anonimizar((dados.extras ?? []).map(limparExtra)),
      historico: [],
    };
    if (omitidos) console.log(`[gestao-pes] ${omitidos} referência(s) a nomes de alunos ou familiares omitida(s).`);
  }
  return new Response(JSON.stringify(dados), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
