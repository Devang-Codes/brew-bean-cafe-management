# Brew & Bean Cafe Management System

A full stack cafe website built for the Sqrock IT Solutions internship (Task 2, Cafe Website).
It has a customer website, a separate admin dashboard, a REST API and a SQLite database.

| Part | Technology |
| --- | --- |
| Frontend | React 18, Vite, React Router, Phosphor icons, Manrope font |
| Backend | Node.js, Express, JWT authentication, bcrypt password hashing |
| Database | SQLite (a single file, created automatically on first start) |

---

## 1. Before you start (Windows)

1. Install **Node.js 20 LTS or 22 LTS** from https://nodejs.org (choose the LTS button, keep the default options).
2. Open **PowerShell** and check it worked:
   ```powershell
   node -v
   npm -v
   ```
3. Extract the ZIP. If you can, extract it to a folder such as `C:\projects\brew-bean-cafe-management` rather than a OneDrive folder. OneDrive can lock the database file while it syncs.

## 2. First time setup

Open PowerShell inside the project folder (in File Explorer, click the address bar, type `powershell`, press Enter) and run:

```powershell
npm run setup
```

This installs everything for both the client and the server, then creates a `.env` file with a random `JWT_SECRET`. It takes one to two minutes.

## 3. Run it

```powershell
npm run dev
```

Then open **http://localhost:5173** in your browser.

* The website runs on port 5173 (Vite) and talks to the API on port 5000.
* The database file `server/database/cafe.sqlite` is created on first start with the menu, tables and settings already filled in.
* Stop everything with `Ctrl + C`.

### Run it as one production server

```powershell
npm run serve
```

This builds the React app and serves it from the Express server at **http://localhost:5000**.

## 4. Accounts

### Admin account

Open **http://localhost:5173/admin/login**.

The admin account is created from the `.env` file when the server starts:

```
ADMIN_EMAIL=admin@brewandbean.example
ADMIN_PASSWORD=change_this_secure_password
```

Change `ADMIN_PASSWORD` in `.env` to your own password and restart the server. The new password is hashed and saved automatically. The admin login page is separate from the customer login, and a customer account cannot sign in to it.

### Customer accounts

Customers create their own account at **/signup**. Passwords need at least 8 characters with a letter and a number. After signing in they can order, book tables, leave reviews and open their dashboard at **/account**.

## 5. Testing

### Automatic API test

```powershell
npm test
```

This starts the server on a spare port with a temporary database and runs 50 plus checks: sign up and login rules, admin and customer separation, order totals, reservation conflicts, cancellation rules, reviews, contact messages and admin management. You should see `0 failed` at the end.

### Manual test script (about 10 minutes)

1. **Menu**: open `/menu`, search for "burger", switch categories, turn on Vegetarian only.
2. **Order**: add two items, open the cart, change quantities, pick a tip, try the promo code WELCOME10, choose a pickup time with Change, then continue to payment. You will be asked to sign up. Place the order and check the confirmation page.
3. **Customer dashboard**: open `/account`, check the order status, cancel a second pending order.
4. **Admin**: sign in at `/admin/login`, open Orders, accept the order, move it to preparing, ready, completed, then mark it paid. Refresh the customer dashboard and watch the status change. The dashboard revenue updates once an order is completed.
5. **Reservation**: open `/reserve`, pick tomorrow, 4 guests, choose a time and book. Book the same table and time again with the "Any table" option, then keep booking until the times grey out. In Admin, open Reservations and confirm one.
6. **Reviews**: submit a review from `/reviews`. It stays hidden until you approve it in Admin, Reviews.
7. **Contact**: send a message from `/contact` and read it in Admin, Messages.
8. **Menu management**: in Admin, Menu, add an item, edit its price, switch it to hidden and check that it shows as sold out on the website.
9. **Responsive and dark mode**: use the moon icon in the navigation, and narrow the browser to phone width.

## 6. Features

See **PROJECT_FEATURE_AUDIT.md** for the full checklist against the internship brief.

Highlights:

* Homepage with hero, introduction, featured items, animated tagline, how it works, carousel, reviews and FAQ
* Menu from SQLite with five categories, search, vegetarian filter and sorting
* Cart page with tip choices, promo code, pickup or dine in and pickup time, then a payment step, order tracking and cancellation
* Table reservations with live availability and conflict prevention
* Customer login, signup, profile, order history and reservation history
* Separate admin login with role checks on the server
* Admin modules: dashboard (gradient stat cards, quick actions, recent orders, live table status), menu, orders, reservations, tables, customers, promo codes, reviews, messages, settings
* Dark mode, animations (reduced motion respected), responsive down to 390px

## 6b. Look and feel

The design follows the three reference screenshots: a cream and dark brown coffee homepage with a Best Sellers row, an orange cart page, and a dark admin dashboard with colorful stat cards. Best Sellers are the three items with the most orders. Until orders exist, items marked "Show on homepage" fill the row. The drink illustration and menu pictures are vector art made for this project, so there are no photo files. Admin menu items accept a photo link if you want real photography.

Promo codes: a sample code **WELCOME10** (10 percent off the items total) is created on first start. Manage codes in Admin, Promo codes. Delete or turn off the sample before you publish.

Upgrading from the first version: if you already ran the project, just replace the files and start it again. The database is upgraded automatically and your data is kept.

## 7. Payments

Online payment is **not** integrated. Checkout records the payment method the customer plans to use (cash, UPI or card) and the admin marks the order paid when the money is collected at the cafe. Nothing on the site claims otherwise.

## 8. Project structure

```
brew-bean-cafe-management/
  client/            React app (pages, components, layouts, context, services, hooks, utils, styles)
  server/            Express API (controllers, routes, middleware, services, database, utils)
    database/schema.sql   all tables
    database/seed.js      menu, tables, settings and admin setup
  scripts/           setup-env.js and smoke-test.js
  .env.example       copy of the settings you can change
  PROJECT_FEATURE_AUDIT.md
```

## 9. Sample content to replace

The cafe name is a fictional demo. In **Admin, Settings** replace the placeholder address, phone number, email and social links. The three starter reviews are sample data. Remove them in **Admin, Reviews** before you publish the site. Menu images are built in illustrations, so the project works offline. In Admin, Menu you can paste a real photo link for any item.

## 10. Submission checklist from the internship brief

* Push the source to GitHub (`.gitignore` already excludes `node_modules`, `.env` and the database).
* Deploy and share the live link (see below).
* Take screenshots of the homepage, menu, reservation, customer dashboard and admin dashboard.
* Write a LinkedIn post about the project and tag Sqrock IT Solutions.

### Deploying

Any host that runs Node.js works. Use these commands:

* Build command: `npm install && npm run build`
* Start command: `npm start`
* Environment variables: everything in `.env.example`, with your own `JWT_SECRET` and `ADMIN_PASSWORD`.

SQLite is a file. On hosts with a temporary file system (many free tiers) the data resets on every restart, so attach a persistent disk and point `DATABASE_PATH` at it.

## 11. Troubleshooting

* **`JWT_SECRET is missing`**: run `npm run setup` or copy `.env.example` to `.env`.
* **Port already in use**: change `PORT` in `.env` (and the proxy target in `client/vite.config.js` if you use `npm run dev`).
* **`better-sqlite3` fails to install**: use Node 20 or 22 LTS. Newer or older Node versions may need Visual Studio build tools.
* **Blank page after `npm run serve`**: run `npm run build` first, then `npm start`.
* **Reset all data**: stop the server and delete `server/database/cafe.sqlite`. It is recreated on the next start.

## Visual design update

The customer-facing homepage now uses a photography-led neighbourhood-cafe direction: editorial typography, a full-width navigation bar, real cafe and food photography, restrained layouts and simpler product presentation. Menu items use their configured `image_url` when provided; otherwise the frontend uses curated Unsplash photography for common menu categories. These remote fallback photos require an internet connection. For a fully branded deployment, upload your own cafe and menu photographs and set each menu item's image URL in the admin dashboard.
