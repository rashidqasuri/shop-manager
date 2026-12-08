import { digits, fmt, isTracked, now, optsOf, sum, useShop, type CartLine, type Item, type Method, type State, type Wallet } from '../state';
import { Avatar, BackHeader, Chip, Footer, Icon, Sheet, Title, sel } from '../ui';

/** Most of this item that can still go in the cart (untracked items have no limit). */
const room = (st: State, itemId: string, except?: string) => {
  const it = st.items.find(i => i.id === itemId);
  if (!it || !isTracked(it)) return Infinity;
  return (st.stock[itemId] ?? 0) - sum(st.cart.filter(l => l.itemId === itemId && l.key !== except).map(l => l.qty));
};

function useCart() {
  const { s, set } = useShop();
  const lines = s.cart.filter(l => l.qty > 0);
  const count = sum(lines.map(l => l.qty));
  const subtotal = sum(lines.map(l => l.price * l.qty));
  const setQty = (key: string, q: number) => set(st => ({
    cart: st.cart.map(l => l.key === key ? { ...l, qty: Math.max(0, Math.min(q, room(st, l.itemId, key))) } : l).filter(l => l.qty > 0),
  }));
  /** Add one of an item at a price; same item + name + price stacks on one line. */
  const add = (it: Item, name: string, price: number) => set(st => {
    const key = it.id + '|' + name + '|' + price;
    if (room(st, it.id) < 1) return {};
    const ex = st.cart.find(l => l.key === key);
    const cart: CartLine[] = ex ? st.cart.map(l => l.key === key ? { ...l, qty: l.qty + 1 } : l) : [...st.cart, { key, itemId: it.id, name, price, qty: 1 }];
    return { cart };
  });
  return { lines, count, subtotal, setQty, add };
}

/** Sheet for items with no fixed price and/or options (e.g. Mobile Package → network). */
export function AskSheet() {
  const { s, set, flash } = useShop();
  const { add } = useCart();
  const a = s.ask, it = a && s.items.find(i => i.id === a.itemId);
  if (!a || !it) return null;
  const opts = optsOf(it), price = Number(a.price) || 0;
  const ok = price > 0 && (!opts.length || !!a.opt);
  const upd = (p: Partial<typeof a>) => set(st => ({ ask: st.ask && { ...st.ask, ...p } }));
  const save = () => { if (!ok) return; const name = opts.length ? it.name + ' - ' + a.opt : it.name; add(it, name, price); set({ ask: null }); flash('Added · ' + name + ' ' + fmt(price)); };
  return (
    <Sheet onClose={() => set({ ask: null })}>
      <span className="heading" style={{ fontSize: 22 }}>{it.name}</span>
      {opts.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 600 }}>Choose</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{opts.map(o => <Chip key={o} on={a.opt === o} onClick={() => upd({ opt: o })}>{o}</Chip>)}</div>
        </div>
      )}
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, borderBottom: '2px solid var(--color-accent)', paddingBottom: 6 }}>
        <span className="heading muted" style={{ fontSize: 24 }}>Rs</span>
        <input className="bare-input heading" value={a.price} onChange={e => upd({ price: digits(e.target.value) })} onKeyDown={e => e.key === 'Enter' && save()} inputMode="numeric" placeholder="Amount" autoFocus style={{ fontSize: 34 }} />
      </div>
      <button className="btn-lg" disabled={!ok} onClick={save}>{opts.length && !a.opt ? 'Choose an option' : 'Add to bill'}</button>
    </Sheet>
  );
}

export function SellScreen() {
  const { s, set, go } = useShop();
  const { count, subtotal, add } = useCart();
  const tap = (p: Item) => {
    if (p.price > 0 && !optsOf(p).length) add(p, p.name, p.price);
    else set({ ask: { itemId: p.id, opt: '', price: p.price ? String(p.price) : '' } });
  };
  const ql = s.q.trim().toLowerCase();
  const products = s.items.filter(p => (s.cat === 'All' || p.cat === s.cat) && (!ql || p.name.toLowerCase().includes(ql)));
  const cats = ['All', ...new Set(s.items.map(p => p.cat))];

  return (
    <div className="col">
      <div style={{ padding: '10px 20px', display: 'flex', flexDirection: 'column', gap: 12, flex: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
          <Title size={26}>New sale</Title>
          {count > 0 && <button className="link" onClick={() => set({ cart: [] })}>Clear</button>}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, height: 46, background: 'var(--color-surface)', borderRadius: 999, padding: '0 8px 0 16px' }}>
          <Icon name="search" size={18} color="var(--color-neutral-700)" />
          <input className="bare-input" value={s.q} onChange={e => set({ q: e.target.value })} placeholder="Search products" style={{ fontSize: 15 }} />
          <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--color-bg)', display: 'grid', placeItems: 'center' }}><Icon name="scan" size={18} /></div>
        </div>
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', margin: '0 -20px', padding: '0 20px' }}>
          {cats.map(k => (
            <button key={k} onClick={() => set({ cat: k })} style={{ flex: 'none', cursor: 'pointer', height: 34, padding: '0 14px', display: 'flex', alignItems: 'center', borderRadius: 999, border: 'none', fontSize: 13, fontWeight: 600, ...sel.dark(s.cat === k) }}>{k}</button>
          ))}
        </div>
      </div>

      <div className="scroll" style={{ padding: '4px 20px 16px' }}>
        {products.length === 0 && <p className="muted" style={{ fontSize: 14, textAlign: 'center', padding: '24px 0' }}>No products match.</p>}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {products.map(p => {
            const tracked = isTracked(p), st = s.stock[p.id] ?? 0, low = st <= 5, out = tracked && st === 0;
            const qty = sum(s.cart.filter(l => l.itemId === p.id).map(l => l.qty));
            return (
              <div key={p.id} onClick={() => tap(p)} className="tap press" style={{ position: 'relative', background: 'var(--color-surface)', borderRadius: 24, padding: 10, display: 'flex', flexDirection: 'column', gap: 8, boxShadow: qty > 0 ? '0 0 0 2px var(--color-accent)' : 'none', opacity: out ? .55 : 1 }}>
                <div className="heading" style={{ height: 70, borderRadius: '999px 999px 18px 18px', background: p.tone, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, color: 'var(--color-neutral-800)' }}>{p.ini}</div>
                <span style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.25, minHeight: 32 }}>{p.name}</span>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4 }}>
                  <span style={{ fontSize: 14, fontWeight: 700 }}>{p.price > 0 ? fmt(p.price) : 'Any price'}</span>
                  {tracked && (
                    <span style={{ fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 999, background: low ? 'var(--color-accent-100)' : 'var(--color-bg)', color: low ? 'var(--color-accent-800)' : 'var(--color-neutral-700)', whiteSpace: 'nowrap' }}>
                      {st === 0 ? 'Out' : low ? 'Low · ' + st : st + ' left'}
                    </span>
                  )}
                  {!tracked && optsOf(p).length > 0 && <span className="muted" style={{ fontSize: 11, fontWeight: 600 }}>{optsOf(p).length} options</span>}
                </div>
                {qty > 0 && <div style={{ position: 'absolute', top: 8, right: 8, minWidth: 28, height: 28, padding: '0 6px', borderRadius: 999, background: 'var(--color-accent)', color: 'var(--color-bg)', display: 'grid', placeItems: 'center', fontSize: 13, fontWeight: 700 }}>{qty}</div>}
              </div>
            );
          })}
        </div>
      </div>

      {count > 0 && (
        <div style={{ padding: '8px 14px 10px', flex: 'none' }}>
          <div onClick={() => go('cart')} className="tap" style={{ height: 56, borderRadius: 999, background: 'var(--color-neutral-900)', color: 'var(--color-bg)', display: 'flex', alignItems: 'center', padding: '0 6px 0 20px', gap: 12, boxShadow: 'var(--shadow-md)' }}>
            <span style={{ fontSize: 14, flex: 1 }}>{count} items</span>
            <span style={{ fontSize: 16, fontWeight: 700 }}>{fmt(subtotal)}</span>
            <span className="heading" style={{ height: 44, padding: '0 18px', borderRadius: 999, background: 'var(--color-accent)', display: 'flex', alignItems: 'center', fontSize: 14 }}>Review</span>
          </div>
        </div>
      )}
    </div>
  );
}

export function CartScreen() {
  const { s, set, go } = useShop();
  const { lines, count, subtotal, setQty } = useCart();
  return (
    <div className="col">
      <BackHeader onBack={() => go('sell')}><Title>Cart</Title></BackHeader>
      <div className="scroll" style={{ padding: '4px 20px 16px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', padding: '4px 16px' }}>
          {lines.map(l => {
            const p = s.items.find(x => x.id === l.itemId), q = l.qty, k = l.key;
            return (
              <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: '1px solid var(--color-divider)' }}>
                <Avatar tone={p?.tone ?? 'var(--color-neutral-300)'}>{p?.ini ?? '•'}</Avatar>
                <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>{l.name}</span>
                  <span className="muted" style={{ fontSize: 12 }}>{q} × {fmt(l.price)} = {fmt(q * l.price)}</span>
                </div>
                <div className="stepper" style={{ background: 'var(--color-bg)' }}>
                  <button style={{ width: 36, height: 36 }} aria-label="Less" onClick={() => { setQty(k, q - 1); if (count <= 1) go('sell'); }}>−</button>
                  <span style={{ fontSize: 14, fontWeight: 700, minWidth: 18, textAlign: 'center' }}>{q}</span>
                  <button style={{ width: 36, height: 36 }} aria-label="More" onClick={() => setQty(k, q + 1)}>+</button>
                </div>
              </div>
            );
          })}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14, padding: '0 4px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span className="muted">Items</span><span>{count}</span></div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span className="muted">GST</span><span>Included</span></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', paddingTop: 10, borderTop: '1px solid var(--color-divider)' }}>
            <span className="heading" style={{ fontSize: 18 }}>Total</span><span className="heading" style={{ fontSize: 22 }}>{fmt(subtotal)}</span>
          </div>
        </div>
      </div>
      <Footer><button className="btn-lg" disabled={!count} onClick={() => set({ screen: 'pay', tendered: subtotal })}>Take payment</button></Footer>
    </div>
  );
}

export function PayScreen() {
  const { s, set, go, who } = useShop();
  const { lines, count, subtotal } = useCart();
  const cash = s.method === 'Cash';

  const tSet = [...new Set([subtotal, Math.ceil(subtotal / 500) * 500, Math.ceil(subtotal / 1000) * 1000, Math.max(5000, Math.ceil(subtotal / 5000) * 5000)])].slice(0, 4);
  if (tSet.length < 4) tSet.push(Math.ceil(subtotal / 1000) * 1000 + 1000);

  const complete = () => {
    if (!count) return;
    const n = s.lastSaleNo + 1, no = String(n);
    const tendered = cash ? Math.max(s.tendered, subtotal) : subtotal;
    const stock = { ...s.stock };
    lines.forEach(l => { const it = s.items.find(i => i.id === l.itemId); if (it && isTracked(it)) stock[l.itemId] = (stock[l.itemId] ?? 0) - l.qty; });
    const wallet: Wallet | null = s.method === 'Wallet' ? s.wallet : null;
    set({
      sales: [...s.sales, { no, time: now(), items: count, total: subtotal, method: s.method, wallet, by: who, lines: lines.map(l => ({ name: l.name, qty: l.qty, price: l.price })) }],
      lastSaleNo: n, stock, cart: [], screen: 'receipt',
      last: { no, items: count, method: wallet ?? s.method, totalF: fmt(subtotal), tenderedF: fmt(tendered), changeF: fmt(tendered - subtotal) },
    });
  };

  return (
    <div className="col">
      <BackHeader onBack={() => go('cart')}><Title>Payment</Title></BackHeader>
      <div className="scroll" style={{ padding: '8px 20px 16px', display: 'flex', flexDirection: 'column', gap: 22 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span className="muted" style={{ fontSize: 13 }}>Amount due</span>
          <span className="heading" style={{ fontSize: 44, lineHeight: 1.1 }}>{fmt(subtotal)}</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 6, background: 'var(--color-surface)', borderRadius: 999, padding: 5 }}>
          {(['Cash', 'Card', 'Wallet'] as Method[]).map(m => (
            <button key={m} onClick={() => set({ method: m })} style={{ cursor: 'pointer', height: 42, borderRadius: 999, border: 'none', display: 'grid', placeItems: 'center', fontSize: 14, fontWeight: 600, ...sel.accent(s.method === m) }}>{m}</button>
          ))}
        </div>

        {cash && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span style={{ fontSize: 13, fontWeight: 600 }}>Cash received</span>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {tSet.map((v, i) => (
                <button key={v} onClick={() => set({ tendered: v })} style={{ cursor: 'pointer', height: 48, borderRadius: 999, display: 'grid', placeItems: 'center', fontSize: 15, fontWeight: 600, ...sel.outline(s.tendered === v) }}>{i === 0 ? 'Exact' : fmt(v)}</button>
              ))}
            </div>
            <div style={{ marginTop: 6, background: 'var(--color-accent-2-200)', color: 'var(--color-accent-2-900)', borderRadius: 'var(--radius-lg)', padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <span style={{ fontSize: 14, fontWeight: 600 }}>Change to return</span>
              <span className="heading" style={{ fontSize: 26 }}>{fmt(Math.max(0, s.tendered - subtotal))}</span>
            </div>
          </div>
        )}

        {s.method === 'Wallet' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span style={{ fontSize: 13, fontWeight: 600 }}>Which wallet?</span>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {(['JazzCash', 'Easypaisa'] as Wallet[]).map(w => {
                const on = s.wallet === w;
                return <button key={w} onClick={() => set({ wallet: w })} style={{ cursor: 'pointer', height: 52, borderRadius: 999, display: 'grid', placeItems: 'center', fontSize: 15, fontWeight: 700, background: on ? 'var(--color-accent-2-600)' : 'transparent', color: on ? 'var(--color-bg)' : 'var(--color-text)', border: '1px solid ' + (on ? 'var(--color-accent-2-600)' : 'var(--color-divider)') }}>{w}</button>;
              })}
            </div>
          </div>
        )}

        {!cash && (
          <div style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', padding: '18px 20px', fontSize: 14, lineHeight: 1.45, color: 'var(--color-neutral-800)' }}>
            {s.method === 'Card' ? 'Tap or insert the card on the terminal, then complete the sale once it is approved.' : 'Show the shop ' + s.wallet + ' QR or number. Complete the sale once the payment notification arrives.'}
          </div>
        )}
      </div>
      <Footer><button className="btn-lg" disabled={!count} onClick={complete}>Complete sale</button></Footer>
    </div>
  );
}

export function ReceiptScreen() {
  const { s, tab } = useShop();
  const l = s.last;
  return (
    <div className="col" style={{ padding: '40px 24px 16px', gap: 22 }}>
      <div style={{ width: 96, height: 96, borderRadius: '50%', background: 'var(--color-accent-2-300)', color: 'var(--color-accent-2-900)', display: 'grid', placeItems: 'center' }}><Icon name="check" size={44} /></div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <span className="heading" style={{ fontSize: 32, lineHeight: 1.1 }}>Sale complete</span>
        {l && <span className="muted" style={{ fontSize: 14 }}>#{l.no} · {l.items} items · {l.method}</span>}
      </div>
      {l && (
        <div style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span className="muted">Total</span><span style={{ fontWeight: 700 }}>{l.totalF}</span></div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span className="muted">Received</span><span>{l.tenderedF}</span></div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span className="muted">Change</span><span>{l.changeF}</span></div>
        </div>
      )}
      <div style={{ flex: 1 }} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <button className="btn-lg" onClick={() => tab('sell')}>Next sale</button>
        <button className="btn-outline" onClick={() => tab('home')}>Back to home</button>
      </div>
    </div>
  );
}
