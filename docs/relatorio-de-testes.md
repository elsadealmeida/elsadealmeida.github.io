# Relatório de testes

**Data:** 13 de dezembro de 2026 · **Ambiente:** Node 22, Astro 7.5, Chromium (Playwright), axe-core 4.
Testes executados sobre o site compilado (`npm run build` + `astro preview`), na raiz e num subcaminho
(`/portefolio/`, como num site de projeto do GitHub Pages).

## Resumo

| Área | Resultado |
|---|---|
| Compilação (`npm run build`) | ✅ 32 páginas + RSS + mapa do site, sem erros |
| Verificação de tipos (`astro check`) | ✅ 0 erros, 0 avisos |
| Verificação de conteúdos (`ferramentas/verificar-conteudos.mjs`) | ✅ 42 referências a ficheiros, 0 erros; 2 avisos (ficheiro de 33 MB; ligação de edição do Canva) |
| Ligações e downloads (rastreio completo) | ✅ 38 páginas e 46 ficheiros internos respondem 200; 0 ligações partidas |
| Subcaminho `/portefolio/` | ✅ Nenhuma ligação, imagem ou documento sem o prefixo correto |
| Erros de JavaScript na consola | ✅ 0 |
| Acessibilidade automática (axe-core, WCAG 2.0/2.1/2.2 A e AA + boas práticas) | ✅ 0 violações em 21 páginas × 2 larguras (após correções, ver abaixo) |
| Contraste dos tokens de cor | ✅ 18 pares, todos ≥ 4,5:1 (texto) / ≥ 3:1 (não-texto) |
| Estrutura básica (1 `h1` por página, `alt` em imagens, IDs únicos, nomes de ligações/botões, `lang`) | ✅ |
| Transbordo horizontal (1366 px e 390 px) | ✅ nenhum, em 11 páginas representativas |

## Testes de interação (Playwright)

| Teste | Resultado |
|---|---|
| Primeiro `Tab` foca «Saltar para o conteúdo» | ✅ |
| Submenu Mestrado abre com `Enter`, mostra 1.º/2.º Ano e fecha com `Escape` | ✅ |
| Foco visível nos cartões das UC (anel de 3 px) | ✅ |
| Resumo da UC aparece com *hover* e com foco de teclado; visível em ecrãs tácteis | ✅ (inspeção visual) |
| Menu móvel abre e fecha (390 px) | ✅ |
| Filtro por categoria do Diário (dados de teste) | ✅ mostra só as publicações da categoria |
| Pesquisa Pagefind devolve resultados («escravatura») | ✅ |
| Rascunho (`publicado: false`) ausente da listagem, pesquisa, RSS e mapa do site | ✅ |
| Pré-visualização de PDF abre (carregamento diferido) | ✅ |
| Versão de consulta da app Gestão da PES (cópia de teste com 330 aulas): faixa «só leitura», registos abrem sem campos editáveis e só com «Fechar», botões de criação ocultos, 0 pedidos externos, 0 erros na consola | ✅ |
| Dados reais (13/12/2026): separador «Registo de aulas» oculto e `#aulas` abre o Dashboard; nenhum nome de aluno ou familiar em `dados.json` nem no texto das páginas da app (computador e telemóvel); 0 pedidos externos, 0 erros | ✅ |
| Painel da PES sem cópia publicada: cartão «Dados ainda não publicados» e aviso na app | ✅ |
| Feedback com `ativo: false`: nenhuma secção nem botão fictício | ✅ |

Os dados de teste (5 publicações, 1 atividade, 1 trabalho de seminário, cópia de segurança da app PES, não publicada) foram
**removidos** após os testes; o repositório contém apenas conteúdo real.

## Problemas encontrados e corrigidos

| Problema (axe-core / testes) | Correção |
|---|---|
| Nome acessível do logótipo diferente do texto visível | Removido `aria-label`; acrescentado texto oculto «(página inicial)» |
| Botão do menu móvel sem nome acessível (texto com `display:none`) | Texto «Menu» passou a visualmente oculto mas legível por leitores de ecrã |
| Ordem de títulos (h1 → h3) nos estados vazios | Componente `EstadoVazio` aceita o nível do título |
| Campo de pesquisa do Pagefind só com `title` | Acrescentado `aria-label` |
| `aside` repetido na página de recurso | Substituído por nota (`role="note"`) |
| Ícone de documento esticado em cartões altos | Proporção fixa |
| Tipos TypeScript dos contactos | Tipo explícito |

## Testes pendentes (dependem de ações da proprietária)

| Teste | Depende de |
|---|---|
| Publicação automática no GitHub Pages (GitHub Actions) | Criação do repositório. O *workflow* foi validado localmente com as mesmas variáveis. |
| Google Forms: abertura, pré-preenchimento, resposta anónima, registo no Sheets, notificação | Criação do formulário (ver `docs/formulario-feedback.md` §8) |
| Edição através do Pages CMS | Autorização do Pages CMS no repositório |
| Leitores de ecrã reais (NVDA/VoiceOver) e dispositivos físicos | Recomendado antes da validação final |

## Segurança das dependências

`npm audit` indica 4 vulnerabilidades moderadas em `svgo`/`css-what`, dependências internas do Astro usadas
apenas durante a compilação. **Não são incluídas no site publicado** (site estático). Rever com `npm audit`
quando sair nova versão do Astro.

## Como repetir os testes

```bash
npm run verificar          # tipos + conteúdos
npm run build && npm run preview
node ferramentas/verificar-contraste.mjs
```
