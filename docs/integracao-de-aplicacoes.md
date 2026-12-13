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
| `ferramentas/preparar-app-pes.mjs` | Gera `public/aplicacoes/gestao-pes/index.html` a partir do original: bibliotecas e tipos de letra locais, modo só leitura, botões de criação ocultos, formulários desativados. Corre antes de `astro dev` e `astro build` |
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

Tudo o que está na cópia fica **público**. Durante a compilação, sequências como «aluno/aluna/alunos/alunas/
estudante(s)» seguidas de nomes próprios são substituídas por «[nome omitido]» (sumários, atividades e histórico),
e o número de omissões aparece no registo da compilação. Esta omissão é uma rede de segurança, não uma garantia:
nomes escritos noutro formato (ex.: «a Maria apresentou») não são detetados. Antes de exportar, confirme que os
registos não contêm dados de alunos (nomes, avaliações individuais, saúde, disciplina).

O modo só leitura protege a **interface**, não os dados: quem abrir `dados.json` vê o conteúdo integral (já com
as omissões). Nunca publicar dados que devam ser privados.

### Atualizar a própria aplicação

Se a aplicação original mudar, substituir `aplicacoes/gestao-pes/original.html` pela nova versão e compilar.
Se algum ajuste deixar de corresponder, a ferramenta mostra um aviso (a injeção do modo de consulta é obrigatória
e, se falhar, a compilação para).

Uma automatização futura (ex.: a aplicação a fazer *commit* do JSON via GitHub Actions) é possível, mas exigiria
um token e não foi implementada, de acordo com o caderno de encargos.
