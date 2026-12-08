import type { ReactNode } from 'react';
import { TONES, digits, fmt, isTracked, mkIni, useShop, type HomeLayout } from '../state';
import { Avatar, BackHeader, Chip, Sheet, Title, sel } from '../ui';

const LAYOUTS: [HomeLayout, string][] = [['standard', 'Standard'], ['drawer', 'Drawer-first'], ['ledger', 'Day ledger'], ['counter', 'Counter mode']];

const Label = ({ children }: { children: ReactNode }) => <span style={{ fontSize: 13, fontWeight: 600 }}>{children}</span>;
const Hint = ({ children }: { children: ReactNode }) => <span className="muted" style={{ fontSize: 12, paddingLeft: 6, lineHeight: 1.4 }}>{children}</span>;
const Group = ({ children, gap = 6 }: { children: ReactNode; gap?: number }) => <div style={{ display: 'flex', flexDirection: 'column', gap }}>{children}</div>;

function Toggle({ on, onClick, title, sub }: { on: boolean; onClick: () => void; title: string; sub?: string }) {
  return (
    <div onClick={onClick} className="tap" role="switch" aria-checked={on} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
      <div style={{ display: 'flex', flexDirection: 'column' }}><span style={{ fontSize: 14, fontWeight: 600 }}>{title}</span>{sub && <span className="muted" style={{ fontSize: 12 }}>{sub}</span>}</div>
      <div style={{ width: 52, height: 32, borderRadius: 999, background: on ? 'var(--color-accent-2-600)' : 'var(--color-neutral-400)', padding: 4, display: 'flex', justifyContent: on ? 'flex-end' : 'flex-start', transition: 'background .2s', flex: 'none' }}>
        <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--color-bg)' }} />
      </div>
    </div>
  );
}

function LinkCard({ title, sub, onClick }: { title: string; sub: string; onClick: () => void }) {
  return (
    <div onClick={onClick} className="tap hov-sage" style={{ background: 'var(--color-accent-2-200)', color: 'var(--color-accent-2-900)', borderRadius: 'var(--radius-lg)', padding: '16px 18px', display: 'flex', alignItems: 'center', gap: 12 }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}><span className="heading" style={{ fontSize: 17 }}>{title}</span><span style={{ fontSize: 13 }}>{sub}</span></div>
      <span style={{ fontSize: 18 }}>→</span>
    </div>
  );
}

function RoleSwitch() {
  const { s, set, flash } = useShop();
  const toOwner = () => { if (s.role === 'Owner') return; if (s.pin) set({ pinSheet: true, pinDraft: '' }); else { set({ role: 'Owner' }); flash('Owner mode'); } };
  return (
    <Group>
      <Label>Who's using the app</Label>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, background: 'var(--color-surface)', borderRadius: 999, padding: 5 }}>
        <button onClick={toOwner} style={{ cursor: 'pointer', height: 40, borderRadius: 999, border: 'none', fontSize: 14, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', ...sel.accent(s.role === 'Owner') }}>Owner · {s.ownerName}</button>
        <button onClick={() => { set({ role: 'Staff' }); flash('Staff mode'); }} style={{ cursor: 'pointer', height: 40, borderRadius: 999, border: 'none', fontSize: 14, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', ...sel.accent(s.role === 'Staff') }}>Staff · {s.staffName}</button>
      </div>
      <Hint>Staff can sell, add expenses and close the day. Only the owner can pay suppliers and change items and settings{s.pin ? ' (owner PIN is on)' : ''}.</Hint>
    </Group>
  );
}

export function SettingsScreen() {
  const { s, set, tab, go, owner, resetDemo, startFresh } = useShop();
  const catNames = [...new Set(s.items.map(p => p.cat))];

  if (!owner) {
    return (
      <div className="col">
        <BackHeader onBack={() => tab('home')}><Title>Settings</Title></BackHeader>
        <div className="scroll" style={{ padding: '4px 20px 24px', display: 'flex', flexDirection: 'column', gap: 18 }}>
          <RoleSwitch />
          <LinkCard title="How to use" sub="Six steps, from opening cash to closing the day" onClick={() => go('help')} />
        </div>
      </div>
    );
  }

  return (
    <div className="col">
      <BackHeader onBack={() => tab('home')}><Title>Settings</Title></BackHeader>
      <div className="scroll" style={{ padding: '4px 20px 24px', display: 'flex', flexDirection: 'column', gap: 20 }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <Label>Store name</Label>
          <input className="pill-input" style={{ height: 50, fontSize: 16, fontWeight: 600 }} value={s.storeName} onChange={e => set({ storeName: e.target.value })} placeholder="Your store name" />
        </label>

        <RoleSwitch />

        <Group>
          <Label>Names</Label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}><Hint>Owner</Hint><input className="pill-input" value={s.ownerName} onChange={e => set({ ownerName: e.target.value })} placeholder="Owner name" /></label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}><Hint>Staff</Hint><input className="pill-input" value={s.staffName} onChange={e => set({ staffName: e.target.value })} placeholder="Staff name" /></label>
          </div>
        </Group>

        <Group>
          <Label>Owner PIN</Label>
          <input className="pill-input" value={s.pin} onChange={e => set({ pin: digits(e.target.value).slice(0, 6) })} inputMode="numeric" placeholder="No PIN" style={{ letterSpacing: s.pin ? '.3em' : undefined }} />
          <Hint>Optional, 4–6 digits. When set, switching from Staff to Owner asks for this PIN.</Hint>
        </Group>

        <Group>
          <Label>Home layout</Label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {LAYOUTS.map(([k, label]) => <Chip key={k} on={s.homeLayout === k} onClick={() => set({ homeLayout: k })}>{label}</Chip>)}
          </div>
        </Group>

        <LinkCard title="Closing reports" sub={s.reports.length ? s.reports.length + ' saved · view or share any day' : 'Saved each time you close the day'} onClick={() => go('reports')} />
        <LinkCard title="How to use" sub="Six steps, from opening cash to closing the day" onClick={() => go('help')} />

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 6 }}>
            <span className="heading" style={{ fontSize: 17 }}>Items · {s.items.length}</span>
            <button className="btn-lg" style={{ width: 'auto', height: 38, padding: '0 16px', fontSize: 14 }}
              onClick={() => set({ itemSheet: true, itemDraft: { id: null, name: '', price: '', cat: catNames[0] || 'General', stock: '', track: false, opts: '' } })}>+ Add item</button>
          </div>
          {s.items.map(p => (
            <div key={p.id} onClick={() => set({ itemSheet: true, itemDraft: { id: p.id, name: p.name, price: String(p.price), cat: p.cat, stock: String(s.stock[p.id] ?? 0), track: isTracked(p), opts: p.opts ?? '' } })} className="tap" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--color-divider)' }}>
              <Avatar tone={p.tone} size={38}>{p.ini}</Avatar>
              <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 1 }}>
                <span style={{ fontSize: 14, fontWeight: 600 }}>{p.name}</span>
                <span className="muted" style={{ fontSize: 12 }}>{p.cat} · {isTracked(p) ? (s.stock[p.id] ?? 0) + ' in stock' : 'no stock'}{p.opts ? ' · ' + p.opts : ''}</span>
              </div>
              <span style={{ fontSize: 14, fontWeight: 700 }}>{p.price ? fmt(p.price) : 'Ask'}</span>
            </div>
          ))}
        </div>

        <Group gap={10}>
          <span className="heading" style={{ fontSize: 17 }}>Data</span>
          <button className="btn-outline" onClick={() => {
            if (!window.confirm('Start fresh?\n\nThis deletes ALL sales, expenses, purchase orders and closing reports on this phone. Names and PIN are kept.')) return;
            startFresh(window.confirm('Also replace the item list with the QASURI STUDIO list?\n\nOK = use QASURI STUDIO items\nCancel = keep my current items'));
          }}>Start fresh</button>
          <Hint>Use this once before you start using the app for real, to remove practice data.</Hint>
          <button className="link" style={{ alignSelf: 'flex-start', height: 36, padding: '0 6px', fontSize: 13 }}
            onClick={() => { if (window.confirm('Load practice data?\n\nThis REPLACES everything on this phone with a sample general store, for trying the app.')) resetDemo(); }}>Load practice data</button>
        </Group>
      </div>
    </div>
  );
}

const HELP = [
  ['Start the day', 'Home → tap Opening cash → enter the cash already in the drawer.'],
  ['Make a sale', 'Sell tab → tap items (tap again for more). Items with no fixed price ask for the amount; Mobile Package asks for the network → Review → Take payment → Cash, Card or Wallet → Complete sale.'],
  ['Purchases', 'Purchases tab → open an order → Mark as received when stock arrives → pay by bank or from the drawer (owner only).'],
  ['Expenses', 'Expenses tab → Add expense → amount, category, note → switch on “Paid from cash drawer” if cash left the drawer.'],
  ['Close the day', 'Close day tab → check expected cash → count notes, then enter bank and wallet amounts → if short or over, pick a reason → choose float → Close day → view or share the closing report. Next morning tap Start new day.'],
  ['Store, items & people', 'Settings (gear on Home) → store name, owner/staff names and PIN, items (price, “ask price”, options, stock), closing reports, Start fresh.'],
];

export function HelpScreen() {
  const { go } = useShop();
  return (
    <div className="col">
      <BackHeader onBack={() => go('settings')}><Title>How to use</Title></BackHeader>
      <div className="scroll" style={{ padding: '4px 20px 24px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {HELP.map(([title, body], i) => (
          <div key={title} style={{ display: 'flex', gap: 14, background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', padding: '16px 18px' }}>
            <div className="heading" style={{ width: 34, height: 34, flex: 'none', borderRadius: '50%', background: 'var(--color-accent)', color: 'var(--color-bg)', display: 'grid', placeItems: 'center', fontSize: 16 }}>{i + 1}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}><span className="heading" style={{ fontSize: 16 }}>{title}</span><span style={{ fontSize: 13, lineHeight: 1.45, color: 'var(--color-neutral-800)' }}>{body}</span></div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ItemSheet() {
  const { s, set, flash } = useShop();
  const d = s.itemDraft;
  const upd = (p: Partial<typeof d>) => set(st => ({ itemDraft: { ...st.itemDraft, ...p } }));
  const catNames = [...new Set(s.items.map(p => p.cat))];
  const ok = !!d.name.trim();

  const save = () => {
    const name = d.name.trim(), price = Number(d.price) || 0;
    if (!name) return;
    const cat = d.cat.trim() || 'General', stock = Number(d.stock) || 0, track = d.track;
    const opts = d.opts.split(',').map(x => x.trim()).filter(Boolean).join(', ') || undefined;
    const fields = { name, price, cat, track, opts, ini: mkIni(name) };
    if (d.id) {
      const id = d.id;
      set(st => ({ itemSheet: false, items: st.items.map(p => p.id === id ? { ...p, ...fields } : p), stock: { ...st.stock, [id]: stock } }));
    } else {
      const id = 'p' + Date.now();
      set(st => ({ itemSheet: false, items: [...st.items, { id, tone: TONES[st.items.length % TONES.length], ...fields }], stock: { ...st.stock, [id]: stock } }));
    }
    flash((d.id ? 'Updated · ' : 'Added · ') + name);
  };
  const del = () => {
    const id = d.id; if (!id) return;
    set(st => ({ itemSheet: false, items: st.items.filter(p => p.id !== id), cart: st.cart.filter(l => l.itemId !== id) }));
    flash('Item removed');
  };

  return (
    <Sheet onClose={() => set({ itemSheet: false })} gap={14}>
      <span className="heading" style={{ fontSize: 22 }}>{d.id ? 'Edit item' : 'Add item'}</span>
      <input className="pill-input" value={d.name} onChange={e => upd({ name: e.target.value })} placeholder="Item or service name" autoFocus={!d.id} />
      <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ fontSize: 12, fontWeight: 600, paddingLeft: 6 }}>Price (Rs)</span>
        <input className="pill-input" value={d.price} onChange={e => upd({ price: digits(e.target.value) })} inputMode="numeric" placeholder="0" />
        <Hint>Leave 0 to type the amount at every sale (e.g. Stationery, Others).</Hint>
      </label>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <span style={{ fontSize: 12, fontWeight: 600, paddingLeft: 6 }}>Category</span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {catNames.map(k => <Chip key={k} on={d.cat === k} style={{ height: 34 }} onClick={() => upd({ cat: k })}>{k}</Chip>)}
        </div>
        <input className="pill-input" style={{ height: 42, background: 'transparent', padding: '0 16px', fontSize: 14 }} value={d.cat} onChange={e => upd({ cat: e.target.value })} placeholder="Or type a new category" />
      </div>
      <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ fontSize: 12, fontWeight: 600, paddingLeft: 6 }}>Options (optional)</span>
        <input className="pill-input" value={d.opts} onChange={e => upd({ opts: e.target.value })} placeholder="e.g. Jazz, Ufone, Telenor, Zong" />
        <Hint>Comma separated. You pick one when selling.</Hint>
      </label>
      <Toggle on={d.track} onClick={() => upd({ track: !d.track })} title="Track stock" sub="Off for services like photocopy or printing" />
      {d.track && (
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ fontSize: 12, fontWeight: 600, paddingLeft: 6 }}>In stock</span>
          <input className="pill-input" value={d.stock} onChange={e => upd({ stock: digits(e.target.value) })} inputMode="numeric" placeholder="0" />
        </label>
      )}
      <button className="btn-lg" style={{ height: 54 }} disabled={!ok} onClick={save}>Save item</button>
      {d.id && <button className="hov-accent" onClick={del} style={{ height: 44, border: 'none', borderRadius: 999, background: 'transparent', color: 'var(--color-accent-700)', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>Delete item</button>}
    </Sheet>
  );
}

export function PinSheet() {
  const { s, set, flash } = useShop();
  const check = (v: string) => {
    set({ pinDraft: v });
    if (v.length >= s.pin.length) {
      if (v === s.pin) { set({ role: 'Owner', pinSheet: false, pinDraft: '' }); flash('Owner mode'); }
      else { set({ pinDraft: '' }); flash('Wrong PIN'); }
    }
  };
  return (
    <Sheet onClose={() => set({ pinSheet: false, pinDraft: '' })}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span className="heading" style={{ fontSize: 22 }}>Owner PIN</span>
        <span className="muted" style={{ fontSize: 13 }}>Enter the PIN to switch to {s.ownerName}.</span>
      </div>
      <input className="pill-input heading" type="password" value={s.pinDraft} onChange={e => check(digits(e.target.value))} inputMode="numeric" autoFocus placeholder="••••" style={{ height: 56, fontSize: 26, textAlign: 'center', letterSpacing: '.4em' }} />
    </Sheet>
  );
}
