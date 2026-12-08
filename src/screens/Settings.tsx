import { TONES, digits, fmt, mkIni, useShop, type HomeLayout, type Role } from '../state';
import { Avatar, BackHeader, Chip, Sheet, Title, sel } from '../ui';

const LAYOUTS: [HomeLayout, string][] = [['standard', 'Standard'], ['drawer', 'Drawer-first'], ['ledger', 'Day ledger'], ['counter', 'Counter mode']];

export function SettingsScreen() {
  const { s, set, tab, go, resetDemo } = useShop();
  const catNames = [...new Set(s.items.map(p => p.cat))];
  return (
    <div className="col">
      <BackHeader onBack={() => tab('home')}><Title>Settings</Title></BackHeader>
      <div className="scroll" style={{ padding: '4px 20px 24px', display: 'flex', flexDirection: 'column', gap: 18 }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={{ fontSize: 13, fontWeight: 600 }}>Store name</span>
          <input className="pill-input" style={{ height: 50, fontSize: 16, fontWeight: 600 }} value={s.storeName} onChange={e => set({ storeName: e.target.value })} placeholder="Your store name" />
        </label>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={{ fontSize: 13, fontWeight: 600 }}>Who's using the app</span>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, background: 'var(--color-surface)', borderRadius: 999, padding: 5 }}>
            {(['Owner', 'Staff'] as Role[]).map(r => (
              <button key={r} onClick={() => set({ role: r })} style={{ cursor: 'pointer', height: 40, borderRadius: 999, border: 'none', fontSize: 14, fontWeight: 600, ...sel.accent(s.role === r) }}>
                {r} · {r === 'Owner' ? s.ownerName : s.staffName}
              </button>
            ))}
          </div>
          <span className="muted" style={{ fontSize: 12, paddingLeft: 6 }}>Staff can't pay suppliers.</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={{ fontSize: 13, fontWeight: 600 }}>Home layout</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {LAYOUTS.map(([k, label]) => <Chip key={k} on={s.homeLayout === k} onClick={() => set({ homeLayout: k })}>{label}</Chip>)}
          </div>
        </div>

        <div onClick={() => go('help')} className="tap hov-sage" style={{ background: 'var(--color-accent-2-200)', color: 'var(--color-accent-2-900)', borderRadius: 'var(--radius-lg)', padding: '16px 18px', display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}><span className="heading" style={{ fontSize: 17 }}>How to use</span><span style={{ fontSize: 13 }}>Six steps, from opening cash to closing the day</span></div>
          <span style={{ fontSize: 18 }}>→</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 6 }}>
            <span className="heading" style={{ fontSize: 17 }}>Items · {s.items.length}</span>
            <button className="btn-lg" style={{ width: 'auto', height: 38, padding: '0 16px', fontSize: 14 }}
              onClick={() => set({ itemSheet: true, itemDraft: { id: null, name: '', price: '', cat: catNames[0] || 'General', stock: '' } })}>+ Add item</button>
          </div>
          {s.items.map(p => (
            <div key={p.id} onClick={() => set({ itemSheet: true, itemDraft: { id: p.id, name: p.name, price: String(p.price), cat: p.cat, stock: String(s.stock[p.id] ?? 0) } })} className="tap" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--color-divider)' }}>
              <Avatar tone={p.tone} size={38}>{p.ini}</Avatar>
              <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 1 }}><span style={{ fontSize: 14, fontWeight: 600 }}>{p.name}</span><span className="muted" style={{ fontSize: 12 }}>{p.cat} · {s.stock[p.id] ?? 0} in stock</span></div>
              <span style={{ fontSize: 14, fontWeight: 700 }}>{fmt(p.price)}</span>
            </div>
          ))}
        </div>
        <button className="link" style={{ alignSelf: 'flex-start', height: 40, padding: '0 6px', fontSize: 13 }}
          onClick={() => { if (window.confirm('Replace all data on this device with the demo store?')) resetDemo(); }}>Restore demo data</button>
      </div>
    </div>
  );
}

const HELP = [
  ['Start the day', 'Home → tap Opening cash → enter the cash already in the drawer.'],
  ['Make a sale', 'Sell tab → tap products (tap again for more qty) → Review → Take payment → choose Cash, Card or Wallet → Complete sale.'],
  ['Purchases', 'Purchases tab → open an order → Mark as received when stock arrives → pay by bank or from the drawer (owner only).'],
  ['Expenses', 'Expenses tab → Add expense → amount, category, note → switch on “Paid from cash drawer” if cash left the drawer.'],
  ['Close the day', 'Close day tab → check expected cash → count notes, then enter bank and wallet amounts → if short or over, pick a reason → choose float for tomorrow → Close day.'],
  ['Store & items', 'Settings (gear on Home) → change store name, add items, or tap any item to edit price, stock or category.'],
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
  const ok = !!(d.name.trim() && Number(d.price));

  const save = () => {
    const name = d.name.trim(), price = Number(d.price);
    if (!name || !price) return;
    const cat = d.cat.trim() || 'General', stock = Number(d.stock) || 0;
    if (d.id) {
      const id = d.id;
      set(st => ({ itemSheet: false, items: st.items.map(p => p.id === id ? { ...p, name, price, cat, ini: mkIni(name) } : p), stock: { ...st.stock, [id]: stock } }));
    } else {
      const id = 'p' + Date.now();
      set(st => ({ itemSheet: false, items: [...st.items, { id, name, price, cat, ini: mkIni(name), tone: TONES[st.items.length % TONES.length] }], stock: { ...st.stock, [id]: stock } }));
    }
    flash((d.id ? 'Updated · ' : 'Added · ') + name);
  };
  const del = () => {
    const id = d.id; if (!id) return;
    set(st => { const cart = { ...st.cart }; delete cart[id]; return { itemSheet: false, items: st.items.filter(p => p.id !== id), cart }; });
    flash('Item removed');
  };

  return (
    <Sheet onClose={() => set({ itemSheet: false })} gap={14}>
      <span className="heading" style={{ fontSize: 22 }}>{d.id ? 'Edit item' : 'Add item'}</span>
      <input className="pill-input" value={d.name} onChange={e => upd({ name: e.target.value })} placeholder="Item name" autoFocus={!d.id} />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}><span style={{ fontSize: 12, fontWeight: 600, paddingLeft: 6 }}>Price (Rs)</span><input className="pill-input" value={d.price} onChange={e => upd({ price: digits(e.target.value) })} inputMode="numeric" placeholder="0" /></label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}><span style={{ fontSize: 12, fontWeight: 600, paddingLeft: 6 }}>In stock</span><input className="pill-input" value={d.stock} onChange={e => upd({ stock: digits(e.target.value) })} inputMode="numeric" placeholder="0" /></label>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <span style={{ fontSize: 12, fontWeight: 600, paddingLeft: 6 }}>Category</span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {catNames.map(k => <Chip key={k} on={d.cat === k} style={{ height: 34 }} onClick={() => upd({ cat: k })}>{k}</Chip>)}
        </div>
        <input className="pill-input" style={{ height: 42, background: 'transparent', padding: '0 16px', fontSize: 14 }} value={d.cat} onChange={e => upd({ cat: e.target.value })} placeholder="Or type a new category" />
      </div>
      <button className="btn-lg" style={{ height: 54 }} disabled={!ok} onClick={save}>Save item</button>
      {d.id && <button className="hov-accent" onClick={del} style={{ height: 44, border: 'none', borderRadius: 999, background: 'transparent', color: 'var(--color-accent-700)', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>Delete item</button>}
    </Sheet>
  );
}
