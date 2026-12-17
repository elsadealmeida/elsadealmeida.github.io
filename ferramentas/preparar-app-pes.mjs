#!/usr/bin/env node
/**
 * Gera a versão de consulta (só leitura) da aplicação «Gestão da PES».
 *
 * Entrada:  aplicacoes/gestao-pes/original.html  (cópia da aplicação, tal como existe no Claude)
 * Saída:    public/aplicacoes/gestao-pes/index.html  (gerado; não editar à mão)
 *
 * Alterações aplicadas:
 *  - bibliotecas e tipos de letra servidos pelo próprio site (sem CDN nem Google Fonts);
 *  - carrega consulta.js, que lê os dados de ./dados.json em vez da base de dados do Claude;
 *  - formulários abrem só para consulta (campos desativados, sem botões de gravar);
 *  - qualquer gravação é recusada com uma mensagem;
 *  - os separadores «Registo de aulas», «Reflexões» e «Turmas e horários» são ocultados (os endereços abrem o Dashboard);
 *  - as janelas de cada aula e de cada atividade não abrem (são as anotações pessoais) e a coluna «Horário» sai das tabelas.
 *
 * Para atualizar a aplicação: substitua original.html pela nova versão e volte a compilar.
 * Se alguma alteração deixar de encaixar numa versão futura, é mostrado um aviso; os dados
 * continuam protegidos, porque um site estático não guarda nada do que o visitante faça.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const origem = raiz + 'aplicacoes/gestao-pes/original.html';
const destinoDir = raiz + 'public/aplicacoes/gestao-pes/';
const destino = destinoDir + 'index.html';

if (!existsSync(origem)) {
  console.warn('[gestao-pes] aplicacoes/gestao-pes/original.html não existe; versão de consulta não gerada.');
  process.exit(0);
}

let html = readFileSync(origem, 'utf8');
const avisos = [];
const MSG = 'Versão de consulta: os dados não podem ser alterados aqui.';

function substituir(descricao, procura, novo, { obrigatorio = false } = {}) {
  const encontrado = typeof procura === 'string' ? html.includes(procura) : procura.test(html);
  if (!encontrado) {
    if (obrigatorio) {
      console.error(`[gestao-pes] ERRO: não foi possível aplicar «${descricao}».`);
      process.exit(1);
    }
    avisos.push(descricao);
    return;
  }
  html = typeof procura === 'string' ? html.split(procura).join(novo) : html.replace(procura, novo);
}

// 1. Recursos externos → locais
substituir('tipos de letra locais',
  /<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">\s*<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com\/css2[^"]*">/,
  '<link rel="stylesheet" href="./vendor/fontes.css">');
substituir('React local', 'https://cdnjs.cloudflare.com/ajax/libs/react/18.3.1/umd/react.production.min.js', './vendor/react.production.min.js');
substituir('React DOM local', 'https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.3.1/umd/react-dom.production.min.js', './vendor/react-dom.production.min.js');
substituir('htm local', 'https://cdn.jsdelivr.net/npm/htm@3.1.1/dist/htm.umd.js', './vendor/htm.umd.js');
substituir('ExcelJS local', 'https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js', './vendor/exceljs.min.js');

// 2. Camada de dados só de leitura (obrigatório: tem de vir antes dos scripts da aplicação)
substituir('camada de dados de consulta',
  /<script src="[^"]*react\.production\.min\.js"><\/script>/,
  (m) => `<script src="./consulta.js"></script>\n<meta name="robots" content="noindex">\n${m}`,
  { obrigatorio: true });

// 3. Título
substituir('título', '<title>Gestão da PES</title>', '<title>Gestão da PES · consulta · Elsa Almeida</title>');

// 4. Gravações recusadas no próprio Store
for (const assinatura of ['async guardar(col, registos, opts) {', 'async eliminar(col, registos) {', 'async restaurar(backup) {']) {
  substituir(`bloquear ${assinatura}`, assinatura, `${assinatura}\n      if (!podeEscrever) { toast(${JSON.stringify(MSG)}, true); return; }`);
}

// 5. As janelas de aulas e atividades (onde estão as anotações pessoais) não abrem na versão de consulta
substituir('aulas sem janela de detalhe',
  "abrirAula: a => { if (!S.podeEscrever) return toast('Tem acesso só de leitura.', true);",
  "abrirAula: a => { if (!S.podeEscrever) return;", { obrigatorio: true });
substituir('atividades sem janela de detalhe',
  "abrirExtra: e => { if (!S.podeEscrever) return toast('Tem acesso só de leitura.', true);",
  "abrirExtra: e => { if (!S.podeEscrever) return;", { obrigatorio: true });
substituir('configuração recusada',
  "guardarConfig: (c, r) => S.podeEscrever ? S.guardarConfig(c, r) : toast('Tem acesso só de leitura.', true)",
  `guardarConfig: (c, r) => S.podeEscrever ? S.guardarConfig(c, r) : toast(${JSON.stringify(MSG)}, true)`);

// 6. Janelas (formulários) em modo de consulta: campos desativados e só o botão Fechar
substituir('formulários só de consulta',
  '<div className="modal-body">${children}</div>\n      ${footer ? html`<footer>${footer}</footer>` : null}',
  '<div className="modal-body">${Store.podeEscrever ? children : html`<fieldset disabled className="so-consulta">${children}</fieldset>`}</div>\n      ${Store.podeEscrever ? (footer ? html`<footer>${footer}</footer>` : null) : html`<footer><div className="row end"><button className="btn" onClick=${onClose}>Fechar</button></div></footer>`}');

// 6b. Títulos das janelas e botões de criar registos escondidos
substituir('título da aula', "const titulo = existente ? 'Editar aula'", "const titulo = existente ? (Store.podeEscrever ? 'Editar aula' : 'Aula')");
substituir('título da atividade', "title=${existente ? 'Editar atividade extracurricular'", "title=${existente ? (Store.podeEscrever ? 'Editar atividade extracurricular' : 'Atividade extracurricular')");
substituir('esconder botões de novos registos',
  /<button ([^>]*?)onClick=\$\{\(\) => (abrirAula|abrirExtra)\((\{|Object\.assign\()/g,
  (_m, attrs, fn, arg) => `<button hidden=\${!Store.podeEscrever} ${attrs}onClick=\${() => ${fn}(${arg}`);

// 6c. Restantes controlos de edição: botões escondidos, indicadores desativados, formulários inertes
const EDICAO = [
  'add\\}', 'aplicarLote\\}', 'duplicarReg\\}', 'guardar\\}', 'gerar\\}', 'aplicar\\}',
  '\\(\\) => (?:alternar\\(s\\)|distintos\\(|guardar\\(|remover\\(|retirar\\(|salvar\\(|setApagar\\((?!null)|setConfirma\\(true\\)|setLimpar\\(true\\)|setM\\(|setOp\\(|setT\\(|abrir\\([ir]\\)|onChange\\(\\{ reflexao|ir\\(\'turmas:(?:gerar|nova)\'\\))',
  '\\(\\) => \\{ (?:if \\(!novaCat|if \\(cats\\.some|if \\(!E\\.isValidISO\\(cal\\.inicio\\)|const last = t\\.horarios)',
  // ligações para o separador «Registo de aulas», que está oculto
  '\\(\\) => ir\\(\'aulas(?::duplicados)?\'\\)',
].join('|');
substituir('esconder botões de edição',
  new RegExp(`<button ((?:(?!hidden=)[^>])*?)onClick=\\$\\{(?=${EDICAO})`, 'g'),
  (_m, attrs) => `<button hidden=\${!Store.podeEscrever} ${attrs}onClick=\${`);
substituir('indicadores só de leitura',
  /<button ([^>]*?)onClick=\$\{\(\) => (alternarRef\(s\)|alternarCand\(a\))/g,
  (_m, attrs, fn) => `<button disabled=\${!Store.podeEscrever} ${attrs}onClick=\${() => ${fn}`);
substituir('elegibilidade só de leitura',
  '<select value=${e.elegibilidade || \'pendente\'} aria-label="Elegibilidade"',
  '<select disabled=${!Store.podeEscrever} value=${e.elegibilidade || \'pendente\'} aria-label="Elegibilidade"');
const INERTE = '${Store.podeEscrever ? undefined : \'\'}';
for (const [nome, abertura] of [
  ['identificação', '<div className="panel"><h2>Identificação (cabeçalho dos relatórios)</h2>'],
  ['metas', '<div className="panel"><h2>Metas regulamentares</h2>'],
  ['calendário PES', '<div className="panel"><h2>Calendário PES</h2>'],
  ['categorias', '<div className="panel"><h2>Categorias de atividades extracurriculares</h2>'],
  ['dados da turma', '<div className="panel"><div className="panel-h"><h2>Dados e horário</h2>'],
  ['planeamento de regências', '<div className="panel flush"><div className="tools"><h2>Distribuição pelas turmas</h2>'],
]) substituir(`formulário inerte: ${nome}`, abertura, abertura.replace('<div className="panel', `<div inert=${INERTE} className="so-leitura panel`));
for (const [nome, abertura] of [
  ['adicionar ao calendário', '<div className="panel"><h2>Adicionar ao calendário</h2>'],
  ['restaurar cópia', '<div className="panel"><h2>Restaurar a partir de uma cópia</h2>'],
]) substituir(`painel escondido: ${nome}`, abertura, abertura.replace('<div className="panel"', '<div hidden=${!Store.podeEscrever} className="panel"'));

substituir('sem indicador de gravação',
  "function Gravacao() { const d = Store.d; if (Store.modo !== 'db') return null;",
  "function Gravacao() { const d = Store.d; if (Store.modo !== 'db' || !Store.podeEscrever) return null;");

substituir('ocultar o separador «Reflexões»',
  ", { k: 'reflexoes', l: 'Reflexões', i: 'refl', C: Reflexoes }", '', { obrigatorio: true });
substituir('ocultar o campo de reflexão nas janelas',
  /<fieldset><legend>Reflexão<\/legend>/g, '<fieldset hidden=${!Store.podeEscrever}><legend>Reflexão</legend>');

substituir('ocultar o separador «Turmas e horários»',
  "{ k: 'turmas', l: 'Turmas e horários', c: 'Turmas', i: 'turmas', C: Turmas }, ", '', { obrigatorio: true });
substituir('nomes das turmas sem ligação para «Turmas e horários»',
  /<button className="linkbtn" onClick=\$\{\(\) => ir\('turmas:' \+ t\.id\)\}>\$\{t\.nome\}<\/button>/g,
  '<span>${t.nome}</span>');

// 6d. Sem horários: coluna «Horário» retirada das tabelas de regências planeadas e de atividades
substituir('regências planeadas sem horário',
  '<th>Data</th><th>Sem.</th><th>Horário</th><th>Turma</th>', '<th>Data</th><th>Sem.</th><th>Turma</th>', { obrigatorio: true });
substituir('regências planeadas sem horário (célula)',
  '<td className="num">${horario(a)}</td><td><strong>${nomeTurma(cfg, a.turmaId)}</strong></td>',
  '<td><strong>${nomeTurma(cfg, a.turmaId)}</strong></td>', { obrigatorio: true });
substituir('atividades sem horário',
  '<th>Data</th><th>Sem.</th><th>Horário</th><th className="n">Min</th><th>Categoria</th>',
  '<th>Data</th><th>Sem.</th><th className="n">Min</th><th>Categoria</th>', { obrigatorio: true });
substituir('atividades sem horário (célula)',
  '<td className="num">${horario(e)}</td><td className="n">${e.duracao}</td>',
  '<td className="n">${e.duracao}</td>', { obrigatorio: true });

// 7. Faixa informativa com a data dos dados
substituir('ocultar o separador «Registo de aulas»',
  "{ k: 'aulas', l: 'Registo de aulas', c: 'Aulas', i: 'aula', C: Aulas }, ", '', { obrigatorio: true });
substituir('faixa de consulta',
  '<div className="banner">Tem acesso só de leitura a esta aplicação.</div>',
  '<div className="banner">Versão de consulta (só leitura)${window.__pesConsulta && window.__pesConsulta.criadoEm ? \' · dados de \' + new Date(window.__pesConsulta.criadoEm).toLocaleString(\'pt-PT\', { dateStyle: \'long\', timeStyle: \'short\' }) : \'\'}.</div>');

// 8. Estilos do modo de consulta
substituir('estilos de consulta', /<\/style>/,
  () => '.so-consulta{border:0;padding:0;margin:0;min-width:0;display:flex;flex-direction:column;gap:14px}\n.so-consulta input,.so-consulta select,.so-consulta textarea{opacity:1;color:var(--ink);background:var(--sunk);cursor:default;-webkit-text-fill-color:var(--ink)}\n.so-leitura :is(input,select,textarea):not([type=checkbox]){background:transparent!important;border-color:transparent!important;box-shadow:none!important;appearance:none!important;-webkit-appearance:none!important;color:var(--ink)!important;-webkit-text-fill-color:var(--ink);opacity:1!important;padding-left:0!important;min-height:0!important}\n.so-leitura input::-webkit-calendar-picker-indicator{display:none}\n.so-leitura input[type=checkbox]{pointer-events:none}\nbutton.chip:disabled{opacity:1;cursor:default}\ntr.click{cursor:default}\n</style>');

mkdirSync(destinoDir, { recursive: true });
writeFileSync(destino, html);
if (avisos.length) {
  console.warn('[gestao-pes] Versão de consulta gerada com avisos (a aplicação original mudou?):');
  for (const a of avisos) console.warn('  - não aplicado: ' + a);
} else {
  console.log('[gestao-pes] Versão de consulta gerada.');
}
