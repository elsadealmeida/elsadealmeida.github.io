/**
 * Cópias de segurança da aplicação «Gestão da PES» colocadas em dados/gestao-pes/.
 * A mais recente (campo criadoEm) alimenta a versão de consulta em /aplicacoes/gestao-pes/.
 */
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

export const PASTA_GESTAO_PES = join(process.cwd(), 'dados', 'gestao-pes');

export interface CopiaPES {
  ficheiro: string;
  criadoEm: string;
  dados: any;
}

export function copiaMaisRecente(avisar = false): CopiaPES | null {
  if (!existsSync(PASTA_GESTAO_PES)) return null;
  let melhor: CopiaPES | null = null;
  for (const f of readdirSync(PASTA_GESTAO_PES).filter((n) => n.toLowerCase().endsWith('.json'))) {
    try {
      const o = JSON.parse(readFileSync(join(PASTA_GESTAO_PES, f), 'utf8'));
      if (o?.formato !== 'pes-flup-backup' || !o.config) {
        if (avisar) console.warn(`[gestao-pes] ${f} ignorado: não é uma cópia de segurança da Gestão da PES.`);
        continue;
      }
      const criadoEm = String(o.criadoEm ?? '');
      if (!melhor || criadoEm > melhor.criadoEm) melhor = { ficheiro: f, criadoEm, dados: o };
    } catch {
      if (avisar) console.warn(`[gestao-pes] ${f} ignorado: JSON inválido.`);
    }
  }
  return melhor;
}
