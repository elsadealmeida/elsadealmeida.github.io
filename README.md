# Elsa Almeida | Ensino de História

Portefólio académico e profissional do Mestrado em Ensino de História (FLUP): unidades curriculares,
Seminário, Prática de Ensino Supervisionada, Diário de Bordo e Recursos Digitais.

- **Tecnologia:** [Astro](https://astro.build) + TypeScript, conteúdos em Markdown/YAML/JSON
- **Alojamento:** GitHub Pages, publicado automaticamente pelo GitHub Actions
- **Edição visual:** [Pages CMS](https://pagescms.org) (opcional; o site funciona sem ele)
- **Feedback:** Google Forms + Google Sheets
- **Pesquisa:** Pagefind (local, sem serviços externos)
- **Custo:** 0 € · sem base de dados, *backend*, publicidade ou rastreamento

## Estrutura

```
conteudos/            Textos do site (Markdown) — é aqui que se edita
  home.md, sobre-mim.md
  mestrado/1-ano/<semestre>/<uc>.md     Unidades curriculares
  mestrado/2-ano/seminario/             Trabalhos do Seminário
  mestrado/2-ano/pes/                   PES: contextualização, plano, regências, atividades
  diario-de-bordo/                      Publicações
  recursos-digitais/                    Recursos e ferramentas
  **/_apresentacao.md                   Texto de apresentação de cada secção
dados/                Configuração (YAML/JSON): site, contactos, feedback, categorias, indicadores PES
public/documentos/    Documentos originais (PDF, DOCX, PPTX, XLSX)
public/imagens/       Imagens
modelos/              Modelos de preenchimento (não publicados)
src/                  Código: componentes, páginas, estilos (tokens em src/styles/tokens.css)
ferramentas/          Verificação de conteúdos, contraste e script do Google Forms
docs/                 Inventário, migração, testes, limitações, design, feedback, integração
.pages.yml            Configuração do Pages CMS
.github/workflows/    Publicação automática
```

## Executar localmente

Requer [Node.js 22](https://nodejs.org).

```bash
npm install
```

```bash
npm run dev
```

Abre em http://localhost:4321. Para ver o site final (com pesquisa):

```bash
npm run build && npm run preview
```

Verificações: `npm run verificar` (tipos e conteúdos).

## Publicação (primeira vez)

1. Crie um repositório no GitHub (ex.: `portefolio`) e envie este código para o ramo `main`.
   - Para o endereço `https://<conta>.github.io/`, o repositório deve chamar-se `<conta>.github.io`.
   - Com outro nome, o site fica em `https://<conta>.github.io/<repositório>/` (o subcaminho é tratado automaticamente).
2. No repositório: **Settings › Pages › Build and deployment › Source: GitHub Actions**.
3. Cada alteração no ramo `main` publica o site em 1–2 minutos (separador **Actions**).
4. Atualize `repositorio` em `dados/configuracao-site.yml` e a ligação de privacidade em
   `ferramentas/criar-formulario-feedback.gs`, se o endereço for diferente de `https://elsadealmeida.github.io/`.

## Documentação

| Documento | Conteúdo |
|---|---|
| [MANUAL-DE-UTILIZACAO.md](MANUAL-DE-UTILIZACAO.md) | Operações do dia a dia, passo a passo |
| [docs/inventario-de-conteudos.md](docs/inventario-de-conteudos.md) | Inventário do site Wix |
| [docs/relatorio-de-migracao.md](docs/relatorio-de-migracao.md) | O que foi migrado, decisões e ações manuais |
| [docs/formulario-feedback.md](docs/formulario-feedback.md) | Modelo do formulário, Google Forms e Google Sheets |
| [docs/sistema-de-design.md](docs/sistema-de-design.md) | Cores, tipografia, componentes |
| [docs/integracao-de-aplicacoes.md](docs/integracao-de-aplicacoes.md) | Gestão da PES, Dashboard do Professor, dados da PES |
| [docs/relatorio-de-testes.md](docs/relatorio-de-testes.md) | Testes realizados e pendentes |
| [docs/limitacoes-e-dependencias.md](docs/limitacoes-e-dependencias.md) | Limitações, dependências e pendências |

## Privacidade

Este repositório é público. Nunca acrescente dados de alunos, avaliações individuais, documentos escolares
reservados, respostas do formulário, palavras-passe, tokens ou ligações de edição. O verificador
(`ferramentas/verificar-conteudos.mjs`) bloqueia a publicação quando deteta alguns destes casos.

## Direitos

© Elsa Almeida. Os textos, trabalhos e documentos são da autora, salvo indicação de coautoria.
As reproduções de obras de arte pertencem aos respetivos titulares.
