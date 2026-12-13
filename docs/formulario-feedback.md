# Formulário de feedback (Google Forms + Google Sheets)

Um **único formulário** recolhe o feedback de todas as unidades curriculares. Cada página de UC abre-o com o
nome da UC já preenchido. As respostas ficam **apenas** no Google Forms e numa folha de cálculo privada.

## 1. Modelo do formulário

| Campo | Tipo | Obrigatório |
|---|---|---|
| Unidade curricular | Resposta curta (pré-preenchida pelo site) | Sim |
| Trabalho ou recurso em apreciação | Resposta curta | Não |
| Nome | Resposta curta | Não |
| Email | Resposta curta (validação de email) | Não |
| Perfil do visitante | Escolha múltipla: Docente do ensino superior · Professor do ensino básico ou secundário · Estudante · Investigador · Outro visitante | Não |
| Tipo de contributo | Escolha múltipla: Apreciação global · Feedback académico · Comentário sobre um trabalho · Sugestão de melhoria · Apreciação pedagógica · Outro contributo | Não |
| Apreciação global | Escala 1–5 | Não |
| Comentários e apreciação | Parágrafo | Sim |
| Sugestões de melhoria | Parágrafo | Não |
| Informação de privacidade | Caixa de seleção «Li e compreendi…» | Sim |

A «Unidade curricular» é uma resposta curta (e não uma lista) para que novas UC, incluindo as do 2.º ano,
funcionem sem alterar o formulário. O valor pré-preenchido é o nome da UC tal como aparece no site.
**Atenção:** o visitante pode alterar este valor; não é um identificador autenticado.

## 2. Criar o formulário (recomendado: script automático)

1. Abra https://script.google.com › **Novo projeto**.
2. Cole o conteúdo de `ferramentas/criar-formulario-feedback.gs` e guarde.
3. Selecione a função `criarFormularioFeedback` › **Executar** › autorize com a sua conta.
4. Em **Registo de execução** copie as quatro linhas indicadas para `dados/feedback.yml`
   (ou no Pages CMS: *Configuração › Formulário de feedback*):

```yaml
ativo: true
urlFormulario: "https://docs.google.com/forms/d/e/…/viewform"
campoUnidadeCurricular: "entry.123456789"
campoTrabalho: "entry.987654321"
```

O script cria também a folha **«Respostas de feedback (PRIVADO)»** já associada.
As ligações de edição que aparecem no registo são **pessoais**: não as coloque no site nem no repositório
(o verificador de conteúdos recusa-as).

### Alternativa manual

1. Em https://forms.google.com crie um formulário em branco com os campos da tabela.
2. **Respostas › Ligar ao Sheets** › Criar nova folha de cálculo.
3. Para obter os identificadores: **⋮ › Obter link pré-preenchido**, escreva `UC` no primeiro campo e `TRABALHO`
   no segundo, **Obter link** › copie. No link aparecem `entry.NNNN=UC` e `entry.MMMM=TRABALHO`.
4. **Enviar › 🔗** dá o endereço público (`…/viewform`).

## 3. Definições de privacidade e acesso (verificar em *Definições*)

- **Respostas › Recolher endereços de email:** *Não recolher*.
- **Respostas › Limitar a 1 resposta:** desligado (obrigaria a iniciar sessão).
- **Apresentação › Ver resumo dos resultados:** desligado.
- Se usar uma conta Google Workspace (ex.: da universidade): desligue *Restringir a utilizadores da organização*.
  Recomenda-se usar uma **conta pessoal** para que qualquer visitante possa responder.
- Não adicione perguntas de carregamento de ficheiros (obrigam a iniciar sessão).
- A folha de cálculo deve estar partilhada **apenas consigo**.

## 4. Notificações por email

No formulário: **Respostas › ⋮ › Receber notificações por email para novas respostas**.
(Também no Sheets: *Ferramentas › Regras de notificação*.)

## 5. Consultar, filtrar, exportar e arquivar

- **Consultar:** separador *Respostas* (resumo/individual) ou a folha de cálculo.
- **Filtrar por UC:** na folha, selecione a linha 1 › *Dados › Criar um filtro* › filtre a coluna «Unidade curricular».
  Pode também criar uma *Vista de filtro* por UC.
- **Organizar:** as colunas correspondem a Data (carimbo), UC, Trabalho, Perfil, Apreciação, Comentário, Sugestões.
- **Exportar:** *Ficheiro › Transferir › .xlsx / .csv*.
- **Arquivar:** no fim de cada ano letivo, *Ficheiro › Fazer uma cópia* (ex.: «Feedback 2026-2027») e apague as respostas antigas no formulário.
- **Análise quantitativa:** use a coluna «Apreciação global» (média, contagem por perfil com *Tabela dinâmica*).
- **Análise qualitativa:** acrescente uma coluna própria de codificação temática ao lado das respostas.

## 6. Alterar perguntas

Pode alterar textos, opções e acrescentar perguntas diretamente no Google Forms **sem tocar no site**.
Só se **apagar e recriar** os campos «Unidade curricular» ou «Trabalho» é que os identificadores `entry.…`
mudam — nesse caso, volte a obtê-los (passo 2) e atualize `dados/feedback.yml`.

## 7. Apresentação no site

- `modo: botao` (predefinido): botão «Dar feedback» que abre o formulário num novo separador, com a UC preenchida.
- `modo: incorporado`: formulário dentro da página, carregado só quando o visitante o abre (não atrasa a página).
- Em ambos os casos aparece sempre a ligação direta alternativa.
- Com `ativo: false` ou sem endereço válido, **a secção não aparece** (nenhum botão fictício).
- Para ocultar o feedback numa UC específica: campo `feedback: false` na UC.

## 8. Testes a fazer depois da configuração

1. Abrir uma UC no telemóvel e no computador › «Dar feedback» › confirmar a UC preenchida.
2. Responder numa janela anónima (sem sessão Google) › confirmar que é aceite.
3. Confirmar a linha nova na folha e o email de notificação.
4. Confirmar que o endereço `…/viewanalytics` não mostra resultados públicos.
