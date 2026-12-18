/**
 * Escolhe um ícone (ver Icone.astro) a partir do texto de um tema, interesse,
 * categoria ou projeto. Devolve undefined quando nenhum se aplica.
 * A ordem importa: as regras mais específicas vêm primeiro.
 */
const regras: [RegExp, string][] = [
  [/neuroeduca|neurociênc|neurolog/i, 'cerebro'],
  [/neurodivers/i, 'neurodiversidade'],
  [/dislex/i, 'dislexia'],
  [/phda|tdah|défice de atenção/i, 'phda'],
  [/neuro/i, 'cerebro'],
  [/inclus|necessidades educativas|\bnee\b|acessib/i, 'inclusao'],
  [/avalia|feedback/i, 'feedback'],
  [/inov norte|desenvolvimento profissional|formação de professores/i, 'crescimento'],
  [/inova|recursos|apps for good|digital/i, 'lampada'],
  [/investiga/i, 'pesquisa'],
  [/reflex/i, 'reflexao'],
  [/observa/i, 'olho'],
  [/planifica/i, 'calendario'],
  [/conselho|colabora/i, 'grupo'],
  [/voluntari/i, 'coracao'],
  [/prática/i, 'apresentacao'],
  [/intervenção didática/i, 'apresentacao'],
  [/históri/i, 'ampulheta'],
];

export function iconeTema(texto?: string | null): string | undefined {
  if (!texto) return undefined;
  return regras.find(([r]) => r.test(texto))?.[1];
}
// Cor temática do Diário, independente do ícone. Mantém a paleta do portefólio.
const coresDiario: Record<string, string> = {
  'avaliação das aprendizagens': 'terracota',
  'didática da história': 'ceu',
  'formação de professores': 'lavanda',
  'prática docente': 'salvia',
  'observação da prática pedagógica': 'areia',
  'planificação e prática pedagógica': 'amarelo',
  'intervenção didática': 'rosa',
};

export function corCategoriaDiario(nome?: string | null): string {
  const categoria = nome?.trim().toLocaleLowerCase('pt') ?? '';
  if (!categoria) return 'areia';
  if (Object.prototype.hasOwnProperty.call(coresDiario, categoria)) return coresDiario[categoria] ?? 'areia';
  // Novas categorias conservam uma cor estável, mesmo que a lista mude de ordem.
  const paleta = ['salvia', 'ceu', 'areia', 'terracota', 'lavanda', 'amarelo', 'rosa'];
  let chave = 0;
  for (const letra of categoria) chave = (chave * 31 + letra.charCodeAt(0)) >>> 0;
  return paleta[chave % paleta.length] ?? 'areia';
}
