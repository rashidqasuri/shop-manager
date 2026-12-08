# Shop Manager — App Guide

## 1. What the app is
A mobile app (Android-first) for small shop owners and their counter staff. It handles:
- **Dashboard (Home)** — today's sales, an hourly chart, cash expected in the drawer, today's expenses, supplier alerts and recent sales.
- **Sell (POS)** — search or tap products, review the cart, take payment by Cash, Card or Wallet, calculate change, show a receipt and reduce stock.
- **Purchases** — purchase orders from suppliers: On order → Received → Paid (by bank or from the cash drawer).
- **Expenses** — record shop expenses by category and mark whether the cash came from the drawer.
- **Close day** — the end-of-day cash count:
  1. Shows expected cash (opening cash + cash sales − cash expenses − cash supplier payments).
  2. Count each note (Rs 5000 … Rs 10), then enter what arrived in the bank account and digital wallets (JazzCash/Easypaisa) and compare with card and wallet sales.
  3. Shows whether the drawer balances, is short or is over. A reason is required for any mismatch. Choose tomorrow's float; the app shows the bank deposit.
  4. Shows the day-closed summary.
- **Settings** — change the store name; add, edit or delete items (name, price, stock, category); How to use; restore the demo data.
- **Roles** — Owner and Staff. Staff cannot pay suppliers.

## 2. How it works (logic)
- **Expected cash** = Opening cash + Cash sales − Cash expenses − Supplier payments made in cash.
- **Variance** = Counted cash − Expected cash. 0 means balanced, below 0 is short, above 0 is over.
- **Deposit** = Counted cash − Float kept for tomorrow.
- Card and Wallet sales and bank-paid expenses are counted in totals but **not** in the drawer.
- A sale reduces item stock. Items with 5 or fewer in stock show **Low**.
- The store name, items and stock are saved on the device (localStorage in the prototype). Sales, expenses and POs are demo data for one day.

## 3. How to use (for the shopkeeper)
1. **Start the day:** on Home, tap Opening cash and enter the cash in the drawer.
2. **Sell:** open the Sell tab, tap products, then Review → Take payment → Cash/Card/Wallet → Complete sale.
3. **Purchases:** when stock arrives, tap Mark as received, then pay by bank or from the drawer.
4. **Expenses:** tap Add expense and enter the amount, category and note. Switch on "Paid from cash drawer" if the cash came from the drawer.
5. **Close day:** check the expected cash, count the notes and coins, pick a reason if short or over, choose the float, then Close day.
6. **Settings (gear icon on Home):** change the store name and add or edit items.

## 4. Making it live on Android (steps)
The current file is a high-fidelity **design prototype** in HTML. For a real Play Store app:

**Option A — fastest (WebView / PWA wrapper)**
1. Export the design as a standalone HTML file.
2. Build it as a web app (React + Vite), using the screens and logic from this prototype.
3. Wrap it with **Capacitor**: `npm i @capacitor/core @capacitor/cli @capacitor/android` → `npx cap init` → `npx cap add android`.
4. Open it in **Android Studio** (`npx cap open android`) and test on a phone.
5. Add the native plugins you need: barcode scanner, a Bluetooth thermal printer for receipts, and SQLite for offline data.

**Option B — native-quality (recommended for a long-term product)**
1. Rebuild in **Flutter** or **React Native (Expo)** with this design as the spec.
2. Local database: **SQLite / Drift / WatermelonDB** (works offline).
3. Cloud sync and login: **Firebase** or **Supabase** (phone OTP login, multiple devices, owner and staff accounts).
4. Add a barcode scanner (camera), receipt printing, and PDF/WhatsApp share of the day-close report.

**Publishing**
1. Create a Google Play Console account (one-time USD 25 fee).
2. Generate a signed **AAB** (Android Studio → Build → Generate Signed Bundle).
3. Prepare the app icon, screenshots, a short and full description, and a privacy policy URL.
4. Upload to **Internal testing** → **Closed testing** (Google requires testers for new personal accounts) → **Production**.
5. Fill in the Data safety form and the content rating questionnaire, then submit for review.

## 5. Suggested next features
Barcode scanning · Bluetooth receipt printing · Customer credit (khata) · Urdu language · Multi-store · Monthly reports · Cloud backup.
