import { useEffect } from 'react';
import { ShopProvider, useShop, type Screen } from './state';
import { Icon, type IconName } from './ui';
import { FloatSheet, Home } from './screens/Home';
import { AskSheet, CartScreen, PayScreen, ReceiptScreen, SellScreen } from './screens/Sell';
import { ReportScreen, ReportsList } from './screens/Report';
import { ExpenseSheet, ExpensesScreen, POScreen, PurchasesScreen } from './screens/PurchasesExpenses';
import { Close1, Close2, Close3, ClosedScreen } from './screens/CloseDay';
import { HelpScreen, ItemSheet, PinSheet, SettingsScreen } from './screens/Settings';

type Tab = 'home' | 'sell' | 'purchases' | 'expenses' | 'close';
const TAB_OF: Record<Screen, Tab> = {
  home: 'home', receipt: 'home', settings: 'home', help: 'home', sell: 'sell', cart: 'sell', pay: 'sell',
  purchases: 'purchases', po: 'purchases', expenses: 'expenses', close1: 'close', close2: 'close', close3: 'close', closed: 'close', report: 'close', reports: 'home',
};
const NAV: [Tab, string, IconName][] = [['home', 'Home', 'home'], ['sell', 'Sell', 'cart'], ['purchases', 'Purchases', 'truck'], ['expenses', 'Expenses', 'wallet'], ['close', 'Close day', 'banknote']];
const WITH_NAV: Screen[] = ['home', 'sell', 'purchases', 'expenses', 'close1', 'closed'];
/** Where the Android back button goes from each screen. */
const BACK: Partial<Record<Screen, Screen>> = {
  cart: 'sell', pay: 'cart', receipt: 'home', po: 'purchases', settings: 'home', help: 'settings',
  close2: 'close1', close3: 'close2', reports: 'settings', sell: 'home', purchases: 'home', expenses: 'home', close1: 'home', closed: 'home',
};

function CurrentScreen({ screen }: { screen: Screen }) {
  switch (screen) {
    case 'home': return <Home />;
    case 'sell': return <SellScreen />;
    case 'cart': return <CartScreen />;
    case 'pay': return <PayScreen />;
    case 'receipt': return <ReceiptScreen />;
    case 'purchases': return <PurchasesScreen />;
    case 'po': return <POScreen />;
    case 'expenses': return <ExpensesScreen />;
    case 'close1': return <Close1 />;
    case 'close2': return <Close2 />;
    case 'close3': return <Close3 />;
    case 'closed': return <ClosedScreen />;
    case 'settings': return <SettingsScreen />;
    case 'help': return <HelpScreen />;
    case 'report': return <ReportScreen />;
    case 'reports': return <ReportsList />;
  }
}

function Shell() {
  const { s, set, tab } = useShop();
  const active = TAB_OF[s.screen];
  const showNav = WITH_NAV.includes(s.screen);

  // Hardware / browser back: close an open sheet first, then step back a screen.
  useEffect(() => {
    history.pushState(null, '');
    const onPop = () => {
      history.pushState(null, '');
      set(st => {
        if (st.sheet || st.floatSheet || st.itemSheet || st.ask || st.pinSheet) return { sheet: false, floatSheet: false, itemSheet: false, ask: null, pinSheet: false };
        const b = st.screen === 'report' ? (st.reportId === null && st.closed ? 'closed' : 'reports') : BACK[st.screen];
        return b ? { screen: b } : {};
      });
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [set]);

  return (
    <div className="app">
      <div className="body">
        <CurrentScreen screen={s.screen} />
        {s.sheet && <ExpenseSheet />}
        {s.itemSheet && <ItemSheet />}
        {s.floatSheet && <FloatSheet />}
        {s.ask && <AskSheet />}
        {s.pinSheet && <PinSheet />}
        {s.toast && <div className="toast" role="status">{s.toast}</div>}
      </div>
      {showNav ? (
        <nav className="nav-bar">
          {NAV.map(([k, label, icon]) => {
            const on = k === active;
            return (
              <button key={k} className="nav-item" onClick={() => tab(k)} aria-current={on ? 'page' : undefined}>
                <div className="nav-pill" style={{ background: on ? 'var(--color-accent-200)' : 'transparent', color: on ? 'var(--color-accent-800)' : 'var(--color-neutral-800)' }}><Icon name={icon} /></div>
                <span style={{ fontSize: 12, fontWeight: on ? 700 : 500 }}>{label}</span>
              </button>
            );
          })}
        </nav>
      ) : <div className="safe-bottom" />}
    </div>
  );
}

export default function App() {
  return <ShopProvider><Shell /></ShopProvider>;
}
