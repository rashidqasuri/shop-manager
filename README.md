# Shop Manager

Android-first shop app built from the Claude Design handoff (`design/project/Shop Manager.dc.html`), in the Organic design system, with amounts in PKR.

React 18 + TypeScript + Vite. It is set up for **Capacitor**, so the same build ships as an Android app.

## Run

```bash
npm install
npm run dev        # http://localhost:5173 (use the browser's phone view)
npm run build      # type-check + production build into dist/
```

## Get the APK without Android Studio

GitHub builds it automatically on every push to `main` (`.github/workflows/android-apk.yml`).
Open the repo on GitHub → **Actions** → latest **Build Android APK** run → **Artifacts** → download **ShopManager-apk** (a zip with `ShopManager.apk` inside).
To build without a code change: Actions → Build Android APK → **Run workflow**.

Every build is signed with the same debug key (`ci/debug.keystore`), so a new APK installs over the old one and keeps the shop's data. This key is for installing on your own phones only; the Play Store needs a separate release key.

## Make the Android app (APK) with Android Studio

Needs **Node.js 24+** and **Android Studio** (it includes the Android SDK and Java).

```bash
npx cap add android          # once; creates the android/ folder
npm run android:sync         # build the web app and copy it into android/ (run after every change)
npm run android:open         # opens the project in Android Studio
```

In Android Studio, wait for "Gradle sync" to finish, then:
- **Test APK:** **Build → Build App Bundle(s) / APK(s) → Build APK(s)**. Click **locate** in the popup; the file is `android/app/build/outputs/apk/debug/app-debug.apk`.
- **Play Store:** **Build → Generate Signed App Bundle / APK** → Android App Bundle → create a keystore and **keep it safe** (you need the same one for every update).

Change `appId` in `capacitor.config.ts` (e.g. `com.yourname.shopmanager`) **before** running `npx cap add android`. Play Store steps are in `design/project/App Guide.md` §4.

## What's in it

| Area | Where |
|---|---|
| State, demo data, cash maths (`calc`), saving on the device | `src/state.tsx` |
| Icons, sheet, chips, shared bits | `src/ui.tsx`, `src/styles/app.css` |
| Design tokens (copied from the handoff, with fonts bundled locally) | `src/styles/organic.css` |
| Home (4 layouts) + Opening cash sheet | `src/screens/Home.tsx` |
| Sell → Cart → Payment (Cash / Card / JazzCash / Easypaisa) → Receipt | `src/screens/Sell.tsx` |
| Purchases, PO detail, Expenses + Add-expense sheet | `src/screens/PurchasesExpenses.tsx` |
| Close day 1-2-3 + Day closed summary | `src/screens/CloseDay.tsx` |
| Settings, How to use, item editor | `src/screens/Settings.tsx` |

**Your shop (QASURI STUDIO):** a fresh install starts with the QASURI STUDIO item list from `Shop_Billing.html`. Price 0 means "type the amount at the sale", *options* (e.g. Mobile Package → Jazz/Ufone/Telenor/Zong) are picked at the sale, and services don't track stock. **Settings → Start fresh** wipes all sales, expenses, orders and reports (optionally resets the item list).

**People:** Owner and Staff names, optional Owner PIN (with a PIN the app opens in Staff mode; staff can't change items/settings or pay suppliers). Every sale and expense records who made it.

**Closing report:** saved automatically when the day is closed. It shows sales by payment method, by item and by person, expenses, the cash count with notes, bank and wallet checks, the deposit and the float. Share it as WhatsApp text from *Day closed* or **Settings → Closing reports** (last 120 days are kept).

**Cash logic:** expected = opening cash + cash sales − expenses paid from the drawer − supplier payments made in cash. Variance = counted − expected. Bank and wallet amounts are checked against card, JazzCash and Easypaisa sales. If anything doesn't match, a reason is required before the day can close.

## Changes from the prototype

- **Phone frame removed:** the mock frame, status bar and gesture bar are gone. The app runs full-screen and respects Android safe areas. The Android back button closes an open sheet first, then goes back one screen.
- **Tweaks panel moved into Settings:**
  - The Owner/Staff role is set in **Settings**.
  - The alternate home designs 1b, 1c and 1d are choices under **Settings → Home layout**: Drawer-first, Day ledger and Counter mode. Their buttons work.
  - "Pre-fill count" is removed. Counting starts at zero and the bank and wallet boxes start empty.
- **More data is saved:** sales, expenses, purchase orders, the opening cash and the closed day are saved on the device. The prototype saved only the store name, items and stock.
- **Start new day:** this button on the Day closed screen clears the day's sales and expenses and removes paid orders. It makes tomorrow's float the new opening cash.
- **Receiving stock adds to stock:** *Mark as received* adds the delivered quantities to items with the same name.
- **Real date:** the date shown is today's date, not the fixed "Mon 7 Dec".
- **Typed counts:** you can type a number into each note count as well as use + and −.
