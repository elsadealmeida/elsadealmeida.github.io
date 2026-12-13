/** Verifica o contraste (WCAG 2.2) dos pares de cores do sistema de design. Uso: node ferramentas/verificar-contraste.mjs */
const hex = (h) => h.match(/\w\w/g).map((x) => parseInt(x, 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
const L = (h) => { const [r, g, b] = hex(h.replace('#', '')); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const cr = (a, b) => { const [x, y] = [L(a), L(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const pares = [
  ['texto/papel', '#34312c', '#fbf8f1', 4.5], ['texto-suave/papel', '#5c564d', '#fbf8f1', 4.5],
  ['texto-suave/papel-escuro', '#5c564d', '#f3eee2', 4.5], ['tinta/salvia', '#1c1a17', '#c4dcc0', 4.5],
  ['tinta/ceu', '#1c1a17', '#c2dfeb', 4.5], ['tinta/terracota', '#1c1a17', '#f3c4a2', 4.5],
  ['tinta/lavanda', '#1c1a17', '#dcd3f0', 4.5], ['tinta/amarelo', '#1c1a17', '#f6e2a1', 4.5],
  ['texto/salvia', '#34312c', '#c4dcc0', 4.5], ['texto/terracota', '#34312c', '#f3c4a2', 4.5],
  ['salvia-forte/papel', '#2b6340', '#fbf8f1', 4.5], ['ceu-forte/papel', '#1d5672', '#fbf8f1', 4.5],
  ['terracota-forte/papel', '#8f4118', '#fbf8f1', 4.5], ['lavanda-forte/papel', '#54408a', '#fbf8f1', 4.5],
  ['papel/tinta (rodapé)', '#fbf8f1', '#1c1a17', 4.5], ['foco/papel (não-texto)', '#1d5672', '#fbf8f1', 3],
  ['linha (tinta)/papel (não-texto)', '#1c1a17', '#fbf8f1', 3], ['salvia-forte/superficie', '#2b6340', '#ffffff', 4.5],
];
for (const [n, a, b, min] of pares) { const r = cr(a, b); console.log((r >= min ? 'OK   ' : 'FALHA'), n.padEnd(34), r.toFixed(2)); }
