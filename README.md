
# ☕ Brew & Bean — Cafe Management System

**A Full-Stack Cafe Management Platform | React · Vite · Node.js · Express · SQLite**

Brew & Bean is a full-stack cafe management application developed for the Sqrock IT Solutions Web Development Internship. It combines a customer-facing cafe website with a separate administrator dashboard and REST API.

Customers can explore the menu, place orders, reserve tables, manage their accounts, and submit reviews. Administrators can manage menu items, orders, reservations, tables, customers, promo codes, reviews, messages, and cafe settings.

<p align="center">

  **🌐 Live Demo:** [Visit Brew & Bean](https://brew-bean-cafe-management.onrender.com)

  **💻 GitHub Repository:** [Devang-Codes/brew-bean-cafe-management](https://github.com/Devang-Codes/brew-bean-cafe-management)

</p>

---

## ✨ Features

### 👤 Customer Features

- **Customer Authentication:** Sign up and sign in with password hashing.
- **Menu Discovery:** Browse menu items across five categories.
- **Search & Filtering:** Search menu items, filter by category, and view vegetarian options.
- **Sorting:** Sort menu items.
- **Shopping Cart:** Add items, update quantities, and manage cart contents.
- **Checkout:** Select tips, apply promo codes, and choose pickup or dine-in options.
- **Pickup Scheduling:** Select a preferred pickup time.
- **Order Tracking:** View order history and order status through the customer dashboard.
- **Order Cancellation:** Cancel eligible pending orders.
- **Table Reservations:** Select a date, guest count, and time slot with availability checks.
- **Reservation History:** View and manage customer reservations.
- **Reviews:** Submit reviews for administrator approval.
- **Customer Profile:** Access account information and dashboard at `/account`.

### 🛡️ Administrator Features

- **Separate Admin Login:** Dedicated administrator login at `/admin/login`.
- **Role-Based Access:** Server-side authorization separates customer and administrator permissions.
- **Dashboard:** View statistics, quick actions, recent orders, and table status.
- **Menu Management:** Add, edit, hide, and manage menu items and prices.
- **Order Management:** Review and update order statuses.
- **Reservation Management:** View and manage table reservations.
- **Table Management:** Manage cafe tables.
- **Customer Management:** Access customer records.
- **Promo Code Management:** Create and manage promotional codes.
- **Review Management:** Review and approve customer feedback.
- **Message Management:** View customer contact messages.
- **Settings Management:** Update cafe information and settings.

### 🎨 UI & Experience

- Responsive customer website and admin dashboard.
- Dark mode.
- Animated interface with reduced-motion support.
- Cream and dark-brown cafe-inspired homepage.
- Featured menu items and Best Sellers section.
- Separate cart experience with an orange visual theme.
- Admin dashboard with colorful statistic cards.
- Responsive layouts designed for mobile screens.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, React Router |
| UI & Icons | Phosphor Icons, Manrope Font |
| Backend | Node.js, Express.js |
| Database | SQLite |
| Authentication | JWT |
| Password Security | bcrypt |
| API Architecture | REST API |
| Hosting | Render |

### Key Technical Details

- React frontend with React Router.
- Express backend for application APIs and business logic.
- SQLite relational database.
- JWT-based authentication for protected sessions.
- bcrypt password hashing.
- Separate customer and administrator access.
- Database tables for users, menu items, orders, reservations, tables, reviews, messages, promo codes, and settings.

---

## ⚙️ Requirements

- **Node.js:** Version 20 LTS or 22 LTS recommended.
- **npm:** Installed with Node.js.
- **Visual Studio Code:** Recommended code editor.

---

## 🚀 Installation & Setup

Follow these steps to run Brew & Bean locally on Windows.

### 1. Install Node.js

Download and install the LTS version from:

[https://nodejs.org](https://nodejs.org)

Verify the installation using PowerShell:

```powershell
node -v
npm -v
```

### 2. Extract and Open the Project

Extract the project ZIP.

For best results, use a local directory such as:

```text
C:\projects\brew-bean-cafe-management
```

Avoid extracting the project inside a OneDrive-synced folder because file synchronization can interfere with SQLite database files.

Open the project folder in Visual Studio Code.

### 3. First-Time Setup

Open PowerShell in the project root and run:

```powershell
npm run setup
```

This command:

- Installs dependencies for the frontend and backend.
- Creates the local `.env` file.
- Generates a random `JWT_SECRET`.

### 4. Configure Administrator Credentials

Open `.env` and configure your private administrator credentials:

```env
ADMIN_EMAIL=your-admin-email@example.com
ADMIN_PASSWORD=your-own-secure-password
```

Replace the demonstration values with your own credentials.

The administrator account is created from the `.env` configuration when the server starts. The password is hashed and saved automatically.

**Important:** Never publish your `.env` file, JWT secret, or administrator password on GitHub.

### 5. Start the Application

Run:

```powershell
npm run dev
```

Open the website:

**http://localhost:5173**

The application uses:

- Frontend: Vite on port `5173`.
- Backend: Express API on port `5000`.
- Database: `server/database/cafe.sqlite`.

The SQLite database is created automatically on first start with the menu, tables, and settings populated.

Stop the application using:

```text
Ctrl + C
```

### 6. Run as a Single Production Server

Alternatively, build and serve the application through Express:

```powershell
npm run serve
```

This builds the React application and serves it from the backend at:

**http://localhost:5000**

---

## 🔐 Account & Authentication

### Administrator Account

Open the separate administrator login page:

**http://localhost:5173/admin/login**

The administrator account is created using the values in `.env` when the server starts.

- Administrator login is separate from customer login.
- Customer accounts cannot sign in to the administrator dashboard.
- Passwords are hashed before being stored.
- Server-side role checks protect administrative operations.

### Customer Account

Customers can create accounts through:

**http://localhost:5173/signup**

Password requirements:

- At least 8 characters.
- Must contain a letter and a number.

After signing in, customers can place orders, reserve tables, submit reviews, and access their dashboard at:

**http://localhost:5173/account**

---

## 📋 Main Application Workflows

### 🛒 Customer Order Workflow

1. Browse the menu.
2. Add items to the cart.
3. Update quantities and select a tip.
4. Apply a promotional code if available.
5. Choose pickup or dine-in.
6. Select a pickup time.
7. Sign in or create a customer account.
8. Submit the order.
9. Track order status through the customer dashboard.

### 🪑 Table Reservation Workflow

1. Open the reservation page.
2. Select a reservation date.
3. Choose the number of guests.
4. Check available time slots.
5. Submit the reservation.
6. Administrator reviews and manages the reservation.

The application checks table availability and prevents conflicting reservations.

### 🛡️ Administrator Order Workflow

Administrators can manage the order lifecycle:

```text
Review → Accept → Preparing → Ready → Completed
```

The administrator can also record the payment status after collecting payment at the cafe.

---

## 🧪 Testing

### Automatic API Test Suite

Run:

```powershell
npm test
```

The automated test suite starts the server on a spare port with a temporary database and executes more than 50 checks.

Test coverage includes:

- Customer registration and login rules.
- Administrator and customer role separation.
- Order total calculations.
- Reservation conflict prevention.
- Cancellation rules.
- Reviews and contact messages.
- Administrator management operations.

A successful run should finish with:

```text
0 failed
```

### Manual Testing Checklist

- [ ] Open the menu and search for a burger.
- [ ] Switch between menu categories.
- [ ] Enable the Vegetarian filter.
- [ ] Add items to the cart and change quantities.
- [ ] Apply the `WELCOME10` promotional code.
- [ ] Complete a test order.
- [ ] Verify the order in the customer dashboard.
- [ ] Test cancellation of a pending order.
- [ ] Sign in to the administrator dashboard.
- [ ] Update an order through its status workflow.
- [ ] Create a table reservation.
- [ ] Test reservation availability and conflict prevention.
- [ ] Submit a customer review and approve it through Admin.
- [ ] Submit a contact message and view it in Admin.
- [ ] Add, edit, and hide a menu item.
- [ ] Test dark mode and responsive layouts.

---

## 🎟️ Promo Codes

A sample promotional code is created automatically on first start:

**`WELCOME10` — 10% discount on the items total.**

Manage promotional codes through:

**Admin → Promo Codes**

Delete or disable the sample promotional code before publishing the application as a real cafe website.

---

## 💳 Payment Information

Online payment gateway integration is **not implemented**.

The checkout process records the payment method selected by the customer:

- Cash
- UPI
- Card

The administrator marks an order as paid after the money is collected at the cafe. The application does not process online transactions.

---

## 📁 Project Structure

```text
brew-bean-cafe-management/
│
├── client/
│   ├── pages/
│   ├── components/
│   ├── layouts/
│   ├── context/
│   ├── services/
│   ├── hooks/
│   ├── utils/
│   └── styles/
│
├── server/
│   ├── controllers/
│   ├── routes/
│   ├── middleware/
│   ├── services/
│   ├── database/
│   │   ├── schema.sql
│   │   └── seed.js
│   └── utils/
│
├── scripts/
│   ├── setup-env.js
│   └── smoke-test.js
│
├── .env.example
├── PROJECT_FEATURE_AUDIT.md
└── package.json
```

---

## 🚀 Production Build & Deployment

### Build Command

```powershell
npm install
npm run build
```

### Start Command

```powershell
npm start
```

### Environment Configuration

Configure the values from `.env.example` in your hosting provider.

At minimum, use your own:

- `JWT_SECRET`
- `ADMIN_PASSWORD`

Keep all backend secrets private.

### SQLite Persistence

SQLite stores application records in a database file.

On hosting services with temporary filesystems, stored data may reset after a restart or redeployment.

For reliable deployment:

- Attach persistent storage.
- Configure `DATABASE_PATH` to point to the persistent database file.
- Maintain regular database backups.

---

## ⚠️ Important Notes & Limitations

- Brew & Bean is a portfolio and internship demonstration project.
- The cafe name is a fictional demo.
- Replace placeholder address, phone number, email, and social links under **Admin → Settings** before presenting it as a real business.
- Three starter reviews are sample data. Remove them under **Admin → Reviews** before publishing.
- Online payment processing is not integrated.
- Checkout records the intended payment method; administrators mark payments after collection.
- SQLite data may be lost on hosting services without persistent storage.
- Menu illustrations are built into the project. Admins can add real menu photo links through menu management.

---

## 👨‍💻 Developer

**Developed by Devang Shelar**

- GitHub: [Devang-Codes](https://github.com/Devang-Codes)
- Project Repository: [Brew & Bean — Cafe Management System](https://github.com/Devang-Codes/brew-bean-cafe-management)
- Live Application: [Brew & Bean Live Demo](https://brew-bean-cafe-management.onrender.com)

---

<p align="center">

  **⭐ If you find this project interesting, consider giving the repository a star!**

  *Brew & Bean — Bringing cafe experiences together.*

</p>
:::
