import { EXP_CATS, TONES, digits, fmt, now, pt, sum, useShop, type PO } from '../state';
import { Avatar, BackHeader, Chip, Footer, Icon, Sheet, Title } from '../ui';

const tagOf = (st: PO['status']) =>
  st === 'Ordered' ? ['On order', 'var(--color-neutral-200)', 'var(--color-neutral-800)']
  : st === 'Received' ? ['Unpaid', 'var(--color-accent-200)', 'var(--color-accent-900)']
  : ['Paid', 'var(--color-accent-2-200)', 'var(--color-accent-2-900)'];

const Tag = ({ status, size = 11 }: { status: PO['status']; size?: number }) => {
  const [label, bg, fg] = tagOf(status);
  return <span style={{ fontSize: size, fontWeight: 600, padding: '3px 10px', borderRadius: 999, background: bg, color: fg, whiteSpace: 'nowrap' }}>{label}</span>;
};

export function PurchasesScreen() {
  const { s, set } = useShop();
  const payables = sum(s.pos.filter(o => o.status === 'Received').map(o => o.total));
  const onOrder = sum(s.pos.filter(o => o.status === 'Ordered').map(o => o.total));
  return (
    <div className="scroll" style={{ padding: '10px 20px 24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
      <Title size={26}>Purchases</Title>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <div style={{ background: 'var(--color-accent-100)', color: 'var(--color-accent-900)', borderRadius: 'var(--radius-lg)', padding: 16, display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ fontSize: 12, fontWeight: 600 }}>To pay suppliers</span>
          <span className="heading" style={{ fontSize: 21 }}>{fmt(payables)}</span>
        </div>
        <div style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', padding: 16, display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ fontSize: 12, fontWeight: 600 }}>On order</span>
          <span className="heading" style={{ fontSize: 21 }}>{fmt(onOrder)}</span>
        </div>
      </div>
      <span className="heading" style={{ fontSize: 17, paddingTop: 6 }}>Purchase orders</span>
      {s.pos.length === 0 && <span className="muted" style={{ fontSize: 13 }}>No purchase orders.</span>}
      {s.pos.map(o => (
        <div key={o.id} onClick={() => set({ screen: 'po', poOpen: o.id })} className="tap hov-surface" style={{ background: 'var(--color-surface)', borderRadius: 24, padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 15, fontWeight: 700 }}>{o.supplier}</span><Tag status={o.status} />
          </div>
          <div className="muted" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: 13 }}>
            <span>{o.id} · {o.lines.length} lines · {o.date}</span>
            <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--color-text)' }}>{fmt(o.total)}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export function POScreen() {
  const { s, c, set, flash, tab, owner } = useShop();
  const cur = s.pos.find(o => o.id === s.poOpen) || s.pos[0];
  if (!cur) return <div className="col"><BackHeader onBack={() => tab('purchases')}><span /></BackHeader></div>;

  const upd = (patch: Partial<PO>, msg: string, extra: Partial<typeof s> = {}) => {
    set(st => ({ pos: st.pos.map(o => o.id === cur.id ? { ...o, ...patch } : o), ...extra })); flash(msg);
  };
  // Receiving adds the delivered quantities to stock for items with the same name.
  const receive = () => {
    const stock = { ...s.stock };
    cur.lines.forEach(([name, qty]) => { const it = s.items.find(i => i.name.toLowerCase() === name.toLowerCase()); if (it) stock[it.id] = (stock[it.id] ?? 0) + qty; });
    upd({ status: 'Received', date: 'Delivered today' }, 'Stock received · ' + cur.id, { stock });
  };
  const cashShort = c.expected < cur.total;
  const canPay = cur.status === 'Received' && owner;

  return (
    <div className="col">
      <BackHeader onBack={() => tab('purchases')}><span className="muted" style={{ fontSize: 14 }}>{cur.id}</span></BackHeader>
      <div className="scroll" style={{ padding: '4px 20px 16px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-start' }}>
          <Title size={26}>{cur.supplier}</Title><Tag status={cur.status} size={12} />
        </div>
        <div style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', padding: '4px 18px' }}>
          {cur.lines.map(([name, qty, unit]) => (
            <div key={name} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, padding: '12px 0', borderBottom: '1px solid var(--color-divider)' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}><span style={{ fontSize: 14, fontWeight: 600 }}>{name}</span><span className="muted" style={{ fontSize: 12 }}>{qty} × {fmt(unit)}</span></div>
              <span style={{ fontSize: 14, fontWeight: 600 }}>{fmt(qty * unit)}</span>
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '14px 0' }}><span className="heading" style={{ fontSize: 17 }}>Total</span><span className="heading" style={{ fontSize: 20 }}>{fmt(cur.total)}</span></div>
        </div>
        {cur.status === 'Paid' && <span style={{ fontSize: 14, color: 'var(--color-accent-2-800)', fontWeight: 600 }}>Paid by {cur.paidVia?.toLowerCase()}{cur.paidAt ? ' at ' + pt(cur.paidAt) : ''}</span>}
        {cur.status === 'Received' && !owner && <div style={{ background: 'var(--color-accent-100)', color: 'var(--color-accent-800)', borderRadius: 999, padding: '12px 16px', fontSize: 13, fontWeight: 600 }}>Only the owner can pay suppliers.</div>}
      </div>
      {(cur.status === 'Ordered' || canPay) && (
        <Footer>
          {cur.status === 'Ordered' && <button className="btn-lg" onClick={receive}>Mark as received</button>}
          {canPay && <>
            <button className="btn-lg" onClick={() => upd({ status: 'Paid', paidVia: 'Bank', paidAt: now() }, 'Paid ' + fmt(cur.total) + ' by bank')}>Pay by bank transfer</button>
            <button className="btn-outline" disabled={cashShort} onClick={() => { if (!cashShort) upd({ status: 'Paid', paidVia: 'Cash', paidAt: now() }, 'Paid ' + fmt(cur.total) + ' from drawer'); }}>
              {cashShort ? 'Not enough cash in drawer' : 'Pay from cash drawer'}
            </button>
          </>}
        </Footer>
      )}
    </div>
  );
}

export function ExpensesScreen() {
  const { s, c, set } = useShop();
  const list = [...s.expenses].reverse();
  return (
    <>
      <div className="scroll" style={{ padding: '10px 20px 90px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Title size={26}>Expenses</Title>
        <div style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ fontSize: 13, fontWeight: 600 }}>Today</span>
          <span className="heading" style={{ fontSize: 34, lineHeight: 1.1 }}>{fmt(c.allExp)}</span>
          <span className="muted" style={{ fontSize: 13 }}>{fmt(c.cashExp)} paid from the cash drawer</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {list.length === 0 && <span className="muted" style={{ fontSize: 13 }}>No expenses yet today.</span>}
          {list.map((e, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: '1px solid var(--color-divider)' }}>
              <Avatar tone={TONES[Math.max(0, EXP_CATS.indexOf(e.cat)) % TONES.length]} font={14}>{e.cat[0]}</Avatar>
              <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 1 }}>
                <span style={{ fontSize: 14, fontWeight: 600 }}>{e.note}</span>
                <span className="muted" style={{ fontSize: 12 }}>{e.cat} · {pt(e.time)} · {e.drawer ? 'Cash drawer' : 'Bank'}</span>
              </div>
              <span style={{ fontSize: 15, fontWeight: 700 }}>{fmt(e.amt)}</span>
            </div>
          ))}
        </div>
      </div>
      <button className="fab" onClick={() => set({ sheet: true, draft: { cat: 'Supplies', amt: '', note: '', drawer: true } })}><Icon name="plus" size={20} />Add expense</button>
    </>
  );
}

export function ExpenseSheet() {
  const { s, set, flash, who } = useShop();
  const d = s.draft, amt = Number(d.amt) || 0;
  const upd = (p: Partial<typeof d>) => set(st => ({ draft: { ...st.draft, ...p } }));
  const save = () => {
    if (!amt) return;
    set(st => ({ sheet: false, expenses: [...st.expenses, { time: now(), cat: d.cat, note: d.note.trim() || d.cat, amt, drawer: d.drawer, by: who }] }));
    flash('Expense added · ' + fmt(amt));
  };
  return (
    <Sheet onClose={() => set({ sheet: false })}>
      <span className="heading" style={{ fontSize: 22 }}>Add expense</span>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, borderBottom: '2px solid var(--color-accent)', paddingBottom: 6 }}>
        <span className="heading muted" style={{ fontSize: 24 }}>Rs</span>
        <input className="bare-input heading" value={d.amt} onChange={e => upd({ amt: digits(e.target.value) })} inputMode="numeric" placeholder="0" autoFocus style={{ fontSize: 34 }} />
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {EXP_CATS.map(k => <Chip key={k} on={d.cat === k} onClick={() => upd({ cat: k })}>{k}</Chip>)}
      </div>
      <input className="pill-input" style={{ height: 46, padding: '0 16px' }} value={d.note} onChange={e => upd({ note: e.target.value })} placeholder="Note (optional)" />
      <div onClick={() => upd({ drawer: !d.drawer })} className="tap" role="switch" aria-checked={d.drawer} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}><span style={{ fontSize: 14, fontWeight: 600 }}>Paid from cash drawer</span><span className="muted" style={{ fontSize: 12 }}>Lowers expected cash at close</span></div>
        <div style={{ width: 52, height: 32, borderRadius: 999, background: d.drawer ? 'var(--color-accent-2-600)' : 'var(--color-neutral-400)', padding: 4, boxSizing: 'border-box', display: 'flex', justifyContent: d.drawer ? 'flex-end' : 'flex-start', transition: 'background .2s', flex: 'none' }}>
          <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--color-bg)' }} />
        </div>
      </div>
      <button className="btn-lg" disabled={!amt} onClick={save}>Save expense</button>
    </Sheet>
  );
}
