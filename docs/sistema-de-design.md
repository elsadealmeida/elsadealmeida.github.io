# Sistema de design

Todos os valores visuais estão centralizados em **`src/styles/tokens.css`**. Alterar uma cor ou um
tipo de letra nesse ficheiro altera o site inteiro. Os estilos partilhados estão em `src/styles/global.css`.

## Princípios (transpostos da referência visual)

A referência indicada (autismworks.online) foi analisada quanto a *princípios*, não copiada: fundo de papel
quente, contornos negros de 2 px, cantos generosamente arredondados, botões em pílula, cartões que se elevam
ao passar o cursor com uma sombra sólida deslocada, menu em letra monoespaçada maiúscula e acentos pastel.
A identidade própria acrescenta uma **linha cronológica** (pontos ligados por uma linha) como motivo
gráfico da História, e uma tipografia editorial.

## Tipografia (servida pelo próprio site, sem pedidos a terceiros)

| Uso | Tipo de letra | Porquê |
|---|---|---|
| Títulos | Fraunces 600 | Serifada editorial, evoca livros e arquivos |
| Texto | Atkinson Hyperlegible Next | Desenhada para máxima legibilidade (baixa visão) |
| Metadados, menu, datas | IBM Plex Mono | Registo de «ficha de arquivo» |

Escala fluida (`clamp`) de `--texto-xs` (13 px) a `--titulo-display`. Texto corrido 17 px, altura de linha 1,65,
largura de leitura máxima 68 caracteres.

## Cor

| Token | Valor | Uso | Contraste |
|---|---|---|---|
| `--cor-papel` | `#fbf8f1` | Fundo | — |
| `--cor-tinta` | `#1c1a17` | Títulos, contornos, botão principal | 16,4:1 |
| `--cor-texto` | `#34312c` | Texto corrido | 12,2:1 |
| `--cor-texto-suave` | `#5c564d` | Texto secundário | 6,8:1 |
| `--cor-salvia` | `#c4dcc0` | Mestrado / 1.º ano | tinta 11,9:1 |
| `--cor-ceu` | `#c2dfeb` | 2.º ano, Sobre mim | tinta 12,4:1 |
| `--cor-terracota` | `#f3c4a2` | Diário de Bordo | tinta 10,9:1 |
| `--cor-lavanda` | `#dcd3f0` | Recursos Digitais | tinta 12,1:1 |
| `--cor-amarelo` | `#f6e2a1` | Destaques | tinta 13,5:1 |
| `--cor-areia` | `#efe5d0` | Neutro quente, documentos | — |
| `--cor-salvia-forte` | `#2b6340` | Ligações, barras de dados | 6,7:1 |
| `--cor-foco` | `#1d5672` | Anel de foco | 7,5:1 |

Os acentos pastel são **sempre** usados como fundo com texto em `--cor-tinta`; nunca como cor de texto.
Verificação: `node ferramentas/verificar-contraste.mjs` (todos os pares ≥ 4,5:1; elementos não textuais ≥ 3:1).

## Espaçamento, forma e movimento

- Espaçamento `--e-1` (4 px) a `--e-9` (112 px); largura máxima 1200 px.
- Raios: 12 / 20 / 30 px e pílula. Contorno `--contorno` (2 px tinta).
- Sombras sólidas `--sombra-bloco` (6 px) e `--sombra-bloco-s` (3 px).
- Transições de 0,25 s; com «reduzir movimento» ativo no sistema, todas são desligadas.

## Componentes (`src/components/`)

| Componente | Função |
|---|---|
| `Cabecalho` | Identidade, menu de 4 entradas, submenu Mestrado (clique/Enter, Escape), menu móvel, pesquisa |
| `Rodape` | Contactos, ligações secundárias, direitos |
| `Migalhas` | Breadcrumbs + dados estruturados |
| `CartaoUC` | Cartão de UC com resumo/classificação ao *hover*, foco por teclado e visível em ecrãs tácteis |
| `CartaoPublicacao`, `CartaoRecurso` | Cartões do Diário e dos Recursos |
| `ListaDocumentos` | Documentos com formato, tamanho, autoria, consultar/descarregar, pré-visualização de PDF e ecrã inteiro |
| `Feedback` | Integração do Google Forms (botão ou incorporado), invisível se não configurado |
| `PainelPES` | Indicadores agregados da PES, metas, gráfico de barras com tabela alternativa |
| `EstadoVazio`, `Prosa`, `Cronologia`, `Icone` | Utilitários |

Classes utilitárias principais: `.botao` (`--primario`, `--acento`, `--fantasma`, `--pequeno`), `.cartao`
(`--interativo`, variantes de cor), `.etiqueta`, `.aviso` (`--info`, `--erro`, `--sucesso`), `.seccao`
(`--alternada`, `--compacta`), `.grelha` (`--2`, `--4`), `.prosa`, `.sr-only`.

## Modelos de página (`src/layouts/`)

- `Base` — documento HTML, metadados, SEO, ligação «Saltar para o conteúdo».
- `PaginaInterna` — cabeçalho de página com breadcrumbs, sobretítulo, título, introdução e cor de acento.
