# Limitações, dependências e pendências

## Serviços externos (todos gratuitos)

| Serviço | Função | Se deixar de existir |
|---|---|---|
| GitHub (repositório + Actions + Pages) | Código, compilação e alojamento | O site é estático: qualquer alojamento estático (Netlify, Cloudflare Pages…) serve a pasta `dist/` |
| Pages CMS | Edição visual | Edição direta no GitHub ou localmente; o site não depende dele |
| Google Forms / Sheets | Feedback | A secção de feedback desaparece automaticamente se desativada |
| Google Sites, Canva | Alojamento de dois recursos educativos | Ligações externas; o portefólio mantém a descrição e os documentos |

Sem bases de dados, *backend*, autenticação, publicidade ou rastreamento. Custo: 0 €.

## Limitações conhecidas

1. **Terceira referência inacessível.** O site Wix de referência protegido por palavra-passe não pôde ser
   consultado (domínio não acessível a partir do ambiente de desenvolvimento). A palavra-passe não foi guardada.
2. **Página Wix «Documentos reservados aos professores»** não foi acedida (protegida).
3. **Conteúdos privados:** o GitHub Pages é público. Não existe área reservada; conteúdos confidenciais não devem
   ser colocados no repositório (palavras-passe em JavaScript não protegem nada).
4. **Repositório público:** documentos originais e o histórico do Git ficam visíveis; apagar um ficheiro não o
   remove do histórico.
5. **Ficheiros grandes:** limite de 100 MB por ficheiro no GitHub e ~1 GB recomendado por site. Atualmente ≈ 80 MB.
6. **Pré-visualização** só para PDF. DOCX/PPTX/XLSX são descarregados (formatos originais preservados).
7. **Pesquisa** só funciona no site compilado (não em `npm run dev`).
8. **Pré-preenchimento do Google Forms** pode ser alterado pelo visitante.
9. **Incorporação de aplicações** depende de a aplicação permitir iframes.
10. **Imagens de obras de arte:** possíveis direitos de autor (confirmar uso educativo ou substituir).
11. **Fotografia pessoal** publicada na Home e em Sobre mim, como no Wix.

## Pendências (não concluídas por dependerem da proprietária)

| # | Pendência | Onde |
|---|---|---|
| 1 | Confirmar o nome da conta GitHub e criar o repositório; ativar Pages (fonte: GitHub Actions) | README |
| 2 | Criar o formulário Google e preencher `dados/feedback.yml` | `docs/formulario-feedback.md` |
| 3 | Autorizar o Pages CMS no repositório | MANUAL §2 |
| 4 | Classificações, ECTS e docentes em falta (4 UC do 2.º semestre sem docente nem textos) | UC no Pages CMS |
| 5 | Enquadramento/reflexão de Políticas Educativas, Educação Ética e Inclusão, Aplicações Didáticas, Didática da História II | Idem |
| 6 | Conteúdos do Seminário, do Plano de Formação e das atividades da PES | Pages CMS |
| 7 | Atualizar periodicamente a cópia de segurança da aplicação Gestão da PES | `dados/gestao-pes/` |
| 8 | Substituir a ligação de edição do Canva por ligação de visualização | Recurso «Banda Desenhada Digital» |
| 9 | Validar as decisões editoriais do relatório de migração (textos redigidos, ano letivo, gralhas) | `docs/relatorio-de-migracao.md` |
| 10 | Exportar respostas dos formulários Wix; só depois decidir sobre o Wix | Wix |
| 11 | Endereços públicos da Gestão da PES e da Dashboard do Professor | `docs/integracao-de-aplicacoes.md` |
| 12 | Testes em leitores de ecrã e dispositivos reais; teste final do Google Forms | `docs/relatorio-de-testes.md` |

## Domínio próprio: professoraelsa.com

- **Registo:** Cloudflare (renovação anual; manter a renovação automática ativa).
- **DNS (na Cloudflare, com o proxy desligado — «DNS only», nuvem cinzenta):**
  - `A  @  185.199.108.153`, `A  @  185.199.109.153`, `A  @  185.199.110.153`, `A  @  185.199.111.153`
  - `CNAME  www  elsadealmeida.github.io`
- **GitHub:** Settings › Pages › Custom domain = `professoraelsa.com`, com «Enforce HTTPS» ativo.
- O endereço usado na compilação vem automaticamente das definições do GitHub Pages
  (`SITE_URL` no fluxo de publicação). O antigo `elsadealmeida.github.io` redireciona para o domínio.
