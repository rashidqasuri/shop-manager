import { Share } from '@capacitor/share';
import { DENOMS, dateKey, fmt, longDate, pt, sum, useShop, type Calc, type Report, type State } from '../state';
import { BackHeader, Footer, Title } from '../ui';

/** Snapshot of the whole day, taken at the moment the day is closed. */
export function buildReport(s: State, c: Calc, who: string, at: string, keep: number, reason: string | null): Report {
  const items = new Map<string, { qty: number; amt: number }>();
  for (const sale of s.sales) {
    const lines = sale.lines?.length ? sale.lines : [{ name: 'Other sales', qty: sale.items, price: sale.total / Math.max(1, sale.items) }];
    for (const l of lines) { const e = items.get(l.name) ?? { qty: 0, amt: 0 }; e.qty += l.qty; e.amt += l.qty * l.price; items.set(l.name, e); }
  }
  const people = new Map<string, { count: number; amt: number }>();
  for (const sale of s.sales) { const k = sale.by || '—'; const e = people.get(k) ?? { count: 0, amt: 0 }; e.count++; e.amt += sale.total; people.set(k, e); }
  return {
    id: dateKey() + '-' + Date.now(), date: longDate(), store: s.storeName, closedAt: at, closedBy: who,
    salesCount: s.sales.length, salesTotal: c.salesTotal, cash: c.cashSales, card: c.cardSales, jazz: c.jazz, easy: c.easy,
    byItem: [...items].map(([name, v]) => ({ name, ...v })).sort((a, b) => b.amt - a.amt),
    byPerson: [...people].map(([name, v]) => ({ name, ...v })),
    expenses: s.expenses.map(e => ({ note: e.note, cat: e.cat, amt: e.amt, drawer: e.drawer })), expTotal: c.allExp, cashExp: c.cashExp,
    supplierCash: c.poCash, supplierBank: sum(s.pos.filter(o => o.paidVia === 'Bank' && o.paidAt).map(o => o.total)),
    float: c.float, expected: c.expected, counted: c.counted, variance: c.variance, reason,
    notes: DENOMS.map(d => ({ d, n: s.counts[d] || 0 })).filter(x => x.n > 0),
    bankGot: Number(s.digital.bank) || 0, jazzGot: Number(s.digital.jazz) || 0, easyGot: Number(s.digital.easy) || 0, digVar: c.digVar,
    keep, deposit: c.counted - keep,
  };
}

const diff = (d: number, zero: string) => d === 0 ? zero : (d < 0 ? 'Short ' : 'Over ') + fmt(Math.abs(d));

/** Plain text for WhatsApp / SMS. */
export function reportText(r: Report) {
  const L: string[] = [];
  const row = (a: string, b: string) => L.push(a + ': ' + b);
  L.push('*' + r.store + '*', '*Closing Report* · ' + r.date, 'Closed ' + pt(r.closedAt) + ' by ' + r.closedBy, '');
  L.push('*SALES* (' + r.salesCount + ')');
  row('Total', fmt(r.salesTotal)); row('Cash', fmt(r.cash)); row('Card / Bank', fmt(r.card)); row('JazzCash', fmt(r.jazz)); row('Easypaisa', fmt(r.easy));
  if (r.byItem.length) { L.push('', '*ITEMS*'); r.byItem.forEach(i => L.push(i.name + ' ×' + i.qty + ' = ' + fmt(i.amt))); }
  if (r.byPerson.length > 1) { L.push('', '*BY PERSON*'); r.byPerson.forEach(p => L.push(p.name + ': ' + p.count + ' sales, ' + fmt(p.amt))); }
  L.push('', '*EXPENSES* ' + fmt(r.expTotal));
  r.expenses.forEach(e => L.push(e.note + ' (' + e.cat + ', ' + (e.drawer ? 'cash' : 'bank') + ') ' + fmt(e.amt)));
  if (r.supplierCash || r.supplierBank) row('Supplier payments', fmt(r.supplierCash) + ' cash, ' + fmt(r.supplierBank) + ' bank');
  L.push('', '*CASH DRAWER*');
  row('Opening cash', fmt(r.float)); row('Expected', fmt(r.expected)); row('Counted', fmt(r.counted)); row('Cash', diff(r.variance, 'Balanced'));
  row('Bank & wallets', diff(r.digVar, 'Matched'));
  if (r.reason) row('Reason', r.reason);
  row('Take to bank', fmt(r.deposit)); row('Float for tomorrow', fmt(r.keep));
  return L.join('\n');
}

export async function shareReport(r: Report, flash: (m: string) => void) {
  const text = reportText(r);
  try { await Share.share({ title: 'Closing report ' + r.date, text, dialogTitle: 'Share closing report' }); return; } catch { /* not available or cancelled */ }
  try { await navigator.clipboard.writeText(text); flash('Report copied · paste it in WhatsApp'); } catch { flash('Could not share on this device'); }
}

/* ───── screen pieces ───── */
const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', padding: '12px 18px 6px' }}>
    <span className="kicker" style={{ display: 'block', paddingBottom: 4 }}>{title}</span>
    {children}
  </div>
);
const Line = ({ a, b, fg, strong }: { a: React.ReactNode; b: React.ReactNode; fg?: string; strong?: boolean }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '8px 0', borderBottom: '1px solid var(--color-divider)', fontSize: 14 }}>
    <span className={strong ? undefined : 'muted'} style={{ fontWeight: strong ? 700 : 400 }}>{a}</span>
    <span style={{ fontWeight: 700, color: fg ?? 'var(--color-text)', textAlign: 'right' }}>{b}</span>
  </div>
);
const tone = (d: number) => d === 0 ? 'var(--color-accent-2-800)' : 'var(--color-accent-800)';

export function ReportScreen() {
  const { s, go, flash } = useShop();
  const r = s.reports.find(x => x.id === s.reportId) ?? s.reports[s.reports.length - 1];
  // Opened from "Day closed" (no id picked) → back there; from the list → back to the list.
  const back = () => go(s.reportId === null && s.closed ? 'closed' : 'reports');
  if (!r) return <div className="col"><BackHeader onBack={() => go('home')}><Title>Closing report</Title></BackHeader><p className="muted" style={{ padding: 20 }}>No report yet. Close a day first.</p></div>;

  return (
    <div className="col">
      <BackHeader onBack={back}><Title>Closing report</Title></BackHeader>
      <div className="scroll" style={{ padding: '4px 20px 16px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span className="heading" style={{ fontSize: 24, lineHeight: 1.1 }}>{r.store}</span>
          <span className="muted" style={{ fontSize: 13 }}>{r.date} · closed {pt(r.closedAt)} by {r.closedBy}</span>
        </div>

        <div style={{ background: 'var(--color-accent-700)', color: 'var(--color-bg)', borderRadius: 'var(--radius-lg)', padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ fontSize: 13, fontWeight: 600 }}>Sales · {r.salesCount} bills</span>
          <span className="heading" style={{ fontSize: 34, lineHeight: 1.1 }}>{fmt(r.salesTotal)}</span>
          <span style={{ fontSize: 13 }}>Take to bank {fmt(r.deposit)} · float {fmt(r.keep)}</span>
        </div>

        <Section title="Payments">
          <Line a="Cash" b={fmt(r.cash)} /><Line a="Card / Bank" b={fmt(r.card)} /><Line a="JazzCash" b={fmt(r.jazz)} /><Line a="Easypaisa" b={fmt(r.easy)} />
        </Section>

        {r.byItem.length > 0 && (
          <Section title="Items sold">
            {r.byItem.map(i => <Line key={i.name} a={i.name + ' × ' + i.qty} b={fmt(i.amt)} />)}
          </Section>
        )}

        {r.byPerson.length > 1 && (
          <Section title="By person">
            {r.byPerson.map(p => <Line key={p.name} a={p.name + ' · ' + p.count + ' sales'} b={fmt(p.amt)} />)}
          </Section>
        )}

        <Section title={'Expenses · ' + fmt(r.expTotal)}>
          {r.expenses.length === 0 && <Line a="No expenses" b="—" />}
          {r.expenses.map((e, i) => <Line key={i} a={e.note + ' · ' + (e.drawer ? 'cash' : 'bank')} b={fmt(e.amt)} />)}
          {(r.supplierCash > 0 || r.supplierBank > 0) && <Line a="Supplier payments" b={fmt(r.supplierCash + r.supplierBank)} />}
        </Section>

        <Section title="Cash drawer">
          <Line a="Opening cash" b={fmt(r.float)} />
          <Line a="Cash sales" b={'+' + fmt(r.cash)} />
          <Line a="Cash expenses" b={'−' + fmt(r.cashExp)} />
          {r.supplierCash > 0 && <Line a="Supplier (cash)" b={'−' + fmt(r.supplierCash)} />}
          <Line a="Expected" b={fmt(r.expected)} strong />
          <Line a="Counted" b={fmt(r.counted)} strong />
          <Line a="Result" b={diff(r.variance, 'Balanced')} fg={tone(r.variance)} strong />
          {r.notes.length > 0 && <Line a="Notes counted" b={<span style={{ fontWeight: 600, fontSize: 12 }}>{r.notes.map(x => x.d + '×' + x.n).join('  ')}</span>} />}
        </Section>

        <Section title="Bank & wallets">
          <Line a={'Bank (card ' + fmt(r.card) + ')'} b={fmt(r.bankGot)} />
          <Line a={'JazzCash (sales ' + fmt(r.jazz) + ')'} b={fmt(r.jazzGot)} />
          <Line a={'Easypaisa (sales ' + fmt(r.easy) + ')'} b={fmt(r.easyGot)} />
          <Line a="Result" b={diff(r.digVar, 'Matched')} fg={tone(r.digVar)} strong />
        </Section>
        {r.reason && <Section title="Reason for difference"><Line a={r.reason} b="" /></Section>}
      </div>
      <Footer><button className="btn-lg" onClick={() => shareReport(r, flash)}>Share report (WhatsApp)</button></Footer>
    </div>
  );
}

export function ReportsList() {
  const { s, set, tab } = useShop();
  const list = [...s.reports].reverse();
  return (
    <div className="col">
      <BackHeader onBack={() => set({ screen: 'settings' })}><Title>Closing reports</Title></BackHeader>
      <div className="scroll" style={{ padding: '4px 20px 24px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {list.length === 0 && <span className="muted" style={{ fontSize: 14 }}>No reports yet. A report is saved each time you close the day.</span>}
        {list.map(r => (
          <div key={r.id} onClick={() => set({ screen: 'report', reportId: r.id })} className="tap hov-surface" style={{ background: 'var(--color-surface)', borderRadius: 24, padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <span style={{ fontSize: 15, fontWeight: 700 }}>{r.date}</span>
              <span className="muted" style={{ fontSize: 12 }}>{r.salesCount} sales · by {r.closedBy} · {diff(r.variance, 'Balanced')}</span>
            </div>
            <span style={{ fontSize: 15, fontWeight: 700 }}>{fmt(r.salesTotal)}</span>
          </div>
        ))}
        {list.length > 0 && <button className="link" style={{ alignSelf: 'flex-start', fontSize: 13 }} onClick={() => tab('home')}>Back to home</button>}
      </div>
    </div>
  );
}
