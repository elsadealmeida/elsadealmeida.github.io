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

## 3. Indicadores da PES (dashboard do portefólio)

A página *Gestão e registo da PES* lê `dados/pes.json` durante a compilação. O formato está em
`modelos/pes-exemplo.json` (valores fictícios, só para referência):

| Chave | Conteúdo |
|---|---|
| `publicar` | `true` para mostrar; `false` mostra o estado vazio |
| `fonte`, `atualizadoEm` | Origem e data da exportação |
| `indicadores[]` | `rotulo`, `valor`, `unidade`, `formato` (`numero` · `minutos` · `percentagem`) |
| `progresso[]` | `rotulo`, `valor`, `meta`, `unidade`, `formato` |
| `distribuicao` | `titulo`, `unidade`, `series[]` de `{ rotulo, valor }` |
| `notas` | Texto livre |

**Só dados agregados.** Nunca nomes, números ou avaliações individuais de alunos.

### Adaptar a exportação real

Se a aplicação exportar outro formato JSON, não é preciso alterar a exportação: basta ajustar a função
`converterExportacao()` em `src/utils/pes.ts` (único ponto de adaptação). Entradas inválidas são ignoradas e
listadas como aviso durante a compilação — nunca são inventados valores.

### Fluxo recomendado

1. Na aplicação, exportar os indicadores agregados (JSON).
2. Substituir `dados/pes.json` (GitHub › *Add file › Upload files*, ou Pages CMS › *Indicadores da PES*).
3. Confirmar `publicar: true`. A publicação é automática.

Uma automatização futura (ex.: a aplicação a fazer *commit* do JSON via GitHub Actions) é possível, mas exigiria
um token e não foi implementada, de acordo com o caderno de encargos.
