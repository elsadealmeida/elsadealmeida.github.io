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
  [/históri/i, 'ampulheta'],
];

export function iconeTema(texto?: string | null): string | undefined {
  if (!texto) return undefined;
  return regras.find(([r]) => r.test(texto))?.[1];
}
