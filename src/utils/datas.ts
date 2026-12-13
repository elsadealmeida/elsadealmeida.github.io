const fmtLonga = new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const fmtCurta = new Intl.DateTimeFormat('pt-PT', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });

export const dataLonga = (d?: Date) => (d ? fmtLonga.format(d) : '');
export const dataCurta = (d?: Date) => (d ? fmtCurta.format(d) : '');
export const dataISO = (d?: Date) => (d ? d.toISOString().slice(0, 10) : '');
