#!/usr/bin/env node
/**
 * Verificação dos conteúdos do portefólio (corre antes de cada publicação).
 *
 *  - Confirma que todos os ficheiros referidos (/documentos/... e /imagens/...)
 *    existem em public/.
 *  - Procura informação que não deve ser publicada: ligações de edição do
 *    Google Forms, possíveis credenciais, tokens ou chaves de API.
 *  - Avisa sobre ligações de edição do Canva e documentos muito pesados.
 *
 * Erros interrompem a publicação; avisos apenas são mostrados.
 * Uso: node ferramentas/verificar-conteudos.mjs
 */
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const pastas = ['conteudos', 'dados'];
const extensoes = new Set(['.md', '.yml', '.yaml', '.json']);
const LIMITE_MB = 25;

const erros = [];
const avisos = [];

function* ficheiros(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* ficheiros(p);
    else if (extensoes.has(extname(e.name))) yield p;
  }
}

const regrasProibidas = [
  [/docs\.google\.com\/forms\/d\/(?!e\/)[^\s"')]+\/edit/i, 'ligação de EDIÇÃO do Google Forms (use o endereço público …/viewform)'],
  [/docs\.google\.com\/spreadsheets\//i, 'ligação para uma folha de cálculo (as respostas não devem ser publicadas)'],
  [/\bghp_[A-Za-z0-9]{20,}|\bgithub_pat_[A-Za-z0-9_]{20,}/, 'possível token do GitHub'],
  [/\bAIza[0-9A-Za-z_\-]{30,}/, 'possível chave de API da Google'],
  [/\bsk-[A-Za-z0-9]{20,}/, 'possível chave secreta de API'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'chave privada'],
  [/\b(password|palavra-passe|senha)\s*[:=]\s*\S+/i, 'possível palavra-passe'],
];

let referencias = 0;
for (const pasta of pastas) {
  const dir = join(raiz, pasta);
  if (!existsSync(dir)) continue;
  for (const f of ficheiros(dir)) {
    const texto = readFileSync(f, 'utf8');
    const rel = relative(raiz, f);

    for (const [re, motivo] of regrasProibidas) {
      if (re.test(texto)) erros.push(`${rel}: ${motivo}.`);
    }
    if (/canva\.com\/design\/[^\s"')]+\/edit/i.test(texto)) {
      avisos.push(`${rel}: ligação de edição do Canva; prefira a ligação de visualização (…/view).`);
    }

    for (const m of texto.matchAll(/["'(\s:](\/(?:documentos|imagens)\/[^\s"')\]]+)/g)) {
      referencias++;
      const caminho = decodeURIComponent(m[1].split('#')[0].split('?')[0]);
      const alvo = join(raiz, 'public', caminho);
      if (!existsSync(alvo)) {
        erros.push(`${rel}: ficheiro referido não existe em public${caminho}`);
      } else {
        const mb = statSync(alvo).size / 1024 / 1024;
        if (mb > LIMITE_MB) avisos.push(`${rel}: ${caminho} tem ${mb.toFixed(1)} MB; ficheiro pesado (considere comprimir; o GitHub recusa ficheiros acima de 100 MB).`);
      }
    }
  }
}

console.log(`Verificação de conteúdos: ${referencias} referências a ficheiros analisadas.`);
for (const a of avisos) console.warn(`  aviso: ${a}`);
for (const e of erros) console.error(`  ERRO: ${e}`);
if (erros.length) {
  console.error(`\n${erros.length} erro(s). Corrija antes de publicar.`);
  process.exit(1);
}
console.log(avisos.length ? `Concluída com ${avisos.length} aviso(s).` : 'Tudo em ordem.');
