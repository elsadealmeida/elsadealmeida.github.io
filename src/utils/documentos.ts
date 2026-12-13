/**
 * Informação sobre documentos: formato, tamanho e tipo de pré-visualização.
 */
import fs from 'node:fs';
import path from 'node:path';

export interface Formato {
  extensao: string;
  rotulo: string;
  /** Pode ser pré-visualizado diretamente no navegador? */
  previsualizavel: boolean;
}

const FORMATOS: Record<string, [string, boolean]> = {
  pdf: ['PDF', true],
  doc: ['Word', false],
  docx: ['Word', false],
  odt: ['Texto OpenDocument', false],
  ppt: ['PowerPoint', false],
  pptx: ['PowerPoint', false],
  odp: ['Apresentação OpenDocument', false],
  xls: ['Excel', false],
  xlsx: ['Excel', false],
  ods: ['Folha de cálculo OpenDocument', false],
  csv: ['CSV', false],
  jpg: ['Imagem JPG', true],
  jpeg: ['Imagem JPG', true],
  png: ['Imagem PNG', true],
  webp: ['Imagem WebP', true],
  mp4: ['Vídeo MP4', true],
  mp3: ['Áudio MP3', true],
  zip: ['Arquivo ZIP', false],
};

export function formato(caminho?: string): Formato | undefined {
  if (!caminho) return undefined;
  const ext = caminho.split('?')[0].split('.').pop()?.toLowerCase() ?? '';
  const f = FORMATOS[ext];
  return { extensao: ext, rotulo: f?.[0] ?? ext.toUpperCase(), previsualizavel: f?.[1] ?? false };
}

/** Tamanho legível de um ficheiro guardado em public/, ou undefined se não existir. */
export function tamanho(caminho?: string): string | undefined {
  const bytes = tamanhoBytes(caminho);
  if (bytes === undefined) return undefined;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toLocaleString('pt-PT', { maximumFractionDigits: 1 })} MB`;
}

export function tamanhoBytes(caminho?: string): number | undefined {
  if (!caminho || /^https?:/i.test(caminho)) return undefined;
  const local = path.join(process.cwd(), 'public', decodeURI(caminho));
  try {
    return fs.statSync(local).size;
  } catch {
    return undefined;
  }
}

/** Verifica se um ficheiro interno existe (usado na validação). */
export function existe(caminho?: string): boolean {
  return tamanhoBytes(caminho) !== undefined;
}
