# Relatório de migração Wix → Astro

## 1. Síntese

Todo o conteúdo textual e documental **público** do site Wix foi transferido para ficheiros Markdown/YAML
no repositório, **sem alteração do texto original**, e os documentos foram preservados no formato original.
O site Wix **não foi alterado, desativado nem eliminado**. A desativação depende de validação expressa da proprietária.

## 2. Transferido

- Home, Sobre mim, apresentações do Mestrado, 1.º Ano, 2.º Ano, PES, Diário e Recursos digitais.
- 11 unidades curriculares: docentes, legendas das imagens, enquadramento, reflexão, trabalhos e descrições.
- 23 documentos e o currículo em PDF.
- PES: escola, contexto, 4 turmas (sem dados de alunos), síntese das regências e 2 regências.
- 2 recursos digitais com códigos QR e ligações externas.

## 3. Decisões editoriais (a validar)

| # | Decisão | Motivo |
|---|---|---|
| 1 | Títulos Wix «Formação Acadêmica» (repetido duas vezes) passaram a «Formação académica» e «Experiência profissional». | O segundo título no Wix referia-se à experiência; grafia em português europeu. |
| 2 | Formulário de contacto substituído por ligação de email. | Sem backend e sem Formspree. |
| 3 | Texto de apresentação da página Mestrado e subtítulo do Seminário redigidos a partir da estrutura do caderno de encargos. | Não existiam no Wix. **Rever.** |
| 4 | Ano letivo «2025/2026» atribuído às UC do 1.º ano. | Inferido (PES em 2026/2027). **Confirmar.** |
| 5 | Textos alternativos das imagens redigidos de novo. | Não existiam no Wix. |
| 6 | Resumos dos cartões das UC: primeira frase do enquadramento. | Para o efeito de *hover*. Editáveis no campo `resumo`. |
| 7 | Destaques da Home: Problemáticas Históricas e História em Clipes. | Escolha editorial; editável. |
| 8 | Gralhas do original mantidas (ex.: «ospressupostos», «ensino.A análise» em Perspetivas em Educação Histórica). | Preservação literal; corrigir se desejar. |
| 9 | Trabalhos de grupo de AEDH marcados como coautoria («Grupo I»). | Para identificar a coautoria. |

## 4. Ainda dependente do Wix

- Respostas dos formulários Wix (contacto e comentários das UC): exportar antes de desativar.
- Página «Documentos reservados aos professores» (protegida): conteúdo não acedido; decidir o destino com a proprietária, **fora do repositório público**.

## 5. Ações manuais necessárias

1. Criar o repositório GitHub e ativar o GitHub Pages (ver README).
2. Criar o formulário Google (script em `ferramentas/criar-formulario-feedback.gs`) e preencher `dados/feedback.yml`.
3. Autorizar o Pages CMS no repositório.
4. Rever as decisões 3, 4 e 8.
5. Substituir a ligação de **edição** do Canva (Banda Desenhada Digital) por uma ligação de visualização.
6. Acrescentar classificações/ECTS, se desejar publicá-los.
7. Exportar respostas do Wix e, só depois da validação, decidir sobre o Wix.

## 6. Privacidade

- Nenhum dado de alunos foi migrado (as turmas surgem apenas com designação e caracterização genérica do original).
- A página protegida não foi acedida.
- A terceira referência (site Wix protegido por palavra-passe) **não foi consultada** — o seu domínio não está acessível a partir do ambiente de desenvolvimento — e a palavra-passe **não foi registada** em nenhum ficheiro.
- Direitos de imagem: as reproduções de obras de arte (Picasso, Magritte, Norah Borges, entre outras) podem estar protegidas por direitos de autor; recomenda-se confirmar o enquadramento de uso educativo ou substituí-las.
