# Inventário dos conteúdos originais (site Wix)

**Fonte:** https://elsadealmeida.wixsite.com/elsaalmeida — consultado em dezembro de 2026.
**Legenda do estado:** ✅ migrado · ⚠️ migrado com nota · ⏳ sem conteúdo na origem · ⛔ não migrado (motivo indicado).

## 1. Páginas

| Página Wix | Conteúdo encontrado | Destino no novo site | Estado |
|---|---|---|---|
| Home (`/`) | Saudação «Bem-vindo(a)!», «Eu sou a Elsa», 2 parágrafos de apresentação, fotografia, botões | `/` · `conteudos/home.md` | ✅ |
| Sobre mim (`/home`) | 3 parágrafos, 3 princípios, filosofia de ensino (2 parágrafos), formação (3), experiência (4), envolvimento (5), fotografia, contactos, formulário de contacto | `/sobre-mim/` · `conteudos/sobre-mim.md` | ⚠️ ver notas 1 e 2 |
| 1.º Ano (`/ano-1`) | Grelha das 11 UC | `/mestrado/1-ano/` + páginas de semestre | ✅ |
| 2.º Ano (`/ano-2`) | Entradas Seminário e PES | `/mestrado/2-ano/` | ✅ |
| Seminário | Apenas texto de modelo («PREENCHER NA MAO») | `/mestrado/2-ano/seminario/` | ⏳ estado vazio informativo |
| PES | Título, subtítulo «Iniciação à Prática Profissional · 2026/2027», escola, parágrafo | `/mestrado/2-ano/pes/` | ✅ |
| PES › I · Identificação | Vazia | — | ⏳ |
| PES › II · Escola | Contexto da Escola Secundária Augusto Gomes | `/mestrado/2-ano/pes/contextualizacao/` | ✅ |
| PES › III · Turmas | 8.º A, 8.º D, 11.º G, 12.º F (sem dados de alunos) | Contextualização | ✅ |
| PES › IV · Regências | Síntese por turma + 2 regências | — | Retiradas a pedido da autora (informação incorreta); regências passam a ser geradas a partir da aplicação em `/mestrado/2-ano/pes/pratica-letiva-autonoma/` |
| PES › V · Outras atividades | Vazia | `/mestrado/2-ano/pes/atividades/` | ⏳ |
| Diário de Formação (blog) | Texto de apresentação; **nenhuma publicação**; título «Atividades Extracurriculares» sem conteúdo | `/diario-de-bordo/` | ✅ / ⏳ |
| Recursos digitais | Texto + História em Clipes + Banda Desenhada Digital (QR codes) | `/recursos-digitais/` | ✅ |
| Ficheiros | Agregador de documentos | `/biblioteca-documental/` (gerada automaticamente) | ✅ |
| Documentos reservados aos professores | Protegida por palavra-passe do Wix (HTTP 403) | — | ⛔ não acedido nem migrado (privacidade) |
| 11 páginas de unidade curricular | Ver secção 2 | `/mestrado/1-ano/<semestre>/<uc>/` | ✅ |

## 2. Unidades curriculares

| Semestre | Unidade curricular | Docente(s) no Wix | Enquadramento | Reflexão | Documentos |
|---|---|---|---|---|---|
| 1.º | Psicologia da Educação | Paulo Jorge de Sousa Oliveira Santos | ✅ | ✅ | 0 |
| 1.º | Ambientes Educativos Digitais em História | Sara Marisa da Graça Dias do Carmo Trindade | ✅ | ✅ | 4 (3 de grupo) |
| 1.º | História Económica | Sérgio Gonçalo Duarte Neto | ✅ | ✅ | 2 |
| 1.º | Didática da História I | Cláudia Sofia Pinto Ribeiro | ✅ | ✅ | 4 |
| 1.º | História da Cultura e das Artes | Hugo Daniel Silva Barreira | ✅ | ✅ | 2 |
| 2.º | Políticas Educativas e Currículo | — | — | — | 0 |
| 2.º | Problemáticas Históricas | Cláudia Sofia Pinto Ribeiro | ✅ | ✅ | 6 |
| 2.º | Educação, Ética e Inclusão | — | — | — | 0 |
| 2.º | Aplicações Didáticas em História | — | — | — | 3 |
| 2.º | Perspetivas em Educação Histórica | Sara Marisa da Graça Dias do Carmo Trindade | ✅ | ✅ | 1 |
| 2.º | Didática da História II | — | — | — | 0 |

Não existem no Wix **classificações** nem **ECTS** (o campo «Classificação Final» é um formulário Wix vazio). Os campos ficaram preparados e ocultos (`mostrarClassificacao: false`).

## 3. Ficheiros

- **23 documentos** (≈ 80 MB) em formato original (PDF, DOCX, PPTX, XLSX), em `public/documentos/`.
  Os maiores: `apresentacao-aula-9-ano.pptx` (33 MB), `apresentacao-dois-recursos-digitais-grupo-i.pdf` (14,5 MB), `apresentacao-guernica.pptx` (12,6 MB). Todos abaixo do limite de 100 MB do GitHub.
- **Imagens:** 2 fotografias pessoais, 11 reproduções de obras de arte (ilustração das UC), 1 imagem de *O Pensador* (reflexões), 2 códigos QR. Convertidas para WebP (7,1 MB → 1,7 MB) sem perda visível.
- **Não migradas:** imagens de banco do Wix (prefixos `11062b_`) e imagens do modelo (`ea26fd_`), por estarem sujeitas à licença do Wix e não serem conteúdo da autora.

## 4. Formulários e dados no Wix

| Elemento | Situação |
|---|---|
| Formulário de contacto (Sobre mim) | Substituído por ligação de email (Formspree excluído pelo caderno de encargos). |
| Formulários de comentário/estrelas por UC | Substituídos pelo formulário central Google Forms (ver `docs/formulario-feedback.md`). |
| Respostas já recebidas no Wix | **Permanecem no Wix.** Devem ser exportadas pela proprietária antes de qualquer desativação. |
