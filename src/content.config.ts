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

/**
 * Texto que a página precisa (títulos, nomes, ...): aceita vazio/null/números vindos do Pages CMS
 * e devolve sempre texto (vazio, se não houver nada), para a compilação nunca falhar.
 */
const texto = z
  .union([z.string(), z.number()])
  .nullish()
  .transform((v) => (v === null || v === undefined ? '' : String(v)));
const textoOu = (omissao: string) =>
  z
    .union([z.string(), z.number()])
    .nullish()
    .transform((v) => (v === null || v === undefined || String(v).trim() === '' ? omissao : String(v)));

/** Número com valor por omissão: aceita vazio/null/texto vindos do Pages CMS. */
const numeroCom = (omissao: number, min = -Infinity, max = Infinity) =>
  z
    .union([z.number(), z.string()])
    .nullish()
    .transform((v) => {
      const n = v === null || v === undefined || v === '' ? NaN : Number(v);
      return Number.isNaN(n) ? omissao : Math.min(max, Math.max(min, n));
    });

/** Sim/não com valor por omissão: aceita vazio/null vindos do Pages CMS. */
const simNao = (omissao: boolean) =>
  z
    .union([z.boolean(), z.string()])
    .nullish()
    .transform((v) => (v === null || v === undefined || v === '' ? omissao : v === true || v === 'true'));

/** Lista opcional: aceita null e devolve sempre uma lista. */
const lista = <T extends z.ZodType>(item: T) =>
  z.preprocess(
    (v) => (Array.isArray(v) ? v.filter((x) => x !== null && x !== undefined && x !== '') : v),
    z
      .array(item)
      .nullish()
      .transform((v) => v ?? []),
  );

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
  titulo: texto,
  descricao: textoOpcional,
  /** Caminho de um ficheiro do site, por exemplo /documentos/.../plano.pdf */
  ficheiro: textoOpcional,
  /** Ligação externa (Canva, Google Drive, Genially, YouTube…) */
  ligacao: textoOpcional,
  tipo: textoOpcional,
  data: dataOpcional,
  autoria: textoOpcional,
  coautoria: z.boolean().nullish().transform((v) => v ?? false),
  etiquetas: lista(texto),
  versao: textoOpcional,
  /** Nota de acesso, por exemplo «Documento anonimizado». */
  acesso: textoOpcional,
});

const ligacao = z.object({ texto: texto, url: texto });
const imagemComAlt = z.object({ imagem: texto, alt: texto, legenda: textoOpcional });
const periodo = z.object({
  periodo: texto,
  titulo: texto,
  instituicao: textoOpcional,
  descricao: textoOpcional,
});

/* ---------- Páginas fixas ---------- */

const home = defineCollection({
  loader: glob({ pattern: 'home.md', base: './conteudos' }),
  schema: z.object({
    saudacao: textoOpcional,
    titulo: texto,
    identificacao: textoOpcional,
    fotografia: textoOpcional,
    fotografiaAlt: textoOpcional,
    botoes: lista(ligacao),
    destaques: lista(
      z.object({
        titulo: texto,
        descricao: textoOpcional,
        ligacao: texto,
        etiqueta: textoOpcional,
      }),
    ),
    numeroPublicacoesRecentes: numeroCom(3, 0, 12),
  }),
});

const sobre = defineCollection({
  loader: glob({ pattern: 'sobre-mim.md', base: './conteudos' }),
  schema: z.object({
    titulo: texto,
    /** Título grande da página (ex.: «Sou a Elsa.»). */
    destaque: textoOpcional,
    /** Linha por baixo do título (ex.: «Professora de História · Mestranda · Eterna aprendiz»). */
    subtitulo: textoOpcional,
    resumo: textoOpcional,
    fotografia: textoOpcional,
    fotografiaAlt: textoOpcional,
    /** «Porque existe este portefólio?» */
    porque: textoOpcional,
    /** «Aquilo em que acredito» (uma palavra ou expressão por item). */
    valores: lista(texto),
    /** «O que me interessa». */
    interesses: lista(texto),
    principios: lista(z.object({ titulo: texto, texto: texto })),
    filosofia: textoOpcional,
    formacao: lista(periodo),
    experiencia: lista(periodo),
    envolvimento: lista(z.object({ titulo: texto, descricao: textoOpcional })),
    competencias: lista(z.object({ area: texto, itens: lista(texto) })),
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
    titulo: texto,
    subtitulo: textoOpcional,
    instituicao: textoOpcional,
  }),
});

/* ---------- Mestrado ---------- */

const esquemaUC = z.object({
  nome: texto,
  ordem: numeroCom(99),
  publicado: simNao(true),
  anoLetivo: textoOpcional,
  docentes: lista(texto),
  ects: numeroOpcional,
  classificacao: textoOpcional.or(z.number().transform(String)),
  mostrarClassificacao: simNao(false),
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
  referencias: lista(texto),
  feedback: simNao(true),
});

const unidades = defineCollection({
  loader: glob({ pattern: '*-semestre/[!_]*.md', base: './conteudos/mestrado/1-ano' }),
  schema: esquemaUC,
});

/** Ficha da unidade curricular do Seminário (mesmo modelo das UC do 1.º ano). */
const seminarioUC = defineCollection({
  loader: glob({ pattern: 'unidade-curricular.md', base: './conteudos/mestrado/2-ano/seminario' }),
  schema: esquemaUC,
});

const seminario = defineCollection({
  loader: glob({ pattern: ['[!_]*.md', '!unidade-curricular.md'], base: './conteudos/mestrado/2-ano/seminario' }),
  schema: z.object({
    titulo: texto,
    data: dataOpcional,
    tipo: textoOpcional,
    descricao: textoOpcional,
    autoria: lista(texto),
    documentos: lista(documento),
    referencias: lista(texto),
    publicado: simNao(true),
  }),
});

const pesContextualizacao = defineCollection({
  loader: glob({ pattern: 'contextualizacao.md', base: './conteudos/mestrado/2-ano/pes' }),
  schema: z.object({
    titulo: texto,
    nucleos: lista(
      z.object({
        escola: texto,
        localidade: textoOpcional,
        anoLetivo: textoOpcional,
        periodoIntervencao: textoOpcional,
        orientacao: lista(texto),
        contexto: textoOpcional,
        turmas: lista(
          z.object({
            designacao: texto,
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
    titulo: texto,
    documento: z.preprocess((v) => (v === '' || v === null ? undefined : v), documento.optional()),
    /** Um plano por núcleo de estágio; aparecem no fim da página. */
    planos: lista(documento),
    planosNota: textoOpcional,
    objetivos: textoOpcional,
    competencias: textoOpcional,
    estrategias: textoOpcional,
    evidencias: lista(documento),
    balancos: lista(z.object({ data: dataOpcional, titulo: texto, texto: texto })),
  }),
});

const pesPratica = defineCollection({
  loader: glob({ pattern: 'pratica-letiva-autonoma.md', base: './conteudos/mestrado/2-ano/pes' }),
  schema: z.object({
    titulo: texto,
    subtitulo: textoOpcional,
    documentos: lista(documento),
    reflexao: textoOpcional,
  }),
});

const pesAtividades = defineCollection({
  loader: glob({ pattern: '[!_]*.md', base: './conteudos/mestrado/2-ano/pes/atividades' }),
  schema: z.object({
    titulo: texto,
    data: dataObrigatoria,
    contexto: textoOpcional,
    descricao: textoOpcional,
    objetivos: textoOpcional,
    destinatarios: textoOpcional,
    materiais: textoOpcional,
    fotografias: lista(imagemComAlt),
    evidencias: lista(documento),
    reflexao: textoOpcional,
    publicado: simNao(true),
  }),
});

/**
 * Regências da Prática Letiva Autónoma (uma entrada por sequência de aulas).
 * A identificação (turma, datas, duração, unidade, AE) vem da aplicação Gestão da PES:
 * em «aulas» indica-se cada aula como «AAAA-MM-DD · turma», por exemplo «2026-10-20 · 11.º G».
 */
/** Data «AAAA-MM-DD» (texto) a partir do que o Pages CMS escrever. */
const diaISO = z
  .union([z.string(), z.date()])
  .nullish()
  .transform((v) => {
    if (v === null || v === undefined || v === '') return undefined;
    if (v instanceof Date) return Number.isNaN(v.getTime()) ? undefined : v.toISOString().slice(0, 10);
    const m = String(v).match(/\d{4}-\d{2}-\d{2}/);
    return m ? m[0] : undefined;
  });

/** Um ou vários textos (o Pages CMS grava um texto ou uma lista). */
const variosTextos = z
  .union([z.string(), z.array(z.union([z.string(), z.null()]))])
  .nullish()
  .transform((v) => (v === null || v === undefined ? [] : Array.isArray(v) ? v : [v]).map((x) => String(x ?? '').trim()).filter(Boolean));

/** Categoria de materiais de uma aula (ex.: «Plano de aula»), com vários ficheiros e ligações. */
const materialAula = documento.omit({ ficheiro: true, ligacao: true }).extend({
  /** Subcategoria livre (ex.: «Fontes»): os anexos com a mesma aparecem juntos. */
  subcategoria: textoOpcional,
  ficheiro: variosTextos,
  ligacao: variosTextos,
});

/** Uma aula de uma turma. Aceita também o formato antigo «AAAA-MM-DD · turma». */
const aulaRegencia = z.preprocess(
  (v) => (typeof v === 'string' ? { data: v } : v),
  z.object({
    data: diaISO,
    titulo: textoOpcional,
    /** Turmas em que a aula foi dada (etiquetas), além da turma da entrada. */
    turmas: lista(texto),
    /** «Realizada» ou «Não realizada». Em branco conta como realizada. */
    estado: textoOpcional,
    descricao: textoOpcional,
    materiais: lista(materialAula),
  }),
);

const pesRegencias = defineCollection({
  loader: glob({ pattern: '[!_]*.md', base: './conteudos/mestrado/2-ano/pes/regencias' }),
  schema: z.object({
    /** Turma (ex.: «11.º G»). */
    titulo: texto,
    aulas: lista(aulaRegencia),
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
    publicado: simNao(true),
  }),
});

/* ---------- Diário de Bordo ---------- */

const diario = defineCollection({
  loader: glob({ pattern: '[!_]*.md', base: './conteudos/diario-de-bordo' }),
  schema: z.object({
    titulo: texto,
    data: dataObrigatoria,
    resumo: textoOpcional,
    categoria: textoOpcional,
    /** Categoria escrita livremente no Pages CMS; substitui a escolhida na lista. */
    categoriaPropria: textoOpcional,
    etiquetas: lista(texto),
    imagem: textoOpcional,
    imagemAlt: textoOpcional,
    publicado: simNao(false),
    destaque: simNao(false),
    observar: textoOpcional,
    interpretar: textoOpcional,
    problematizar: textoOpcional,
    reformular: textoOpcional,
    documentos: lista(documento),
    referencias: lista(texto),
  }).transform((d) => ({ ...d, categoria: d.categoriaPropria?.trim() || d.categoria })),
});

const categorias = defineCollection({
  loader: glob({ pattern: '*.yml', base: './dados/categorias-diario' }),
  schema: z.object({
    nome: texto,
    descricao: textoOpcional,
    ordem: numeroCom(99),
  }),
});

/* ---------- Recursos Digitais ---------- */

const recursos = defineCollection({
  loader: glob({ pattern: '[!_]*.md', base: './conteudos/recursos-digitais' }),
  schema: z.object({
    nome: texto,
    categoria: z.enum(['recurso-educativo', 'ferramenta-gestao']),
    resumo: texto,
    ordem: numeroCom(99),
    publicado: simNao(true),
    destaque: simNao(false),
    capa: textoOpcional,
    capaAlt: textoOpcional,
    finalidade: textoOpcional,
    fundamentacao: textoOpcional,
    destinatarios: textoOpcional,
    funcionalidades: lista(texto),
    imagens: lista(imagemComAlt),
    documentacao: lista(documento),
    ligacoes: lista(ligacao),
    estado: textoOpcional,
    versao: textoOpcional,
    /** Integração futura das aplicações: pendente | ligacao | incorporada */
    integracao: z
      .object({
        modo: z.preprocess((v) => (v === '' || v === null ? undefined : v), z.enum(['pendente', 'ligacao', 'incorporada']).default('pendente')),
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
    nomeSite: texto,
    nome: texto,
    identificacao: texto,
    descricao: texto,
    localidade: textoOpcional,
    anoDireitos: textoOpcional,
    direitos: textoOpcional,
    repositorio: textoOpcional,
    mostrarRepositorio: simNao(false),
    imagemPartilha: textoOpcional,
  }),
});

const contactos = defineCollection({
  loader: glob({ pattern: 'contactos.yml', base: './dados' }),
  schema: z.object({
    email: textoOpcional,
    mostrarEmail: simNao(true),
    linkedin: textoOpcional,
    curriculo: textoOpcional,
    localidade: textoOpcional,
  }),
});

const feedback = defineCollection({
  loader: glob({ pattern: 'feedback.yml', base: './dados' }),
  schema: z.object({
    ativo: simNao(false),
    urlFormulario: textoOpcional,
    campoUnidadeCurricular: textoOpcional,
    campoTrabalho: textoOpcional,
    modo: z.preprocess((v) => (v === '' || v === null ? undefined : v), z.enum(['botao', 'incorporado']).default('botao')),
    titulo: textoOu('A sua perspetiva é importante.'),
    texto: textoOpcional,
    alturaIncorporado: numeroCom(1400),
  }),
});

export const collections = {
  home,
  sobre,
  apresentacoes,
  unidades,
  seminarioUC,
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
