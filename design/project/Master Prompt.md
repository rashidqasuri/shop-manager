# Master Prompt — Shop Management Mobile App

Copy the prompt below. Change only the values in the **[CONFIG]** block (business type, name, currency, items, and so on) to get the same app for a different business.

---

```
Design and build a fully interactive, high-fidelity MOBILE app prototype for a small-business
management system. It must feel like a real working app, not a static mockup.

[CONFIG] — edit these
- Business type: General retail / kirana store        (e.g. Pharmacy, Clothing, Bakery, Mobile shop, Hardware, Café)
- Store name: Rehmat General Store
- Owner name / Staff name: Imran / Bilal
- Platform: Android (Material-style bottom navigation, status bar, gesture bar)
- Currency: PKR, formatted "Rs 12,450"
- Cash denominations: 5000, 1000, 500, 100, 50, 20, 10
- Non-cash accounts at close: Bank account (card sales), JazzCash, Easypaisa (wallet chosen at payment)
- Payment methods: Cash, Card, Wallet (JazzCash/Easypaisa style)
- Product categories: Grocery, Dairy, Snacks, Household
- Sample items (10–12) with name, price, category, stock, chosen to fit the business type
- Expense categories: Supplies, Staff, Transport, Utilities, Rent, Other
- Suppliers (3): realistic local names fitting the business type
- Visual style: warm, rounded, friendly (cream background, terracotta primary, sage secondary,
  a rounded display font for headings plus a clean sans for body, pill buttons, large radii, Lucide icons)
- Language: English (optionally Urdu labels)

SCREENS & FEATURES
1. Home / Dashboard
   - Store name, date, greeting, settings (gear) button
   - "Opening cash" pill → bottom sheet to set it (presets + numeric input)
   - Sales-today card: big total, number of sales, hourly bar chart, cash/card/wallet split
   - Tiles: Cash expected in drawer, Expenses today
   - Alerts: unpaid supplier deliveries, orders arriving today (tap → order detail)
   - "End of day" card → Close day; recent sales list; floating "New sale" button
2. Sell (POS)
   - Search, category chips, 2-column product grid with stock badge ("Low · 3" when ≤5)
   - Tap to add (qty badge), sticky cart bar → Cart (qty steppers, total, tax-included note)
   - Payment: Cash / Card / Wallet (when Wallet, choose JazzCash or Easypaisa). For cash: quick tendered amounts (Exact, next 500, next 1000,
     5000) and the change to return. Complete sale → receipt screen (Next sale / Home)
   - A completed sale is added to the sales list and reduces stock
3. Purchases
   - Summary: To pay suppliers, On order
   - Purchase orders with status tags: On order → Unpaid (received) → Paid
   - Detail: line items, total; "Mark as received"; pay by bank or from the cash drawer
     (disabled if the drawer doesn't have enough cash); only the Owner can pay
4. Expenses
   - Today's total and the amount paid from the drawer; list of entries
   - "Add expense" bottom sheet: amount, category chips, note, "Paid from cash drawer" switch
5. Close day (the key flow, 3 steps)
   - Step 1: Expected cash = Opening cash + Cash sales − Cash expenses − Cash supplier payments
     (with a breakdown; non-cash amounts listed separately; pending alerts)
   - Step 2: Count by denomination with +/- steppers, live counted total, variance pill
     (Balanced / Short Rs X / Over Rs X); optionally pre-filled. Below it, "Bank & digital wallets":
     enter the amount received in each account vs expected (card sales / wallet sales) → Matched / Short / Over
   - Step 3: Review the variance; if not zero, a reason is REQUIRED (Gave extra change,
     Unrecorded expense, Counting error, Other); choose the float for tomorrow; show Deposit = Counted − Float
   - Day closed: summary (sales, split, expenses, expected, counted, variance + reason,
     deposit, float, closed by + time); Home shows a "Day closed" banner
6. Settings
   - Edit store name (updates everywhere)
   - Items list: add, edit, delete (name, price, stock, category; new categories allowed);
     new categories appear in the Sell chips automatically
   - "How to use" screen with 6 numbered steps
   - Restore demo data
   - Save the store name, items and stock on the device

ROLES
- Owner and Staff toggle (staff cannot pay suppliers; the greeting changes)

ALSO SHOW
- 3 alternate Home designs using the same live data: (a) Drawer-first, with big soft circles for
  cash and sales; (b) Day ledger, a timeline of every money in/out with the running drawer balance;
  (c) Counter mode, with 4 big action tiles for staff

QUALITY BAR
- Realistic data for the chosen business type, no lorem ipsum
- Toasts for actions, disabled states, 44px+ touch targets, smooth state changes
- All numbers recompute live (selling, expenses or payments change expected cash everywhere)
```

---

### Quick variations (change only these lines)
- **Pharmacy:** Business type: Pharmacy · Categories: Tablets, Syrups, Baby care, Personal care · Items: medicines with batch/expiry · add an "Expiring soon" alert.
- **Clothing:** Business type: Clothing store · Categories: Men, Women, Kids, Accessories · Items carry size/colour variants.
- **Café:** Business type: Café · Categories: Hot drinks, Cold drinks, Snacks, Meals · replace stock with "available today" toggles · add table/takeaway choice at checkout.
- **Mobile shop:** Business type: Mobile & accessories · Categories: Phones, Chargers, Covers, Repairs · add IMEI field on phone sales and a repair-job tracker.
