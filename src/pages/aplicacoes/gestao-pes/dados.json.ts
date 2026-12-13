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
const NOMES = new RegExp(`\\b([Aa]lun[oa]s?|[Ee]studantes?)(\\s+)(${PALAVRA}(?:(?:\\s*,\\s*|\\s+e\\s+|\\s+)${PALAVRA})*)`, 'gu');
let omitidos = 0;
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
    dados = { ...dados, aulas: anonimizar(dados.aulas), extras: anonimizar(dados.extras), historico: anonimizar(dados.historico) };
    if (omitidos) console.log(`[gestao-pes] ${omitidos} referência(s) a nomes de alunos omitida(s).`);
  }
  return new Response(JSON.stringify(dados), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
