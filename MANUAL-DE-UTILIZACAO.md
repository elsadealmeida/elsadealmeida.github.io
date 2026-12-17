# Manual de utilização

Este manual explica como manter o portefólio **sem conhecimentos de programação**.
Há três formas de editar, que podem ser usadas em alternância:

| Forma | Quando usar |
|---|---|
| **Pages CMS** (recomendado) | Edição visual de textos, documentos e imagens |
| **GitHub no navegador** | Pequenas correções, carregar ficheiros, recuperar versões |
| **No computador** (`npm run dev`) | Ver as alterações antes de publicar; mudanças maiores |

Qualquer alteração guardada no ramo `main` é publicada automaticamente em 1–2 minutos.

---

## Parte 1 — Gestão geral

### 1.1 Executar o site localmente

1. Instale o [Node.js 22](https://nodejs.org) e o [GitHub Desktop](https://desktop.github.com).
2. No GitHub Desktop: *File › Clone repository* › escolha o repositório.
3. Abra um terminal na pasta e execute `npm install` (só na primeira vez) e depois `npm run dev`.
4. Abra http://localhost:4321. As alterações aos ficheiros aparecem de imediato.
5. A pesquisa só funciona com `npm run build && npm run preview`.

### 1.2 Utilizar o Pages CMS

**Primeira vez:**
1. Abra https://app.pagescms.org e entre com a conta GitHub.
2. Autorize a aplicação Pages CMS e dê-lhe acesso ao repositório do portefólio.
3. Escolha o repositório e o ramo `main`.

**No dia a dia:** o menu lateral mostra *Diário de Bordo*, *Unidades curriculares*, *Seminário*, *PES*,
*Recursos Digitais*, *Páginas*, *Configuração* e as bibliotecas *Imagens* e *Documentos*.
Edite os campos e carregue em **Save**: o Pages CMS faz o *commit* e o site é publicado.

O plano gratuito do Pages CMS é suficiente. Se deixar de estar disponível, edite pelo GitHub (1.3).

### 1.3 Editar os conteúdos através do GitHub

1. No repositório, abra a pasta `conteudos/` e o ficheiro pretendido.
2. Clique no lápis (**Edit this file**).
3. Altere o texto. Entre as linhas `---` estão os campos (ex.: `titulo: "…"`); abaixo está o texto principal.
4. **Commit changes…** › escreva uma descrição curta › **Commit changes**.

Regras do formato YAML (zona entre `---`): manter a indentação com espaços; texto com `:` deve ficar entre aspas;
listas começam por `- `.

### 1.4 Fazer *commit* e *push*

- **GitHub no navegador / Pages CMS:** o *commit* é feito ao guardar.
- **GitHub Desktop:** escreva o resumo em baixo à esquerda › **Commit to main** › **Push origin**.

### 1.5 Verificar se a publicação foi concluída

Separador **Actions** do repositório: o processo «Publicar portefólio» fica verde ✓ quando terminar.
Se ficar vermelho ✗, abra-o para ver a mensagem (ver 1.7). Atualize o site com `Ctrl+Shift+R`.

### 1.6 Recuperar uma versão anterior

- **De um ficheiro:** abra-o no GitHub › **History** › escolha a versão › **…** › *View file* › copie o conteúdo
  para a versão atual e faça *commit*.
- **De uma alteração inteira:** separador *Commits* › abra o *commit* › no GitHub Desktop: botão direito ›
  **Revert changes in commit** › *Push*.

Nada se perde: todas as versões ficam no histórico.

### 1.7 Erros frequentes

| Mensagem / sintoma | Causa | Solução |
|---|---|---|
| `ficheiro referido não existe em public/…` | Caminho mal escrito ou ficheiro não carregado | Confirme o nome exato (maiúsculas, acentos) |
| `ligação de EDIÇÃO do Google Forms` | Colou o endereço de edição | Use o endereço `…/viewform` |
| `possível palavra-passe/token` | Texto parece uma credencial | Retire-o; nunca publique credenciais |
| Erro de YAML (`bad indentation`, `unexpected`) | Indentação ou `:` sem aspas | Corrija a zona entre `---` |
| `InvalidContentEntryDataError … data: Required` | Falta um campo obrigatório (ex.: `data`) | Acrescente o campo |
| A publicação não aparece | Rascunho (`publicado: false`) ou cache | Confirme o campo; `Ctrl+Shift+R` |
| Ficheiro recusado no GitHub | Mais de 100 MB | Comprima (PDF) ou publique noutro serviço com ligação |

---

## Parte 2 — Atualização de conteúdos

> Os modelos em `modelos/` mostram todos os campos possíveis. Copie, preencha e apague o que não usar.

### 2.1 Editar a Home
Pages CMS › *Páginas › Home* (ou `conteudos/home.md`): saudação, título, fotografia, texto, até 3 botões e os
destaques. As publicações recentes do Diário aparecem automaticamente.

### 2.2 Atualizar a página Sobre mim
*Páginas › Sobre mim* (`conteudos/sobre-mim.md`): apresentação, princípios, filosofia, formação, experiência,
envolvimento e competências. Secções vazias não aparecem.

### 2.3 Atualizar os contactos
*Configuração › Contactos* (`dados/contactos.yml`). `mostrarEmail: false` oculta o email.

### 2.4 Atualizar o currículo
Carregue o PDF novo em *Documentos* (pasta `curriculo/`) com o **mesmo nome** `curriculo-elsa-almeida.pdf`
para substituir, ou escolha o novo ficheiro em *Configuração › Contactos › Curriculum Vitae*.

### 2.5 Adicionar uma unidade curricular
*Unidades curriculares — 1.º/2.º semestre* › **Add an entry**. O nome do ficheiro define o endereço
(ex.: `historia-moderna` → `/mestrado/1-ano/2-semestre/historia-moderna/`). Use `ordem` para a posição.
A página, o cartão, a navegação e a biblioteca são criados automaticamente.

### 2.6 Alterar uma classificação
Na UC: campo **Classificação** (ex.: `17` ou `17 valores`) e ligue **Mostrar classificação no site**.
Desligado, a classificação fica guardada mas não aparece.

### 2.7 Carregar um PDF (ou outro documento)
Pages CMS › *Documentos* › entre na pasta da UC (ex.: `mestrado/1-ano/problematicas-historicas`) › **Upload**.
Nomes sem espaços nem acentos (ex.: `plano-de-aula-3.pdf`). Mantenha o formato original.

### 2.8 Adicionar um trabalho
Na UC › *Trabalhos e evidências* › **Add an item**: título, descrição, tipo, ficheiro (escolha na biblioteca),
data. Para trabalhos de grupo, ligue *Coautoria* e indique a *Autoria*. Para um recurso online, preencha
*Ligação externa* em vez do ficheiro. Fica disponível para consulta, descarga e (PDF) pré-visualização.

### 2.9 Escrever uma reflexão
- **Numa UC:** campo *Reflexão e autoavaliação*.
- **No Diário de Bordo:** *Diário de Bordo* › **Add an entry** › título, data, categoria, etiquetas, resumo e texto.
  Opcionalmente preencha o modelo reflexivo (Observar, Interpretar, Problematizar, Reformular).
  A publicação fica como **rascunho** até ligar *Publicado*. Rascunhos não aparecem no site, na pesquisa,
  no RSS nem no mapa do site.
- Para criar uma categoria nova: *Categorias do Diário* › **Add an entry** (fica disponível na lista).
- Ou, na própria entrada, escreva-a em **Categoria nova (escrita por si)**: substitui a escolhida na lista.
  Para a usar noutras entradas, escreva-a exatamente igual.

### 2.10 Adicionar uma atividade escolar
*PES — Atividades e projetos escolares* › **Add an entry**. A página da atividade é criada automaticamente.
Use apenas fotografias **sem alunos identificáveis** e com autorização da escola.

Regências (Prática Letiva Autónoma): *PES — Regências (uma entrada por turma ou ano)* › abra a turma (ex.: `11.º G`)
ou **Add an entry** para uma turma nova (em **Turma ou ano**, escreva-a como está na aplicação Gestão da PES,
ou só `7.º Ano` quando as aulas foram dadas em várias turmas).
No site, a página mostra o ano letivo e, dentro dele, um cartão por ano de escolaridade («8.º Ano»); ao clicar,
abre a página do ano com todas as aulas desse ano (o título não refere turmas).
Em **Aulas**, uma entrada por aula: **Data da aula**, *Título* (opcional), **Estado da aula** (*Realizada* ou
*Não realizada*; as não realizadas não contam nas aulas dadas nem nos minutos), **Etiquetas (turmas)**,
*Descrição da aula* e **Anexos**.
As etiquetas são livres (ex.: `8.º A`, `8.º D`, `Desdobramento`) e aparecem tal como as escreve; em branco,
o site usa a turma da entrada e as turmas registadas na aplicação para essa data.
A etiqueta «Aula supervisionada» é lida da aplicação e aparece só na aula supervisionada.
Cada anexo tem *Subcategoria* (opcional, escrita por si: os anexos com a mesma subcategoria aparecem juntos),
*Nome* (opcional), *Descrição*, **Ficheiros** (pode carregar vários) e **Ligações externas** (várias, uma por
linha). As imagens aparecem em miniatura. Hora, duração e unidade são lidas da aplicação (só aulas
realizadas de prática autónoma regida); as aulas regidas que ainda não estejam na entrada também aparecem.
No fim da entrada, os campos da turma: evidência da aprendizagem (1–2 fotografias sem nomes nem rostos),
*O que aconteceu*, *Heteroavaliação*, *O que muda* e *De turma para turma*. Campos vazios não aparecem no site.

### 2.11 Criar um recurso digital
*Recursos Digitais* › **Add an entry** › escolha a categoria (*Recursos educativos* ou *Ferramentas de gestão
docente*), descrição, imagens com texto alternativo, documentação e ligações. Em *Integração*:
`pendente`, `ligacao` ou `incorporada` (ver `docs/integracao-de-aplicacoes.md`).

### 2.12 Atualizar o painel da PES (versão de consulta)
1. Na aplicação Gestão da PES: *Relatórios e exportação › Cópia de segurança e restauro › Descarregar cópia (.json)*.
2. No Pages CMS, abra a biblioteca **Gestão da PES (cópias de segurança)** e carregue o ficheiro
   (ou, no GitHub, *Add file › Upload files* na pasta `dados/gestao-pes/`).
3. Em 1–2 minutos o painel do site mostra os novos dados. É sempre usada a cópia mais recente.
4. As suas anotações não aparecem no site: os separadores «Registo de aulas», «Reflexões» e «Turmas e horários»
   estão ocultos, as janelas das aulas e das atividades não abrem, e não são publicados sumários, aprendizagens
   essenciais, observações, estratégias, evidências, reflexões, descrições de atividades nem horários.
   Continuam visíveis os totais, as datas, as turmas, as unidades didáticas e os títulos das atividades
   (ver `docs/integracao-de-aplicacoes.md`).

---

## Parte 3 — Gestão do Google Forms

Instruções completas, com o modelo dos campos, em **[docs/formulario-feedback.md](docs/formulario-feedback.md)**.
Resumo:

| Tarefa | Onde |
|---|---|
| Criar ou duplicar o formulário | Script `ferramentas/criar-formulario-feedback.gs` (§2) ou *⋮ › Fazer uma cópia* |
| Configurar os campos | §1 (tabela) |
| Criar ligações pré-preenchidas | Automático pelo site; identificadores `entry.…` obtidos no §2 |
| Identificar as unidades curriculares | O site envia o nome da UC; filtre pela coluna «Unidade curricular» |
| Associar ao Google Sheets | *Respostas › Ligar ao Sheets* (o script já o faz) |
| Notificações por email | *Respostas › ⋮ › Receber notificações…* (§4) |
| Permitir respostas externas | *Definições*: sem recolha de email, sem limite de 1 resposta, sem restrição à organização (§3) |
| Alterar perguntas | Diretamente no Google Forms, sem mexer no site (§6) |
| Consultar e filtrar | Folha de cálculo › *Dados › Criar um filtro* (§5) |
| Exportar resultados | *Ficheiro › Transferir › .xlsx/.csv* (§5) |
| Atualizar a ligação no site | *Configuração › Formulário de feedback* (ou `dados/feedback.yml`) |
| Verificar permissões e privacidade | §3 e §8; a folha deve estar partilhada só consigo |

**Nunca** coloque no site o endereço de edição do formulário nem o da folha de cálculo.

## Se uma alteração feita no Pages CMS não aparecer no site

1. A alteração fica sempre guardada no GitHub; o site é que é publicado de novo a seguir (7 a 10 minutos).
2. Se a publicação falhar, o site **continua no ar com a versão anterior** — nada fica partido para quem o visita.
3. Para ver o estado: no GitHub, separador **Actions** › **Publicar portefólio** (✅ publicado, ❌ falhou). O GitHub envia também um email quando uma publicação falha.
4. Antes de cada publicação, o teste `npm run testar:cms` simula o que o Pages CMS grava em todos os campos (preenchidos e vazios) e confirma que o site aceita tudo.
