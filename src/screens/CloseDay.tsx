import { DENOMS, REASONS, digits, fmt, now, pt, today, useShop, type Digital } from '../state';
import { BackHeader, Footer, Icon, sel } from '../ui';
import { AlertPill, drawerRows, useAlerts } from './Home';
import { buildReport, shareReport } from './Report';

const OK = { bg: 'var(--color-accent-2-200)', fg: 'var(--color-accent-2-900)' };
const OFF = { bg: 'var(--color-accent-200)', fg: 'var(--color-accent-900)' };
const diffLabel = (d: number, zero: string) => d === 0 ? zero : (d < 0 ? 'Short ' : 'Over ') + fmt(Math.abs(d));

export function Close1() {
  const { s, c, set, startCount } = useShop();
  const alerts = useAlerts();
  const rows = drawerRows(s, c, () => set({ floatSheet: true, floatDraft: String(c.float) }));
  return (
    <div className="col">
      <div className="scroll" style={{ padding: '10px 20px 16px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span className="kicker">Close day · 1 of 3</span>
          <span className="heading" style={{ fontSize: 26, lineHeight: 1.1 }}>What should be in the drawer</span>
        </div>
        <div style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', padding: '6px 18px' }}>
          {rows.map(d => (
            <div key={d.label} onClick={d.edit} className={d.edit ? 'tap' : undefined} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, padding: '12px 0', borderBottom: '1px solid var(--color-divider)', fontSize: 14 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}><span style={{ fontWeight: 600 }}>{d.label}</span><span className="muted" style={{ fontSize: 12 }}>{d.sub}</span></div>
              <span style={{ fontWeight: 700, color: d.fg }}>{d.amtF}</span>
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '14px 0' }}><span className="heading" style={{ fontSize: 17 }}>Expected cash</span><span className="heading" style={{ fontSize: 24 }}>{fmt(c.expected)}</span></div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13 }}>
          <span style={{ fontWeight: 600 }}>Not in the drawer</span>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {['Card ' + fmt(c.cardSales), 'Wallet ' + fmt(c.walletSales), 'Bank expenses ' + fmt(c.allExp - c.cashExp)].map(t =>
              <span key={t} style={{ padding: '6px 12px', borderRadius: 999, background: 'var(--color-neutral-100)' }}>{t}</span>)}
          </div>
        </div>
        {alerts.map(a => <AlertPill key={a.key} text={a.text} />)}
      </div>
      <Footer><button className="btn-lg" onClick={startCount}>Start counting</button></Footer>
    </div>
  );
}

export function Close2() {
  const { s, c, set, go } = useShop();
  const setN = (dn: number, v: number) => set(st => ({ counts: { ...st.counts, [dn]: Math.max(0, v) } }));
  const setDg = (k: keyof Digital, v: string) => set(st => ({ digital: { ...st.digital, [k]: digits(v) } }));
  const vr = c.variance, v = vr === 0 ? OK : OFF;
  const digitalRows: [keyof Digital, string, string, number][] = [['bank', 'Bank account', 'Card sales', c.cardSales], ['jazz', 'JazzCash', 'Wallet sales', c.jazz], ['easy', 'Easypaisa', 'Wallet sales', c.easy]];

  return (
    <div className="col">
      <BackHeader onBack={() => go('close1')} pad="6px 12px 2px"><span className="kicker">Close day · 2 of 3</span></BackHeader>
      <div style={{ padding: '0 20px 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flex: 'none' }}>
        <span className="heading" style={{ fontSize: 26 }}>Count the cash</span>
        <button className="link" style={{ fontSize: 13 }} onClick={() => set({ counts: {} })}>Reset</button>
      </div>
      <div className="scroll" style={{ padding: '0 20px 12px' }}>
        {DENOMS.map(dn => {
          const n = s.counts[dn] || 0;
          return (
            <div key={dn} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '7px 0' }}>
              <div style={{ width: 74, height: 38, borderRadius: 10, background: dn >= 1000 ? 'var(--color-accent-2-300)' : dn >= 100 ? 'var(--color-accent-300)' : 'var(--color-neutral-300)', display: 'grid', placeItems: 'center', fontSize: 13, fontWeight: 700, color: 'var(--color-neutral-900)', flex: 'none' }}>{fmt(dn)}</div>
              <div className="stepper" style={{ background: 'var(--color-surface)' }}>
                <button style={{ width: 40, height: 40 }} aria-label={'Less ' + dn} onClick={() => setN(dn, n - 1)}>−</button>
                <input value={n || ''} placeholder="0" inputMode="numeric" aria-label={'Count of ' + dn} onChange={e => setN(dn, Number(digits(e.target.value)) || 0)} style={{ width: 34, border: 'none', background: 'transparent', outline: 'none', fontSize: 15, fontWeight: 700, textAlign: 'center', color: 'var(--color-text)', padding: 0 }} />
                <button style={{ width: 40, height: 40 }} aria-label={'More ' + dn} onClick={() => setN(dn, n + 1)}>+</button>
              </div>
              <span style={{ flex: 1, textAlign: 'right', fontSize: 14, fontWeight: 600, color: n ? 'var(--color-text)' : 'var(--color-neutral-500)' }}>{fmt(n * dn)}</span>
            </div>
          );
        })}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 18 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span className="heading" style={{ fontSize: 18 }}>Bank &amp; digital wallets</span>
            <span className="muted" style={{ fontSize: 12 }}>Enter what actually arrived today, from your bank app or wallet statement</span>
          </div>
          {digitalRows.map(([k, label, sub, exp]) => {
            const entered = s.digital[k] !== '', d = (Number(s.digital[k]) || 0) - exp;
            return (
              <div key={k} style={{ background: 'var(--color-surface)', borderRadius: 24, padding: '12px 14px 12px 18px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
                  <span style={{ fontSize: 14, fontWeight: 700 }}>{label}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: !entered ? 'var(--color-neutral-700)' : d === 0 ? 'var(--color-accent-2-800)' : 'var(--color-accent-800)' }}>{!entered ? 'Enter amount' : diffLabel(d, 'Matched')}</span>
                </div>
                <span className="muted" style={{ fontSize: 12, marginTop: -6 }}>{sub} · expected {fmt(exp)}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, height: 44, background: 'var(--color-bg)', borderRadius: 999, padding: '0 16px' }}>
                  <span className="muted" style={{ fontSize: 14, fontWeight: 600 }}>Rs</span>
                  <input className="bare-input" value={s.digital[k]} onChange={e => setDg(k, e.target.value)} inputMode="numeric" placeholder="0" style={{ fontSize: 16, fontWeight: 700 }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ padding: '12px 16px', flex: 'none', background: 'var(--color-surface)', borderRadius: '28px 28px 0 0', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 6px' }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}><span className="muted" style={{ fontSize: 12 }}>Counted · expected {fmt(c.expected)}</span><span className="heading" style={{ fontSize: 24 }}>{fmt(c.counted)}</span></div>
          <span style={{ fontSize: 13, fontWeight: 700, padding: '6px 12px', borderRadius: 999, background: v.bg, color: v.fg }}>{diffLabel(vr, 'Balanced')}</span>
        </div>
        <button className="btn-lg" onClick={() => go('close3')}>Review</button>
      </div>
    </div>
  );
}

export function Close3() {
  const { s, c, set, go, who } = useShop();
  const vr = c.variance, digVar = c.digVar, off = vr !== 0 || digVar !== 0;
  const v = vr === 0 ? OK : OFF, dv = digVar === 0 ? OK : OFF;
  const keep = Math.min(s.keep, c.counted);
  const needReason = off && !s.reason;
  const confirm = () => {
    if (needReason) return;
    const at = now(), reason = off ? s.reason : null;
    const report = buildReport(s, c, who, at, keep, reason);
    set(st => ({ screen: 'closed', reportId: null, reports: [...st.reports, report].slice(-120),
      closed: { at, counted: c.counted, expected: c.expected, variance: vr, keep, deposit: c.counted - keep, digVar, reason } }));
  };

  return (
    <div className="col">
      <BackHeader onBack={() => go('close2')} pad="6px 12px 2px"><span className="kicker">Close day · 3 of 3</span></BackHeader>
      <div className="scroll" style={{ padding: '0 20px 16px', display: 'flex', flexDirection: 'column', gap: 18 }}>
        <span className="heading" style={{ fontSize: 26 }}>Review &amp; close</span>
        <div style={{ background: v.bg, color: v.fg, borderRadius: 'var(--radius-lg)', padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ fontSize: 13, fontWeight: 600 }}>{vr === 0 ? 'Cash drawer balanced' : vr < 0 ? 'Cash drawer is short' : 'Cash drawer is over'}</span>
          <span className="heading" style={{ fontSize: 32, lineHeight: 1.1 }}>{fmt(Math.abs(vr))}</span>
          <span style={{ fontSize: 13 }}>Counted {fmt(c.counted)} vs expected {fmt(c.expected)}</span>
        </div>
        <div style={{ background: dv.bg, color: dv.fg, borderRadius: 999, padding: '12px 18px', display: 'flex', justifyContent: 'space-between', fontSize: 14, fontWeight: 700 }}>
          <span>Bank &amp; wallets</span><span>{diffLabel(digVar, 'Matched')}</span>
        </div>
        {off && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 600 }}>What happened? <span className="muted" style={{ fontWeight: 400 }}>Required</span></span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {REASONS.map(r => <button key={r} onClick={() => set({ reason: r })} style={{ cursor: 'pointer', height: 38, padding: '0 14px', borderRadius: 999, display: 'flex', alignItems: 'center', fontSize: 13, fontWeight: 600, ...sel.outline(s.reason === r) }}>{r}</button>)}
            </div>
          </div>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 600 }}>Leave as float for tomorrow</span>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 6, background: 'var(--color-surface)', borderRadius: 999, padding: 5 }}>
            {[3000, 5000, 10000].map(f => <button key={f} onClick={() => set({ keep: f })} style={{ cursor: 'pointer', height: 40, borderRadius: 999, border: 'none', display: 'grid', placeItems: 'center', fontSize: 14, fontWeight: 600, ...sel.accent(s.keep === f) }}>{fmt(f)}</button>)}
          </div>
        </div>
        <div style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <span style={{ fontSize: 14, fontWeight: 600 }}>Take to bank</span>
          <span className="heading" style={{ fontSize: 24 }}>{fmt(c.counted - keep)}</span>
        </div>
      </div>
      <Footer><button className="btn-lg" disabled={needReason} onClick={confirm}>{needReason ? 'Pick a reason to close' : 'Close day'}</button></Footer>
    </div>
  );
}

export function ClosedScreen() {
  const { s, c, who, startNewDay, set, flash } = useShop();
  const cl = s.closed;
  const report = s.reports[s.reports.length - 1];
  if (!cl) return null;
  const k = (x: number) => Math.round(x / 1000 * 10) / 10 + 'k';
  const summary = [
    { label: 'Sales', val: fmt(c.salesTotal) },
    { label: 'Cash · Card · Wallet', val: [c.cashSales, c.cardSales, c.walletSales].map(k).join(' · ') },
    { label: 'Expenses', val: fmt(c.allExp) },
    { label: 'Expected cash', val: fmt(cl.expected) },
    { label: 'Counted cash', val: fmt(cl.counted) },
    { label: 'Cash variance', val: cl.variance === 0 ? 'Balanced' : fmt(cl.variance), fg: cl.variance === 0 ? 'var(--color-accent-2-800)' : 'var(--color-accent-800)' },
    { label: 'Bank & wallets', val: cl.digVar === 0 ? 'Matched' : fmt(cl.digVar), fg: cl.digVar === 0 ? 'var(--color-accent-2-800)' : 'var(--color-accent-800)' },
    ...(cl.reason ? [{ label: 'Reason', val: cl.reason }] : []),
  ];
  return (
    <div className="scroll" style={{ padding: '16px 20px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'var(--color-accent-2-300)', color: 'var(--color-accent-2-900)', display: 'grid', placeItems: 'center', flex: 'none' }}><Icon name="check" size={34} /></div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span className="heading" style={{ fontSize: 28, lineHeight: 1.1 }}>Day closed</span>
        <span className="muted" style={{ fontSize: 14 }}>{today()} · {pt(cl.at)} · by {s.reports[s.reports.length - 1]?.closedBy ?? who}</span>
      </div>
      <div style={{ background: 'var(--color-accent-700)', color: 'var(--color-bg)', borderRadius: 'var(--radius-lg)', padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ fontSize: 13, fontWeight: 600 }}>Take to bank</span>
        <span className="heading" style={{ fontSize: 34, lineHeight: 1.1 }}>{fmt(cl.deposit)}</span>
        <span style={{ fontSize: 13 }}>{fmt(cl.keep)} left in drawer as float</span>
      </div>
      <div style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', padding: '6px 18px' }}>
        {summary.map(sm => (
          <div key={sm.label} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, padding: '11px 0', borderBottom: '1px solid var(--color-divider)', fontSize: 14 }}>
            <span className="muted">{sm.label}</span><span style={{ fontWeight: 700, color: sm.fg ?? 'var(--color-text)', textAlign: 'right' }}>{sm.val}</span>
          </div>
        ))}
      </div>
      {report && <>
        <button className="btn-lg" style={{ flex: 'none' }} onClick={() => set({ screen: 'report', reportId: null })}>View closing report</button>
        <button className="btn-outline" style={{ flex: 'none', marginTop: -6 }} onClick={() => shareReport(report, flash)}>Share on WhatsApp</button>
      </>}
      <button className="btn-outline" style={{ flex: 'none' }} onClick={startNewDay}>Start new day</button>
      <span className="muted" style={{ fontSize: 12, textAlign: 'center', marginTop: -8 }}>Clears today's sales and expenses. Opening cash becomes {fmt(cl.keep)}.</span>
    </div>
  );
}
