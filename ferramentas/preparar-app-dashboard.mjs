#!/usr/bin/env node
/**
 * Gera a demonstração da aplicação «Dashboard do Professor».
 *
 * Entrada:  aplicacoes/dashboard-professor/original.html  (cópia da aplicação, tal como existe no Claude)
 * Saída:    public/aplicacoes/dashboard-professor/index.html  (gerado; não editar à mão)
 *
 * Alterações aplicadas:
 *  - bibliotecas e tipos de letra servidos pelo próprio site (sem CDN nem Google Fonts);
 *  - carrega demonstracao.js, que substitui o armazenamento do Claude por dados FICTÍCIOS
 *    (./dados.json), mantidos só em memória: nada do que o visitante faça é guardado.
 *
 * Para atualizar a aplicação: substitua original.html pela nova versão e volte a compilar.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const origem = raiz + 'aplicacoes/dashboard-professor/original.html';
const destino = raiz + 'public/aplicacoes/dashboard-professor/index.html';

if (!existsSync(origem)) {
  console.warn('[dashboard-professor] original.html não existe; demonstração não gerada.');
  process.exit(0);
}
let html = readFileSync(origem, 'utf8');

function substituir(descricao, procura, novo) {
  const ok = typeof procura === 'string' ? html.includes(procura) : procura.test(html);
  if (!ok) { console.error(`[dashboard-professor] ERRO: não foi possível aplicar «${descricao}».`); process.exit(1); }
  html = typeof procura === 'string' ? html.split(procura).join(novo) : html.replace(procura, novo);
}

substituir('tipos de letra locais',
  /<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">\s*(<link rel="preconnect"[^>]*>\s*)?<link [^>]*href="https:\/\/fonts\.googleapis\.com\/css2[^"]*"[^>]*>/,
  '<link rel="stylesheet" href="./vendor/fontes.css">');
substituir('camada de demonstração + React local',
  '<script src="https://cdnjs.cloudflare.com/ajax/libs/react/18.3.1/umd/react.production.min.js">',
  '<script src="./demonstracao.js"></script><script src="./vendor/react.production.min.js">');
substituir('React DOM local', 'https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.3.1/umd/react-dom.production.min.js', './vendor/react-dom.production.min.js');
substituir('JSZip local', 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js', './vendor/jszip.min.js');
substituir('leitor de PDF local', '"https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/"', '"./vendor/pdfjs/"');
substituir('título', '<title>Dashboard do Professor</title>', '<title>Dashboard do Professor (demonstração com dados fictícios)</title>');

const externos = html.match(/(?:src|href)=["']https?:\/\/[^"']+/g) || [];
if (externos.length) { console.error('[dashboard-professor] ERRO: recursos externos por substituir:', externos); process.exit(1); }

writeFileSync(destino, html);
console.log('[dashboard-professor] demonstração gerada.');
