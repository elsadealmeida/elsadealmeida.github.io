/**
 * Esquemas das coleções de conteúdos.
 *
 * Cada coleção lê ficheiros Markdown/YAML das pastas `conteudos/` e `dados/`.
 * Os esquemas validam os conteúdos durante a compilação: se faltar um campo
 * obrigatório ou um valor tiver o formato errado, a publicação é interrompida
 * com uma mensagem a indicar o ficheiro e o campo em causa.
 *
 * Os mesmos campos estão configurados no Pages CMS (ficheiro `.pages.yml`).
 * Se acrescentar um campo aqui, acrescente-o também no `.pages.yml`.
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/* ---------- Blocos reutilizáveis ---------- */

/**
 * Texto opcional: aceita vazio/null vindos do Pages CMS e converte-os em `undefined`.
 * Aceita também números (o Pages CMS grava valores como 2026 ou 1.0 sem aspas) e converte-os em texto.
 */
const textoOpcional = z
  .union([z.string(), z.number()])
  .nullish()
  .transform((v) => (v === null || v === undefined || String(v).trim() === '' ? undefined : String(v)));

const numeroOpcional = z
  .union([z.number(), z.string()])
  .nullish()
  .transform((v) => (v === null || v === undefined || v === '' ? undefined : Number(v)));

/** Lista opcional: aceita null e devolve sempre uma lista. */
const lista = <T extends z.ZodType>(item: T) =>
  z
    .array(item)
    .nullish()
    .transform((v) => v ?? []);

/** Datas: aceita 2026-11-04, 2026-11-04T10:00 ou objetos Date. */
const dataOpcional = z
  .union([z.string(), z.date()])
  .nullish()
  .transform((v) => {
    if (v === null || v === undefined || v === '') return undefined;
    const d = v instanceof Date ? v : new Date(v);
    return Number.isNaN(d.getTime()) ? undefined : d;
  });

const dataObrigatoria = z.union([z.string(), z.date()]).transform((v, ctx) => {
  const d = v instanceof Date ? v : new Date(v);
  if (Number.isNaN(d.getTime())) {
    ctx.addIssue({ code: 'custom', message: 'Data inválida. Use o formato AAAA-MM-DD.' });
    return z.NEVER;
  }
  return d;
});

/** Documento, apresentação ou ligação associados a um conteúdo. */
export const documento = z.object({
  titulo: z.string(),
  descricao: textoOpcional,
  /** Caminho de um ficheiro do site, por exemplo /documentos/.../plano.pdf */
  ficheiro: textoOpcional,
  /** Ligação externa (Canva, Google Drive, Genially, YouTube…) */
  ligacao: textoOpcional,
  tipo: textoOpcional,
  data: dataOpcional,
  autoria: textoOpcional,
  coautoria: z.boolean().nullish().transform((v) => v ?? false),
  etiquetas: lista(z.string()),
  versao: textoOpcional,
  /** Nota de acesso, por exemplo «Documento anonimizado». */
  acesso: textoOpcional,
});

const ligacao = z.object({ texto: z.string(), url: z.string() });
const imagemComAlt = z.object({ imagem: z.string(), alt: z.string(), legenda: textoOpcional });
const periodo = z.object({
  periodo: z.string(),
  titulo: z.string(),
  instituicao: textoOpcional,
  descricao: textoOpcional,
});

/* ---------- Páginas fixas ---------- */

const home = defineCollection({
  loader: glob({ pattern: 'home.md', base: './conteudos' }),
  schema: z.object({
    saudacao: textoOpcional,
    titulo: z.string(),
    identificacao: textoOpcional,
    fotografia: textoOpcional,
    fotografiaAlt: textoOpcional,
    botoes: lista(ligacao),
    destaques: lista(
      z.object({
        titulo: z.string(),
        descricao: textoOpcional,
        ligacao: z.string(),
        etiqueta: textoOpcional,
      }),
    ),
    numeroPublicacoesRecentes: z.number().int().min(0).max(12).default(3),
  }),
});

const sobre = defineCollection({
  loader: glob({ pattern: 'sobre-mim.md', base: './conteudos' }),
  schema: z.object({
    titulo: z.string(),
    resumo: textoOpcional,
    fotografia: textoOpcional,
    fotografiaAlt: textoOpcional,
    principios: lista(z.object({ titulo: z.string(), texto: z.string() })),
    filosofia: textoOpcional,
    formacao: lista(periodo),
    experiencia: lista(periodo),
    envolvimento: lista(z.object({ titulo: z.string(), descricao: textoOpcional })),
    competencias: lista(z.object({ area: z.string(), itens: lista(z.string()) })),
  }),
});

/** Textos de apresentação das secções (Mestrado, 1.º ano, Diário de Bordo…). */
const apresentacoes = defineCollection({
  loader: glob({
    pattern: '**/_apresentacao.md',
    base: './conteudos',
    generateId: ({ entry }) => entry.replace(/\/?_apresentacao\.md$/, '') || 'raiz',
  }),
  schema: z.object({
    titulo: z.string(),
    subtitulo: textoOpcional,
    instituicao: textoOpcional,
  }),
});

/* ---------- Mestrado ---------- */

const unidades = defineCollection({
  loader: glob({ pattern: '*-semestre/[!_]*.md', base: './conteudos/mestrado/1-ano' }),
  schema: z.object({
    nome: z.string(),
    ordem: z.number().default(99),
    publicado: z.boolean().default(true),
    anoLetivo: textoOpcional,
    docentes: lista(z.string()),
    ects: numeroOpcional,
    classificacao: textoOpcional.or(z.number().transform(String)),
    mostrarClassificacao: z.boolean().default(false),
    resumo: textoOpcional,
    imagem: textoOpcional,
    imagemAlt: textoOpcional,
    legendaImagem: textoOpcional,
    objetivos: textoOpcional,
    conteudos: textoOpcional,
    competencias: textoOpcional,
    trabalhos: lista(documento),
    ligacoes: lista(ligacao),
    reflexao: textoOpcional,
    contributo: textoOpcional,
    referencias: lista(z.string()),
    feedback: z.boolean().default(true),
  }),
});

const seminario = defineCollection({
  loader: glob({ pattern: '[!_]*.md', base: './conteudos/mestrado/2-ano/seminario' }),
  schema: z.object({
    titulo: z.string(),
    data: dataOpcional,
    tipo: textoOpcional,
    descricao: textoOpcional,
    autoria: lista(z.string()),
    documentos: lista(documento),
    referencias: lista(z.string()),
    publicado: z.boolean().default(true),
  }),
});

const pesContextualizacao = defineCollection({
  loader: glob({ pattern: 'contextualizacao.md', base: './conteudos/mestrado/2-ano/pes' }),
  schema: z.object({
    titulo: z.string(),
    nucleos: lista(
      z.object({
        escola: z.string(),
        localidade: textoOpcional,
        anoLetivo: textoOpcional,
        periodoIntervencao: textoOpcional,
        orientacao: lista(z.string()),
        contexto: textoOpcional,
        turmas: lista(
          z.object({
            designacao: z.string(),
            disciplina: textoOpcional,
            caracterizacao: textoOpcional,
          }),
        ),
      }),
    ),
    enquadramento: textoOpcional,
  }),
});

const pesPlano = defineCollection({
  loader: glob({ pattern: 'plano-de-formacao.md', base: './conteudos/mestrado/2-ano/pes' }),
  schema: z.object({
    titulo: z.string(),
    documento: textoOpcional,
    objetivos: textoOpcional,
    competencias: textoOpcional,
    estrategias: textoOpcional,
    evidencias: lista(documento),
    balancos: lista(z.object({ data: dataOpcional, titulo: z.string(), texto: z.string() })),
  }),
});

const pesPratica = defineCollection({
  loader: glob({ pattern: 'pratica-letiva-autonoma.md', base: './conteudos/mestrado/2-ano/pes' }),
  schema: z.object({
    titulo: z.string(),
    subtitulo: textoOpcional,
    documentos: lista(documento),
    reflexao: textoOpcional,
  }),
});

const pesAtividades = defineCollection({
  loader: glob({ pattern: '[!_]*.md', base: './conteudos/mestrado/2-ano/pes/atividades' }),
  schema: z.object({
    titulo: z.string(),
    data: dataObrigatoria,
    contexto: textoOpcional,
    descricao: textoOpcional,
    objetivos: textoOpcional,
    destinatarios: textoOpcional,
    materiais: textoOpcional,
    fotografias: lista(imagemComAlt),
    evidencias: lista(documento),
    reflexao: textoOpcional,
    publicado: z.boolean().default(true),
  }),
});

/**
 * Regências da Prática Letiva Autónoma (uma entrada por sequência de aulas).
 * A identificação (turma, datas, duração, unidade, AE) vem da aplicação Gestão da PES:
 * em «aulas» indica-se cada aula como «AAAA-MM-DD · turma», por exemplo «2026-10-20 · 11.º G».
 */
const pesRegencias = defineCollection({
  loader: glob({ pattern: '[!_]*.md', base: './conteudos/mestrado/2-ano/pes/regencias' }),
  schema: z.object({
    titulo: z.string(),
    aulas: lista(z.string()),
    tema: textoOpcional,
    subtema: textoOpcional,
    plano: lista(documento),
    materiais: lista(documento),
    referencias: textoOpcional,
    evidencias: lista(imagemComAlt),
    aconteceu: textoOpcional,
    heteroavaliacao: textoOpcional,
    muda: textoOpcional,
    notaTurmas: textoOpcional,
    publicado: z.boolean().default(true),
  }),
});

/* ---------- Diário de Bordo ---------- */

const diario = defineCollection({
  loader: glob({ pattern: '[!_]*.md', base: './conteudos/diario-de-bordo' }),
  schema: z.object({
    titulo: z.string(),
    data: dataObrigatoria,
    resumo: textoOpcional,
    categoria: textoOpcional,
    etiquetas: lista(z.string()),
    imagem: textoOpcional,
    imagemAlt: textoOpcional,
    publicado: z.boolean().default(false),
    destaque: z.boolean().default(false),
    observar: textoOpcional,
    interpretar: textoOpcional,
    problematizar: textoOpcional,
    reformular: textoOpcional,
    documentos: lista(documento),
    referencias: lista(z.string()),
  }),
});

const categorias = defineCollection({
  loader: glob({ pattern: '*.yml', base: './dados/categorias-diario' }),
  schema: z.object({
    nome: z.string(),
    descricao: textoOpcional,
    ordem: z.number().default(99),
  }),
});

/* ---------- Recursos Digitais ---------- */

const recursos = defineCollection({
  loader: glob({ pattern: '[!_]*.md', base: './conteudos/recursos-digitais' }),
  schema: z.object({
    nome: z.string(),
    categoria: z.enum(['recurso-educativo', 'ferramenta-gestao']),
    resumo: z.string(),
    ordem: z.number().default(99),
    publicado: z.boolean().default(true),
    destaque: z.boolean().default(false),
    capa: textoOpcional,
    capaAlt: textoOpcional,
    finalidade: textoOpcional,
    fundamentacao: textoOpcional,
    destinatarios: textoOpcional,
    funcionalidades: lista(z.string()),
    imagens: lista(imagemComAlt),
    documentacao: lista(documento),
    ligacoes: lista(ligacao),
    estado: textoOpcional,
    versao: textoOpcional,
    /** Integração futura das aplicações: pendente | ligacao | incorporada */
    integracao: z
      .object({
        modo: z.enum(['pendente', 'ligacao', 'incorporada']).default('pendente'),
        url: textoOpcional,
        altura: numeroOpcional,
      })
      .nullish()
      .transform((v) => v ?? { modo: 'pendente' as const, url: undefined, altura: undefined }),
  }),
});

/* ---------- Dados ---------- */

const configuracao = defineCollection({
  loader: glob({ pattern: 'configuracao-site.yml', base: './dados' }),
  schema: z.object({
    nomeSite: z.string(),
    nome: z.string(),
    identificacao: z.string(),
    descricao: z.string(),
    localidade: textoOpcional,
    anoDireitos: textoOpcional,
    direitos: textoOpcional,
    repositorio: textoOpcional,
    mostrarRepositorio: z.boolean().default(false),
    imagemPartilha: textoOpcional,
  }),
});

const contactos = defineCollection({
  loader: glob({ pattern: 'contactos.yml', base: './dados' }),
  schema: z.object({
    email: textoOpcional,
    mostrarEmail: z.boolean().default(true),
    linkedin: textoOpcional,
    curriculo: textoOpcional,
    localidade: textoOpcional,
  }),
});

const feedback = defineCollection({
  loader: glob({ pattern: 'feedback.yml', base: './dados' }),
  schema: z.object({
    ativo: z.boolean().default(false),
    urlFormulario: textoOpcional,
    campoUnidadeCurricular: textoOpcional,
    campoTrabalho: textoOpcional,
    modo: z.enum(['botao', 'incorporado']).default('botao'),
    titulo: z.string().default('A sua perspetiva é importante.'),
    texto: textoOpcional,
    alturaIncorporado: z.number().default(1400),
  }),
});

export const collections = {
  home,
  sobre,
  apresentacoes,
  unidades,
  seminario,
  pesContextualizacao,
  pesPlano,
  pesPratica,
  pesAtividades,
  pesRegencias,
  diario,
  categorias,
  recursos,
  configuracao,
  contactos,
  feedback,
};
