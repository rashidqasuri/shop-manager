import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

/* ───────────── types ───────────── */
export type Method = 'Cash' | 'Card' | 'Wallet';
export type Wallet = 'JazzCash' | 'Easypaisa';
export type Role = 'Owner' | 'Staff';
export type HomeLayout = 'standard' | 'drawer' | 'ledger' | 'counter';
export type Screen =
  | 'home' | 'sell' | 'cart' | 'pay' | 'receipt' | 'purchases' | 'po' | 'expenses'
  | 'close1' | 'close2' | 'close3' | 'closed' | 'settings' | 'help' | 'report' | 'reports';

/** price 0 = ask the price each time. track false = no stock (services). opts = pick one when selling, e.g. a network. */
export interface Item { id: string; name: string; price: number; cat: string; tone: string; ini: string; track?: boolean; opts?: string }
export interface SaleLine { name: string; qty: number; price: number }
export interface Sale { no: string; time: string; items: number; total: number; method: Method; wallet: Wallet | null; lines?: SaleLine[]; by?: string }
export interface Expense { time: string; cat: string; note: string; amt: number; drawer: boolean; by?: string }
export interface CartLine { key: string; itemId: string; name: string; price: number; qty: number }
/** Snapshot saved when a day is closed. */
export interface Report {
  id: string; date: string; store: string; closedAt: string; closedBy: string;
  salesCount: number; salesTotal: number; cash: number; card: number; jazz: number; easy: number;
  byItem: { name: string; qty: number; amt: number }[]; byPerson: { name: string; count: number; amt: number }[];
  expenses: { note: string; cat: string; amt: number; drawer: boolean }[]; expTotal: number; cashExp: number;
  supplierCash: number; supplierBank: number;
  float: number; expected: number; counted: number; variance: number; reason: string | null;
  notes: { d: number; n: number }[]; bankGot: number; jazzGot: number; easyGot: number; digVar: number;
  keep: number; deposit: number;
}
export type POLine = [name: string, qty: number, unit: number];
export interface PO { id: string; supplier: string; date: string; status: 'Ordered' | 'Received' | 'Paid'; lines: POLine[]; total: number; paidVia?: 'Bank' | 'Cash'; paidAt?: string | null }
export interface Closed { at: string; counted: number; expected: number; variance: number; keep: number; deposit: number; digVar: number; reason: string | null }
export interface Digital { bank: string; jazz: string; easy: string }
export interface ItemDraft { id: string | null; name: string; price: string; cat: string; stock: string; track: boolean; opts: string }
export interface ExpenseDraft { cat: string; amt: string; note: string; drawer: boolean }
export interface LastSale { no: string; items: number; method: string; totalF: string; tenderedF: string; changeF: string }

/** Saved on the device. */
interface Persisted {
  storeName: string; items: Item[]; stock: Record<string, number>;
  sales: Sale[]; expenses: Expense[]; pos: PO[]; lastSaleNo: number;
  float: number; closed: Closed | null; role: Role; homeLayout: HomeLayout; ownerName: string; staffName: string;
  pin: string; reports: Report[];
}
/** Screen-level state, reset on launch. */
interface Ui {
  screen: Screen; cart: CartLine[]; ask: { itemId: string; opt: string; price: string } | null; reportId: string | null; pinSheet: boolean; pinDraft: string; cat: string; q: string; method: Method; wallet: Wallet; tendered: number;
  last: LastSale | null; poOpen: string | null; sheet: boolean; draft: ExpenseDraft;
  counts: Record<number, number>; digital: Digital; reason: string | null; keep: number; toast: string | null;
  floatSheet: boolean; floatDraft: string; itemSheet: boolean; itemDraft: ItemDraft;
}
export type State = Persisted & Ui;

/* ───────────── constants & helpers ───────────── */
export const fmt = (n: number) => (n < 0 ? '−' : '') + 'Rs ' + Math.abs(Math.round(n)).toLocaleString('en-US');
export const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
export const TONES = ['var(--color-accent-200)', 'var(--color-accent-2-200)', 'var(--color-neutral-300)', 'var(--color-accent-2-300)', 'var(--color-accent-300)', 'var(--color-neutral-200)'];
export const mkIni = (n: string) => n.split(/[^A-Za-z0-9]+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
export const DENOMS = [5000, 1000, 500, 100, 50, 20, 10];
export const EXP_CATS = ['Supplies', 'Staff', 'Transport', 'Utilities', 'Rent', 'Other'];
export const REASONS = ['Gave extra change', 'Unrecorded expense', 'Counting error', 'Other'];
export const now = () => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
export const pt = (t: string) => { let [h, m] = t.split(':').map(Number); const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return h + ':' + String(m).padStart(2, '0') + ' ' + ap; };
export const today = () => new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '');
export const digits = (v: string) => v.replace(/[^0-9]/g, '');

export const dateKey = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
export const longDate = () => new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).replace(',', '');
export const optsOf = (it: Item) => (it.opts || '').split(',').map(x => x.trim()).filter(Boolean);
export const isTracked = (it: Item) => it.track !== false;

const po = (id: string, supplier: string, date: string, status: PO['status'], lines: POLine[]): PO =>
  ({ id, supplier, date, status, lines, total: sum(lines.map(l => l[1] * l[2])) });

const SEED_ITEMS: [string, string, number, string, number][] = [
  ['p1', 'Basmati rice 5kg', 2350, 'Grocery', 18], ['p2', 'Cooking oil 1L', 590, 'Grocery', 4],
  ['p3', 'Sugar 1kg', 165, 'Grocery', 42], ['p4', 'Chakki atta 10kg', 1280, 'Grocery', 11],
  ['p5', 'Tea leaves 475g', 1150, 'Grocery', 9], ['p6', 'Milk pack 1L', 260, 'Dairy', 3],
  ['p7', 'Eggs, dozen', 380, 'Dairy', 14], ['p8', 'Yogurt 500g', 190, 'Dairy', 8],
  ['p9', 'Biscuits family', 120, 'Snacks', 36], ['p10', 'Soft drink 1.5L', 210, 'Snacks', 24],
  ['p11', 'Bath soap', 95, 'Household', 30], ['p12', 'Detergent 1kg', 420, 'Household', 5],
];
const seedItems = (): Item[] => SEED_ITEMS.map((r, i) => ({ id: r[0], name: r[1], price: r[2], cat: r[3], tone: TONES[i % TONES.length], ini: mkIni(r[1]) }));
const seedStock = () => Object.fromEntries(SEED_ITEMS.map(r => [r[0], r[4]]));

/** QASURI STUDIO list (from Shop_Billing.html). Price 0 = ask each time; services don't track stock. */
const MY_ITEMS: [string, number, string, boolean, string?][] = [
  ['Photocopy (B/W)', 20, 'Services', false], ['Print (B/W)', 30, 'Services', false], ['Color Print', 100, 'Services', false],
  ['Passport Photos 6UP', 300, 'Services', false], ['Lamination', 50, 'Services', false], ['Scanning', 50, 'Services', false],
  ['Biometric Verification', 300, 'Services', false], ['Rubber Stamp', 1500, 'Products', false],
  ['Mobile Package', 0, 'Products', false, 'Jazz, Ufone, Telenor, Zong'], ['Stationery', 0, 'Products', false],
  ['Traffic Challan', 0, 'Services', false], ['Others', 0, 'Services', false],
];
export const myItems = (): Item[] => MY_ITEMS.map((r, i) => ({ id: 'q' + (i + 1), name: r[0], price: r[1], cat: r[2], track: r[3], opts: r[4], tone: TONES[i % TONES.length], ini: mkIni(r[0]) }));

/** First launch: your shop, your items, no transactions. */
export function freshData(): Persisted {
  return {
    storeName: 'QASURI STUDIO', items: myItems(), stock: {}, sales: [], expenses: [], pos: [], lastSaleNo: 1000,
    float: 0, closed: null, role: 'Owner', homeLayout: 'standard', ownerName: 'Owner', staffName: 'Staff', pin: '', reports: [],
  };
}

/** Practice data (the original design's sample store). */
export function demoData(): Persisted {
  return {
    storeName: 'Rehmat General Store', items: seedItems(), stock: seedStock(),
    sales: ([['2031', '09:42', 3, 1840, 'Cash'], ['2032', '10:15', 1, 380, 'Cash'], ['2033', '10:58', 5, 4270, 'Card'], ['2034', '11:31', 2, 750, 'Wallet', 'JazzCash'], ['2035', '12:20', 4, 3115, 'Cash'], ['2036', '13:05', 2, 1450, 'Cash'], ['2037', '14:40', 6, 5980, 'Card'], ['2038', '15:12', 3, 2260, 'Cash'], ['2039', '16:03', 2, 470, 'Wallet', 'Easypaisa']] as const)
      .map(r => ({ no: r[0], time: r[1], items: r[2], total: r[3], method: r[4] as Method, wallet: (r[5] ?? null) as Wallet | null })),
    expenses: [
      { time: '08:30', cat: 'Utilities', note: 'Internet bill', amt: 2500, drawer: false },
      { time: '09:10', cat: 'Supplies', note: 'Shopping bags', amt: 1200, drawer: true },
      { time: '12:45', cat: 'Staff', note: 'Lunch & tea', amt: 650, drawer: true },
      { time: '14:05', cat: 'Transport', note: 'Delivery rickshaw', amt: 400, drawer: true },
    ],
    pos: [
      po('PO-1042', 'Al-Noor Traders', 'Due today', 'Ordered', [['Basmati rice 5kg', 10, 2050], ['Cooking oil 1L', 24, 520], ['Sugar 1kg', 40, 142]]),
      po('PO-1041', 'Fresh Valley Dairy', 'Delivered 6 Dec', 'Received', [['Milk pack 1L', 36, 228], ['Eggs, dozen', 15, 330]]),
      { ...po('PO-1039', 'City Wholesale', 'Delivered 3 Dec', 'Paid', [['Detergent 1kg', 20, 365], ['Bath soap', 48, 78]]), paidVia: 'Bank', paidAt: null },
    ],
    lastSaleNo: 2039, float: 5000, closed: null, role: 'Owner', homeLayout: 'standard', ownerName: 'Imran', staffName: 'Bilal', pin: '', reports: [],
  };
}

const freshUi = (): Ui => ({
  screen: 'home', cart: [], ask: null, reportId: null, pinSheet: false, pinDraft: '', cat: 'All', q: '', method: 'Cash', wallet: 'JazzCash', tendered: 0, last: null, poOpen: null,
  sheet: false, draft: { cat: 'Supplies', amt: '', note: '', drawer: true },
  counts: {}, digital: { bank: '', jazz: '', easy: '' }, reason: null, keep: 5000, toast: null,
  floatSheet: false, floatDraft: '', itemSheet: false, itemDraft: { id: null, name: '', price: '', cat: '', stock: '', track: false, opts: '' },
});

const LS = 'shopmgr-v2';
const PERSIST_KEYS: (keyof Persisted)[] = ['storeName', 'items', 'stock', 'sales', 'expenses', 'pos', 'lastSaleNo', 'float', 'closed', 'role', 'homeLayout', 'ownerName', 'staffName', 'pin', 'reports'];
function load(): Persisted {
  try { const d = JSON.parse(localStorage.getItem(LS) || 'null'); if (d && Array.isArray(d.items)) { const p: Persisted = { ...freshData(), ...d }; if (p.pin) p.role = 'Staff'; return p; } /* with a PIN the app opens in Staff mode */ } catch { /* ignore */ }
  return freshData();
}

/* ───────────── derived numbers ───────────── */
export function calc(s: State) {
  const by = (m: Method) => sum(s.sales.filter(x => x.method === m).map(x => x.total));
  const cashSales = by('Cash'), cardSales = by('Card'), walletSales = by('Wallet');
  const jazz = sum(s.sales.filter(x => x.wallet === 'JazzCash').map(x => x.total));
  const easy = sum(s.sales.filter(x => x.wallet === 'Easypaisa').map(x => x.total));
  const cashExp = sum(s.expenses.filter(e => e.drawer).map(e => e.amt));
  const allExp = sum(s.expenses.map(e => e.amt));
  const poCash = sum(s.pos.filter(p => p.paidVia === 'Cash').map(p => p.total));
  const float = s.float;
  const expected = float + cashSales - cashExp - poCash;
  const counted = sum(DENOMS.map(d => d * (s.counts[d] || 0)));
  const dg = s.digital;
  const digVar = (Number(dg.bank) || 0) - cardSales + (Number(dg.jazz) || 0) - jazz + (Number(dg.easy) || 0) - easy;
  return { float, cashSales, cardSales, walletSales, jazz, easy, salesTotal: cashSales + cardSales + walletSales, cashExp, allExp, poCash, expected, counted, variance: counted - expected, digVar };
}
export type Calc = ReturnType<typeof calc>;

/* ───────────── store ───────────── */
type Patch = Partial<State> | ((s: State) => Partial<State>);
interface Ctx {
  s: State; c: Calc; set: (p: Patch) => void; flash: (m: string) => void;
  go: (screen: Screen) => void; tab: (t: 'home' | 'sell' | 'purchases' | 'expenses' | 'close') => void;
  owner: boolean; who: string;
  startCount: () => void; resetDemo: () => void; startNewDay: () => void; startFresh: (useMyItems: boolean) => void;
}
const ShopCtx = createContext<Ctx | null>(null);

export function ShopProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>(() => ({ ...load(), ...freshUi() }));
  const toastT = useRef<number>();

  useEffect(() => {
    try { localStorage.setItem(LS, JSON.stringify(Object.fromEntries(PERSIST_KEYS.map(k => [k, s[k]])))); } catch { /* ignore */ }
  }, PERSIST_KEYS.map(k => s[k])); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => window.clearTimeout(toastT.current), []);

  const set = useCallback((p: Patch) => setS(st => ({ ...st, ...(typeof p === 'function' ? p(st) : p) })), []);
  const flash = useCallback((m: string) => {
    window.clearTimeout(toastT.current); set({ toast: m });
    toastT.current = window.setTimeout(() => set({ toast: null }), 2200);
  }, [set]);

  const value = useMemo<Ctx>(() => {
    const c = calc(s);
    const owner = s.role === 'Owner';
    return {
      s, c, set, flash, owner, who: owner ? s.ownerName : s.staffName,
      go: screen => set({ screen }),
      tab: t => set(st => ({ screen: t === 'close' ? (st.closed ? 'closed' : 'close1') : t, sheet: false })),
      // Counting starts from zero; bank & wallet entries start blank.
      startCount: () => set({ screen: 'close2', counts: {}, reason: null, digital: { bank: '', jazz: '', easy: '' } }),
      resetDemo: () => { set({ ...demoData(), role: 'Owner', homeLayout: s.homeLayout, cart: [], screen: 'home' }); flash('Practice data loaded'); },
      // Wipe all transactions (and optionally reset the item list) but keep names, PIN and settings.
      startFresh: useMyItems => {
        set(st => ({
          sales: [], expenses: [], pos: [], closed: null, reports: [], lastSaleNo: 1000, float: 0, cart: [], counts: {}, reason: null,
          digital: { bank: '', jazz: '', easy: '' }, screen: 'home',
          ...(useMyItems ? { items: myItems(), stock: {} } : {}),
          ...(st.storeName === 'Rehmat General Store' ? { storeName: 'QASURI STUDIO', ownerName: 'Owner', staffName: 'Staff' } : {}),
        }));
        flash('Fresh start · ready for today');
      },
      startNewDay: () => {
        const keep = s.closed?.keep ?? s.float;
        set(st => ({ sales: [], expenses: [], pos: st.pos.filter(o => o.status !== 'Paid').map(o => ({ ...o, paidAt: null })), float: keep, closed: null, counts: {}, reason: null, digital: { bank: '', jazz: '', easy: '' }, screen: 'home' }));
        flash('New day started · opening cash ' + fmt(keep));
      },
    };
  }, [s, set, flash]);

  return <ShopCtx.Provider value={value}>{children}</ShopCtx.Provider>;
}

export function useShop() {
  const v = useContext(ShopCtx);
  if (!v) throw new Error('useShop outside ShopProvider');
  return v;
}
