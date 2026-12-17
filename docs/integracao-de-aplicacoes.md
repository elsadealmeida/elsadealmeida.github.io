# Integração futura das aplicações

As aplicações **Gestão da PES** e **Dashboard do Professor** já existem e **não foram recriadas**.
O portefólio está preparado para as receber de três formas, sem alterar o código das páginas.

## 1. Página de apresentação (estado atual)

Cada aplicação tem uma ficha em `conteudos/recursos-digitais/<nome>.md` com `integracao.modo: pendente`:
a página descreve a aplicação e indica que a integração está em preparação.

## 2. Ligação ou incorporação

Quando a aplicação estiver publicada num endereço público:

```yaml
integracao:
  modo: ligacao        # botão «Abrir a aplicação»
  url: "https://…"
```

ou, se a aplicação permitir ser apresentada dentro de outra página:

```yaml
integracao:
  modo: incorporada    # iframe com carregamento diferido + ligação alternativa
  url: "https://…"
  altura: 900
```

Requisitos para incorporar: HTTPS, ausência de `X-Frame-Options: DENY`/`frame-ancestors` restritivo, e **nenhum
dado pessoal visível sem autenticação própria da aplicação**. Proteções feitas só com JavaScript no navegador
não protegem dados: dados privados nunca devem ser publicados no GitHub Pages.

## 3. Gestão da PES — versão de consulta no portefólio

O portefólio publica uma **cópia só de leitura** da aplicação Gestão da PES em `/aplicacoes/gestao-pes/`,
alimentada pela cópia de segurança JSON que a própria aplicação exporta. Não há ligação em tempo real: o site
mostra os dados da última cópia enviada.

| Peça | Função |
|---|---|
| `aplicacoes/gestao-pes/original.html` | Cópia intacta da aplicação (referência; não é publicada) |
| `ferramentas/preparar-app-pes.mjs` | Gera `public/aplicacoes/gestao-pes/index.html` a partir do original: bibliotecas e tipos de letra locais, modo só leitura, todos os botões de edição ocultos (criar, editar, remover, excluir semanas, gerar, restaurar…), formulários de Configurações, Turmas e Regências apresentados como texto, separadores «Registo de aulas» e «Reflexões» ocultos. Corre antes de `astro dev` e `astro build` |
| `public/aplicacoes/gestao-pes/consulta.js` | Substitui o armazenamento da aplicação: lê `dados.json`, recusa qualquer escrita, `canEdit()` devolve `false` |
| `public/aplicacoes/gestao-pes/vendor/` | React, ReactDOM, htm, ExcelJS e tipos de letra IBM Plex (licenças em `LICENCAS.txt`) — sem pedidos a CDN |
| `dados/gestao-pes/*.json` | Cópias de segurança exportadas pela aplicação. É publicada a mais recente (campo `criadoEm`) |
| `src/pages/aplicacoes/gestao-pes/dados.json.ts` | Publica a cópia mais recente como `dados.json`, com omissão automática de nomes de alunos |

### Fluxo de atualização

1. Na aplicação: *Relatórios e exportação › Cópia de segurança e restauro › Descarregar cópia (.json)*.
2. Enviar o ficheiro `PES_copia_seguranca_<data>.json` para `dados/gestao-pes/` (Pages CMS › biblioteca
   *Gestão da PES (cópias de segurança)*, ou GitHub › *Add file › Upload files*).
3. A publicação é automática (1–2 minutos). Cópias antigas podem ser apagadas; só a mais recente é usada.

### Privacidade

A versão de consulta mostra a aplicação **sem as anotações pessoais nem horários**: os separadores «Registo de
aulas», «Reflexões» e «Turmas e horários» estão ocultos (os endereços `#aulas`, `#reflexoes` e `#turmas` abrem o
Dashboard), as janelas de cada aula e de cada atividade não abrem, e a coluna «Horário» sai das tabelas do plano de
regências e das atividades. Durante a compilação, `dados.json.ts` retira dos dados publicados:

| Registos | Campos não publicados |
|---|---|
| Aulas | sumário, aprendizagens essenciais, observações, estratégias, evidências, reflexões, hora de início e de fim, nomes e ligação da supervisão |
| Atividades extracurriculares | descrição, observações, evidências, reflexões, hora de início e de fim |
| Turmas | horários semanais |
| Histórico de alterações | não é publicado |

Aulas realizadas sem unidade mas com sumário ficam com «Sumário não publicado», para os totais e os alertas do
Dashboard continuarem iguais aos da aplicação. Mantêm-se a unidade didática e os títulos das atividades.

Além disso, nomes próprios a seguir a «aluno(s)/aluna(s)/estudante(s)/mãe/pai/encarregado de educação» são
substituídos por «[nome omitido]» em todos os textos, e o número de omissões aparece no registo da compilação.
Esta omissão é uma rede de segurança: nomes escritos noutro formato não são detetados, por isso as descrições
de atividades não devem conter nomes de alunos.

O modo só leitura protege a **interface**, não os dados: quem abrir `dados.json` vê o conteúdo publicado.

### Atualizar a própria aplicação

Se a aplicação original mudar, substituir `aplicacoes/gestao-pes/original.html` pela nova versão e compilar.
Se algum ajuste deixar de corresponder, a ferramenta mostra um aviso (a injeção do modo de consulta é obrigatória
e, se falhar, a compilação para).

Uma automatização futura (ex.: a aplicação a fazer *commit* do JSON via GitHub Actions) é possível, mas exigiria
um token e não foi implementada, de acordo com o caderno de encargos.

## 4. Regências da Prática Letiva Autónoma

`src/utils/regencias-pes.ts` lê a mesma cópia de segurança e seleciona as aulas **realizadas** de prática
**autónoma regida** (modalidade A, papel R) e agrupa-as por turma (`regenciasPorTurma`). Cada entrada da coleção
*PES — Regências* (pasta `conteudos/mestrado/2-ano/pes/regencias/`) corresponde a uma turma (`titulo: "11.º G"`) e
acrescenta, a cada aula (`aulas: [{ data, titulo, descricao, materiais }]`), anexos com subcategoria livre, vários
ficheiros e várias ligações; e, à turma, evidências e reflexão. A página de cada turma é
`/mestrado/2-ano/pes/pratica-letiva-autonoma/<turma>/` (ex.: `11-g`). Da aplicação só são usados data, hora, turma,
duração, unidade, AE e supervisão; sumários, observações e reflexões nunca são lidos para estas páginas. Uma aula
que não corresponda a nenhuma aula regida realizada é assinalada no registo da compilação.


## 5. Dashboard do Professor (demonstração com dados fictícios)

- **Origem:** `aplicacoes/dashboard-professor/original.html` (cópia da aplicação, tal como existe no Claude).
- **Geração:** `ferramentas/preparar-app-dashboard.mjs` (corre antes de cada compilação) cria `public/aplicacoes/dashboard-professor/index.html`, com bibliotecas e tipos de letra locais (sem CDN nem Google Fonts).
- **Dados:** `public/aplicacoes/dashboard-professor/dados.json` contém **apenas dados fictícios** (turmas «8.º X (fictícia)» e «11.º Y (fictícia)», alunos «Aluno/Aluna Fictício/a NN»). Nunca colocar aqui dados reais de alunos.
- **Funcionamento:** `demonstracao.js` substitui o armazenamento do Claude por uma base de dados em memória. O visitante pode experimentar a aplicação, mas nada é guardado; ao recarregar, a demonstração recomeça.
- **Atualizar a aplicação:** substituir `original.html` pela nova versão e publicar.
- **Página:** Recursos Digitais › Dashboard do Professor (botão «Abrir Dashboard do Professor»).
