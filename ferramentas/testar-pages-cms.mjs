#!/usr/bin/env node
/**
 * Teste de compatibilidade entre o Pages CMS (.pages.yml) e o site (src/content.config.ts).
 *
 * Simula o que o Pages CMS grava quando se edita cada coleção e cada página, e confirma
 * que o site continua a compilar. Corre três cenários numa cópia temporária do projeto:
 *  - «preenchido»: todos os campos preenchidos (números, datas, listas, imagens, ...);
 *  - «vazio-nulo»: só os campos obrigatórios preenchidos; os restantes gravados como vazio (null);
 *  - «vazio-texto»: igual, mas com os campos de texto gravados como texto vazio ("").
 *
 * Uso: node ferramentas/testar-pages-cms.mjs   (sai com código 1 se algum cenário falhar)
 * Corre também no fluxo de publicação, antes da compilação.
 */
import { readFileSync, writeFileSync, mkdtempSync, cpSync, symlinkSync, existsSync, rmSync, mkdirSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const config = YAML.parse(readFileSync(join(raiz, '.pages.yml'), 'utf8'));
const componentes = config.components || {};

function camposDe(def) {
  if (def.component) return camposDe({ ...componentes[def.component], ...def, component: undefined });
  return def.fields || [];
}

function valor(campo, cenario) {
  const def = campo.component ? { ...componentes[campo.component], ...campo } : campo;
  const vazio = cenario !== 'preenchido' && !def.required;
  const um = () => {
    if (vazio) {
      if (def.type === 'boolean') return false;
      if (def.type === 'object') return null;
      if (['string', 'text', 'rich-text'].includes(def.type)) return cenario === 'vazio-texto' ? '' : null;
      return cenario === 'vazio-texto' && ['image', 'file', 'date', 'select', 'reference'].includes(def.type) ? '' : null;
    }
    switch (def.type) {
      case 'number': return 7;
      case 'boolean': return true;
      case 'date': return '2026-12-10';
      case 'image': return '/imagens/partilha.png';
      case 'file': return '/documentos/teste.pdf';
      case 'select': { const v = def.options?.values?.[0]; return typeof v === 'object' ? v.value : v; }
      case 'reference': return 'Prática docente';
      case 'text': case 'rich-text': return 'Texto de teste.\n\nSegundo parágrafo com **negrito** e 2026.';
      case 'object': return Object.fromEntries(camposDe(def).map((f) => [f.name, valor(f, cenario)]));
      default: return def.name === 'url' || /ligacao|url|endereco/i.test(def.name) ? 'https://exemplo.pt/' : 'Texto de teste 2026';
    }
  };
  if (def.list) return vazio ? [] : [um(), um()];
  return um();
}

function conteudo(entrada, cenario, base = {}) {
  const dados = { ...base };
  let corpo = base.__corpo ?? '';
  delete dados.__corpo;
  for (const campo of entrada.fields || []) {
    const v = valor(campo, cenario);
    if (campo.name === 'body') corpo = typeof v === 'string' ? v : '';
    else dados[campo.name] = v;
  }
  return { dados, corpo };
}

function serializar(caminho, { dados, corpo }) {
  const y = YAML.stringify(dados, { lineWidth: 0 });
  return /\.ya?ml$/.test(caminho) ? y : `---\n${y}---\n${corpo}\n`;
}

function lerExistente(caminho) {
  if (!existsSync(caminho)) return {};
  const t = readFileSync(caminho, 'utf8');
  if (/\.ya?ml$/.test(caminho)) return YAML.parse(t) || {};
  const m = t.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  return m ? { ...(YAML.parse(m[1]) || {}), __corpo: m[2] } : { __corpo: t };
}

const entradas = [];
(function juntar(lista) {
  for (const e of lista || []) e.type === 'group' ? juntar(e.items) : entradas.push(e);
})(config.content);

const cenarios = ['preenchido', 'vazio-nulo', 'vazio-texto'];
const falhas = [];
for (const cenario of cenarios) {
  const tmp = mkdtempSync(join(tmpdir(), 'teste-pages-cms-'));
  cpSync(raiz, tmp, { recursive: true, filter: (s) => !/\/(node_modules|dist|\.git|\.astro)(\/|$)/.test(s.slice(raiz.length - 1)) });
  symlinkSync(join(raiz, 'node_modules'), join(tmp, 'node_modules'));
  for (const e of entradas) {
    if (e.type === 'collection') {
      const ext = e.format === 'yaml' ? 'yml' : 'md';
      const destino = join(tmp, e.path, `zz-teste-pages-cms.${ext}`);
      mkdirSync(dirname(destino), { recursive: true });
      writeFileSync(destino, serializar(destino, conteudo(e, cenario)));
    } else if (e.type === 'file') {
      const destino = join(tmp, e.path);
      mkdirSync(dirname(destino), { recursive: true });
      writeFileSync(destino, serializar(destino, conteudo(e, cenario, lerExistente(destino))));
    }
  }
  try {
    execSync('npx astro build', { cwd: tmp, stdio: 'pipe', env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' } });
    console.log(`✔ ${cenario}`);
  } catch (err) {
    const saida = String(err.stdout || '') + String(err.stderr || '');
    const linhas = saida.split('\n').filter((l) => /error|Error|Expected|does not match|→/.test(l)).slice(0, 15);
    console.log(`✘ ${cenario}\n  ${linhas.join('\n  ')}`);
    falhas.push(cenario);
  }
  rmSync(tmp, { recursive: true, force: true });
}
if (falhas.length) {
  console.error(`\nO Pages CMS pode gravar conteúdo que o site não aceita (${falhas.join(', ')}).`);
  process.exit(1);
}
console.log('\nTodos os campos do Pages CMS são aceites pelo site.');
