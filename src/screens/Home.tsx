import { fmt, pt, sum, today, digits, useShop, type State, type Calc } from '../state';
import { Icon, Sheet, sel, Chip } from '../ui';

/* ───── data shared by Home variants and Close day ───── */
export function useAlerts() {
  const { s, set } = useShop();
  const open = (id: string) => () => set({ screen: 'po', poOpen: id });
  return [
    ...s.pos.filter(o => o.status === 'Received').map(o => ({ key: o.id, text: o.supplier + ' unpaid', amt: fmt(o.total), go: open(o.id) })),
    ...s.pos.filter(o => o.status === 'Ordered').map(o => ({ key: o.id, text: o.id + ' arriving today', amt: '→', go: open(o.id) })),
  ];
}

export function drawerRows(s: State, c: Calc, editFloat?: () => void) {
  return [
    { label: 'Opening cash', sub: editFloat ? 'Tap to edit' : '', amtF: fmt(c.float), fg: 'var(--color-text)', edit: editFloat },
    { label: 'Cash sales', sub: s.sales.filter(x => x.method === 'Cash').length + ' sales', amtF: '+' + fmt(c.cashSales), fg: 'var(--color-accent-2-800)' },
    { label: 'Cash expenses', sub: s.expenses.filter(e => e.drawer).length + ' paid from drawer', amtF: '−' + fmt(c.cashExp), fg: 'var(--color-accent-800)' },
    { label: 'Supplier payments', sub: 'Cash only', amtF: '−' + fmt(c.poCash), fg: 'var(--color-accent-800)' },
  ];
}

function useGreeting() {
  const { who } = useShop();
  return 'Salam, ' + who + ' · ' + today();
}

export function AlertPill({ text, amt, onClick }: { text: string; amt?: string; onClick?: () => void }) {
  return (
    <div onClick={onClick} className={onClick ? 'tap hov-accent' : undefined} style={{ background: 'var(--color-accent-100)', color: 'var(--color-accent-800)', borderRadius: 999, padding: '11px 16px', display: 'flex', alignItems: 'center', gap: 10 }}>
      <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--color-accent)', flex: 'none' }} />
      <span style={{ flex: 1, fontSize: 13, fontWeight: 600 }}>{text}</span>
      {amt && <span style={{ fontSize: 13 }}>{amt}</span>}
    </div>
  );
}

function StoreHeader({ size = 24 }: { size?: number }) {
  const { s, go } = useShop();
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
        <span style={{ fontSize: 13, color: 'var(--color-neutral-700)' }}>{useGreeting()}</span>
        <span className="heading" style={{ fontSize: size, lineHeight: 1.1 }}>{s.storeName}</span>
      </div>
      <button onClick={() => go('settings')} aria-label="Settings" className="icon-btn hov-surface" style={{ background: 'var(--color-surface)' }}><Icon name="gear" /></button>
    </div>
  );
}

function OpeningCashPill() {
  const { s, c, set } = useShop();
  if (s.closed) return null;
  return (
    <div onClick={() => set({ floatSheet: true, floatDraft: String(c.float) })} className="tap hov-surface" style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: 8, height: 36, padding: '0 6px 0 14px', borderRadius: 999, background: 'var(--color-surface)', fontSize: 13 }}>
      <span className="muted">Opening cash</span><span style={{ fontWeight: 700 }}>{fmt(c.float)}</span>
      <span style={{ height: 26, padding: '0 10px', borderRadius: 999, background: 'var(--color-bg)', display: 'grid', placeItems: 'center', fontSize: 12, fontWeight: 700, color: 'var(--color-accent-700)' }}>Edit</span>
    </div>
  );
}

function ClosedBanner() {
  const { s, tab } = useShop();
  if (!s.closed) return null;
  return (
    <div onClick={() => tab('close')} className="tap" style={{ background: 'var(--color-accent-2-200)', color: 'var(--color-accent-2-900)', borderRadius: 999, padding: '10px 16px', fontSize: 13, fontWeight: 600, display: 'flex', justifyContent: 'space-between' }}>
      <span>Day closed at {pt(s.closed.at)}</span><span>View →</span>
    </div>
  );
}

/* ───── 1a: standard home ───── */
function StandardHome() {
  const { s, c, tab } = useShop();
  const alerts = useAlerts();
  const hours = [9, 10, 11, 12, 13, 14, 15, 16, 17];
  const hv = hours.map(h => sum(s.sales.filter(x => Number(x.time.slice(0, 2)) === h).map(x => x.total)));
  const mx = Math.max(...hv, 1), curH = new Date().getHours();
  const recent = [...s.sales].reverse().slice(0, 4);

  return (
    <>
      <div className="scroll" style={{ padding: '10px 20px 90px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <StoreHeader />
        <OpeningCashPill />
        <ClosedBanner />

        <div style={{ background: 'var(--color-accent-700)', color: 'var(--color-bg)', borderRadius: 'var(--radius-lg)', padding: '20px 20px 16px', display: 'flex', flexDirection: 'column', gap: 12, flex: 'none' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 13, fontWeight: 600 }}>Sales today</span>
            <span style={{ fontSize: 12, padding: '3px 10px', borderRadius: 999, background: 'var(--color-accent-800)' }}>{s.sales.length} sales</span>
          </div>
          <span className="heading" style={{ fontSize: 40, lineHeight: 1 }}>{fmt(c.salesTotal)}</span>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 64 }}>
            {hours.map((h, i) => <div key={h} style={{ flex: 1, height: Math.max(6, hv[i] / mx * 64), background: 'var(--color-bg)', opacity: h === curH ? 1 : .45, borderRadius: 6, transition: 'height .4s' }} />)}
          </div>
          <div style={{ display: 'flex', gap: 6, marginTop: -6 }}>
            {hours.map(h => <span key={h} style={{ flex: 1, textAlign: 'center', fontSize: 10 }}>{h > 12 ? h - 12 : h}</span>)}
          </div>
          <div style={{ display: 'flex', gap: 14, fontSize: 12, paddingTop: 4, borderTop: '1px solid var(--color-accent-600)', flexWrap: 'wrap' }}>
            <span>Cash {fmt(c.cashSales)}</span><span>Card {fmt(c.cardSales)}</span><span>Wallet {fmt(c.walletSales)}</span>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div onClick={() => tab('close')} className="tap hov-sage" style={{ background: 'var(--color-accent-2-200)', color: 'var(--color-accent-2-900)', borderRadius: 'var(--radius-lg)', padding: 16, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={{ fontSize: 12, fontWeight: 600 }}>Cash in drawer</span>
            <span className="heading" style={{ fontSize: 22 }}>{fmt(c.expected)}</span>
            <span style={{ fontSize: 11 }}>expected right now</span>
          </div>
          <div onClick={() => tab('expenses')} className="tap hov-surface" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', padding: 16, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={{ fontSize: 12, fontWeight: 600 }}>Expenses today</span>
            <span className="heading" style={{ fontSize: 22 }}>{fmt(c.allExp)}</span>
            <span className="muted" style={{ fontSize: 11 }}>{s.expenses.length} entries</span>
          </div>
        </div>

        {alerts.map(a => <AlertPill key={a.key} text={a.text} amt={a.amt} onClick={a.go} />)}

        {!s.closed && (
          <div style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', padding: '16px 14px 16px 18px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 3 }}>
              <span className="heading" style={{ fontSize: 17 }}>End of day</span>
              <span className="muted" style={{ fontSize: 13, lineHeight: 1.35 }}>Count the drawer and close today's books.</span>
            </div>
            <button onClick={() => tab('close')} className="hov-surface heading" style={{ flex: 'none', height: 42, padding: '0 18px', border: '1px solid var(--color-divider)', borderRadius: 999, background: 'transparent', fontSize: 14, color: 'var(--color-text)', cursor: 'pointer' }}>Close day</button>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span className="heading" style={{ fontSize: 17, padding: '4px 0 6px' }}>Recent sales</span>
          {recent.length === 0 && <span className="muted" style={{ fontSize: 13, padding: '10px 0', borderTop: '1px solid var(--color-divider)' }}>No sales yet today.</span>}
          {recent.map(r => (
            <div key={r.no} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderTop: '1px solid var(--color-divider)' }}>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
                <span style={{ fontSize: 14, fontWeight: 600 }}>#{r.no}</span>
                <span className="muted" style={{ fontSize: 12 }}>{pt(r.time)} · {r.items} items · {r.wallet || r.method}</span>
              </div>
              <span style={{ fontSize: 15, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{fmt(r.total)}</span>
            </div>
          ))}
        </div>
      </div>
      <button className="fab" onClick={() => tab('sell')}><Icon name="plus" size={20} />New sale</button>
    </>
  );
}

/* ───── 1b: drawer-first ───── */
function DrawerHome() {
  const { s, c, tab, set } = useShop();
  const rows = drawerRows(s, c);
  return (
    <div className="scroll" style={{ padding: '10px 22px 20px', display: 'flex', flexDirection: 'column', gap: 18, overflowX: 'hidden' }}>
      <StoreHeader size={22} />
      <OpeningCashPill />
      <ClosedBanner />
      <div style={{ position: 'relative', height: 336, flex: 'none' }}>
        <div onClick={() => tab('close')} className="tap" style={{ position: 'absolute', left: -30, top: 0, width: 290, height: 290, borderRadius: '50%', background: 'var(--color-accent-2-200)', color: 'var(--color-accent-2-900)', display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingLeft: 58, gap: 4 }}>
          <span style={{ fontSize: 13, fontWeight: 600 }}>In the drawer now</span>
          <span className="heading" style={{ fontSize: 38, lineHeight: 1.05 }}>{fmt(c.expected)}</span>
          <span style={{ fontSize: 12 }}>float + cash in − cash out</span>
        </div>
        <div onClick={() => tab('sell')} className="tap" style={{ position: 'absolute', right: -6, top: 196, width: 140, height: 140, borderRadius: '50%', background: 'var(--color-accent)', color: 'var(--color-bg)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, boxShadow: 'var(--shadow-md)' }}>
          <span style={{ fontSize: 12, fontWeight: 600 }}>Sales</span>
          <span className="heading" style={{ fontSize: 20 }}>{fmt(c.salesTotal)}</span>
          <span style={{ fontSize: 11 }}>{s.sales.length} today</span>
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {rows.map(d => (
          <div key={d.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--color-divider)', fontSize: 14 }}>
            <span>{d.label}</span><span style={{ fontWeight: 700, color: d.fg }}>{d.amtF}</span>
          </div>
        ))}
      </div>
      <div style={{ flex: 1 }} />
      <div style={{ display: 'flex', gap: 10 }}>
        <button className="btn-lg" style={{ flex: 1, height: 54, fontSize: 16 }} onClick={() => tab('sell')}>New sale</button>
        <button className="btn-outline" style={{ flex: 1, height: 54, fontSize: 16 }} onClick={() => s.closed ? tab('close') : set({ screen: 'close1' })}>Count &amp; close</button>
      </div>
    </div>
  );
}

/* ───── 1c: day ledger ───── */
function LedgerHome() {
  const { s, c, go } = useShop();
  const ev = [{ time: '09:00', label: 'Opening float', via: 'Cash', amt: c.float, cash: true }]
    .concat(s.sales.map(x => ({ time: x.time, label: 'Sale #' + x.no, via: x.wallet || x.method, amt: x.total, cash: x.method === 'Cash' })))
    .concat(s.expenses.map(e => ({ time: e.time, label: e.note, via: e.drawer ? 'Cash' : 'Bank', amt: -e.amt, cash: e.drawer })))
    .concat(s.pos.filter(o => o.paidAt).map(o => ({ time: o.paidAt as string, label: o.supplier, via: o.paidVia as string, amt: -o.total, cash: o.paidVia === 'Cash' })))
    .sort((a, b) => a.time.localeCompare(b.time));
  let bal = 0;
  const ledger = ev.map(e => { if (e.cash) bal += e.amt; return { ...e, bal: e.cash ? 'drawer ' + fmt(bal) : 'not in drawer' }; }).reverse();
  const out = c.allExp + sum(s.pos.filter(o => o.paidAt).map(o => o.total));

  return (
    <div className="col">
      <div style={{ padding: '10px 20px 14px', display: 'flex', flexDirection: 'column', gap: 14, flex: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span className="muted" style={{ fontSize: 13 }}>{s.storeName}</span>
            <span className="heading" style={{ fontSize: 26, lineHeight: 1.1 }}>Today's ledger</span>
          </div>
          <button onClick={() => go('settings')} aria-label="Settings" className="icon-btn hov-surface" style={{ background: 'var(--color-surface)' }}><Icon name="gear" /></button>
        </div>
        <OpeningCashPill />
        <ClosedBanner />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>
          {[['In', fmt(c.salesTotal), 'var(--color-accent-2-200)', 'var(--color-accent-2-900)'], ['Out', fmt(out), 'var(--color-accent-100)', 'var(--color-accent-900)'], ['Drawer', fmt(c.expected), 'var(--color-surface)', 'var(--color-text)']].map(([l, v, bg, fg]) => (
            <div key={l} style={{ background: bg, color: fg, borderRadius: 20, padding: '10px 12px', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
              <span style={{ fontSize: 11, fontWeight: 600 }}>{l}</span><span style={{ fontSize: 15, fontWeight: 700, whiteSpace: 'nowrap' }}>{v}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="scroll" style={{ padding: '0 20px 16px' }}>
        {ledger.map((g, i) => (
          <div key={i} style={{ display: 'flex', gap: 12 }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 12, flex: 'none' }}>
              <div style={{ width: 12, height: 12, borderRadius: '50%', background: g.amt > 0 ? 'var(--color-accent-2-500)' : 'var(--color-accent-500)', marginTop: 16, flex: 'none' }} />
              <div style={{ flex: 1, width: 2, background: 'var(--color-divider)' }} />
            </div>
            <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', gap: 10, padding: '11px 0' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}><span style={{ fontSize: 14, fontWeight: 600 }}>{g.label}</span><span className="muted" style={{ fontSize: 12 }}>{pt(g.time)} · {g.via}</span></div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 1 }}><span style={{ fontSize: 14, fontWeight: 700, color: g.amt > 0 ? 'var(--color-accent-2-800)' : 'var(--color-accent-800)' }}>{(g.amt > 0 ? '+' : '') + fmt(g.amt)}</span><span className="muted" style={{ fontSize: 11 }}>{g.bal}</span></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ───── 1d: counter mode ───── */
function CounterHome() {
  const { s, c, tab, set, who, go } = useShop();
  const due = s.pos.filter(o => o.status === 'Ordered').length;
  const ini = who.slice(0, 2).toUpperCase();
  return (
    <div className="col" style={{ padding: '10px 18px 18px', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 4px', gap: 10 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
          <span className="heading" style={{ fontSize: 24 }}>Salam, {who}</span>
          <span className="muted" style={{ fontSize: 13 }}>{s.storeName} · {today()}</span>
        </div>
        <button onClick={() => go('settings')} aria-label="Settings" style={{ width: 42, height: 42, borderRadius: '50%', border: 'none', background: 'var(--color-accent-2-300)', color: 'var(--color-accent-2-900)', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 14, cursor: 'pointer', flex: 'none' }}>{ini}</button>
      </div>
      <div style={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1.3fr 1fr', gap: 10 }}>
        <div onClick={() => tab('sell')} className="tap press" style={{ gridColumn: '1 / 3', background: 'var(--color-accent)', color: 'var(--color-bg)', borderRadius: 36, padding: 22, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'var(--color-accent-600)', display: 'grid', placeItems: 'center' }}><Icon name="cart" size={26} /></div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}><span className="heading" style={{ fontSize: 30, lineHeight: 1.05 }}>New sale</span><span style={{ fontSize: 13 }}>Scan or tap products</span></div>
        </div>
        <div onClick={() => set({ screen: 'expenses', sheet: true, draft: { cat: 'Supplies', amt: '', note: '', drawer: true } })} className="tap press hov-surface" style={{ background: 'var(--color-surface)', borderRadius: 32, padding: 18, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <Icon name="wallet" size={24} />
          <span className="heading" style={{ fontSize: 19, lineHeight: 1.1 }}>Add expense</span>
        </div>
        <div onClick={() => tab('purchases')} className="tap press hov-sage" style={{ background: 'var(--color-accent-2-200)', color: 'var(--color-accent-2-900)', borderRadius: 32, padding: 18, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><Icon name="truck" size={24} /><span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 999, background: 'var(--color-bg)' }}>{due} due</span></div>
          <span className="heading" style={{ fontSize: 19, lineHeight: 1.1 }}>Receive stock</span>
        </div>
      </div>
      <div style={{ height: 64, flex: 'none', borderRadius: 999, background: 'var(--color-neutral-900)', color: 'var(--color-bg)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 8px 0 22px' }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}><span style={{ fontSize: 11, opacity: .85 }}>{s.sales.length} sales today</span><span style={{ fontSize: 16, fontWeight: 700 }}>{fmt(c.salesTotal)}</span></div>
        <button onClick={() => tab('close')} className="heading" style={{ height: 48, padding: '0 18px', borderRadius: 999, border: 'none', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: 15, cursor: 'pointer' }}>{s.closed ? 'Day closed' : 'Close day'}</button>
      </div>
    </div>
  );
}

export function Home() {
  const { s } = useShop();
  if (s.homeLayout === 'drawer') return <DrawerHome />;
  if (s.homeLayout === 'ledger') return <LedgerHome />;
  if (s.homeLayout === 'counter') return <CounterHome />;
  return <StandardHome />;
}

/* ───── Opening cash sheet ───── */
export function FloatSheet() {
  const { s, set, flash } = useShop();
  const close = () => set({ floatSheet: false });
  const save = () => { const f = Number(s.floatDraft) || 0; set({ float: f, floatSheet: false }); flash('Opening cash set · ' + fmt(f)); };
  return (
    <Sheet onClose={close}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span className="heading" style={{ fontSize: 22 }}>Opening cash</span>
        <span className="muted" style={{ fontSize: 13 }}>Cash in the drawer when the shop opened. Used to work out expected cash at close.</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, borderBottom: '2px solid var(--color-accent)', paddingBottom: 6 }}>
        <span className="heading muted" style={{ fontSize: 24 }}>Rs</span>
        <input className="bare-input heading" value={s.floatDraft} onChange={e => set({ floatDraft: digits(e.target.value) })} inputMode="numeric" placeholder="0" autoFocus style={{ fontSize: 34 }} />
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {[2000, 5000, 10000, 20000].map(f => <Chip key={f} on={Number(s.floatDraft) === f} styleFn={sel.sage} onClick={() => set({ floatDraft: String(f) })}>{fmt(f)}</Chip>)}
      </div>
      <button className="btn-lg" onClick={save}>Save opening cash</button>
    </Sheet>
  );
}
