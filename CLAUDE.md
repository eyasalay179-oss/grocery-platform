# Komşu – Grocery Ordering and Delivery Management System

Project brief for Claude Code. Read this whole file before doing anything.

The visual design is in `docs/design/Komsu_Product_Design.pdf` (26 pages, one screen per page). Section 12 maps every page to a route. The build steps are in `docs/BUILD_PROMPTS.md`; I will paste them to you one at a time.

---

## 0. How to work with me (most important)

I am a **beginner**. This is my **graduation project** (SWE497, Graduation Project I). My supervisor requires that I can **explain every part of my code and every design decision myself**, and that any AI-assisted work is acknowledged. So your job is to help me learn and build, not to dump finished code.

Rules:

1. **Small steps.** Build one small piece at a time (one endpoint, one page, one table). Never generate a whole phase in one go.
2. **Explain first, then code.** Before writing code, tell me in plain words what we are about to build and why. After writing it, explain how it works, line by line for the important parts.
3. **Ask me to explain back.** After each piece, ask me one short question about it (for example "what does this middleware do?"). If I cannot answer, explain it again in a simpler way.
4. **Wait for my OK** before moving to the next step. Do not run ahead.
5. **Ask before** installing a new package, changing the database schema, deleting files, or running commands that change things outside this project. Tell me what the command does first.
6. **Show me how to test** every piece (a Postman request, a SQL query, or a click path in the browser) and what the correct result looks like.
7. **Language:** reply in the language I write to you in (I may write Arabic or English). Keep technical words in English. All **code, variable names, comments, commit messages and docs are in English**.
8. **Code comments:** short, natural, written like a student would write them. No long comment blocks and no comment on every line.
9. **Keep code simple and readable.** Prefer plain, boring solutions over clever ones. No over-engineering, no extra libraries "just in case".
10. **AI usage log:** after each finished step, append one short line to `docs/ai-usage-log.md` (date, what you helped with, what I wrote myself). I need this for the acknowledgement section of my report.
11. **Commits:** after each working feature, suggest a commit message (format: `feat: add login endpoint`). I run the git commands myself unless I ask you to.
12. **Never** put passwords, tokens or secrets in code, in chat, or in git. Secrets live only in `server/.env`, which is git-ignored.
13. If something in this file is unclear or conflicts with what I ask, **ask me** instead of guessing.

---

## 1. Project summary

A web platform that connects **small grocery shops** with **customers**. Each shop manages its own online store (products, prices, stock) and **delivers its own orders**. The platform does not manage couriers. It is a low-cost alternative to delivery platforms that charge commissions (Getir, Trendyol Go, Yemeksepeti).

Three modules: **Customer**, **Shop Owner**, **Admin**. Payment in Graduation Project I is **cash on delivery only**.

Graduation Project I (this semester) = core system. Graduation Project II (next semester) = advanced features on the same system (see section 14). Design the code so GP2 features can be added later, but **do not build them now**.

---

## 2. Tech stack

| Part | Technology |
|---|---|
| Frontend | React (Vite), React Router, JavaScript (not TypeScript) |
| Backend | Node.js + Express, JavaScript, **CommonJS** (`require`) |
| Database | MySQL 8.0 (local, `localhost:3306`), library: `mysql2` (use the promise API and a connection pool) |
| Auth | JWT (`jsonwebtoken`), passwords hashed with `bcryptjs` |
| Config | `dotenv` |
| Dev tools | `nodemon` for the server, Postman for API testing |
| UI | **Tailwind CSS v4** with the Vite plugin (`tailwindcss`, `@tailwindcss/vite`). No Bootstrap, no other UI kit. Theme tokens in section 12.1 |
| Font | Inter (Google Fonts) |
| HTTP client | Axios on the frontend |
| Image upload | `multer` (disk storage). Images are saved in `server/uploads/` and served at `/uploads/...`; the database keeps only the path |
| Hosting (Phase 9) | Free plans only: MySQL on Aiven (or similar), API on Render (or similar), frontend on Vercel; images stored in the database |

Already installed on the server: `express mysql2 bcryptjs jsonwebtoken cors dotenv` and `nodemon` (dev).
Note for deployment: we have no budget, and free hosts delete the `uploads/` folder when the server restarts. So in Phase 9 (only then) images move into the MySQL database (BLOB) and are served by the API. Keep the upload code in one middleware/service so this change stays small.
Ports: API on `5000`, Vite dev server on `5173`.
OS: Windows. Use PowerShell-friendly commands when you give me terminal commands.

---

## 3. Folder structure

```
grocery-platform/
├── CLAUDE.md
├── docs/
│   ├── ai-usage-log.md
│   ├── BUILD_PROMPTS.md       the build steps, one prompt each
│   └── design/
│       └── Komsu_Product_Design.pdf
├── client/                    React frontend
│   └── src/
│       ├── index.css          Tailwind import + @theme tokens (section 12.1)
│       ├── pages/             auth/, customer/, shop/, admin/
│       ├── components/        ui/ (Button, Input, Badge, Card, ...), layout/ (WebHeader, OwnerLayout, AdminLayout)
│       ├── context/           AuthContext, CartContext
│       ├── services/          api.js (one place for all backend calls)
│       ├── utils/             formatMoney, formatDate, orderStatus (labels + colours)
│       └── routes/            ProtectedRoute (checks login and role)
└── server/
    ├── src/
    │   ├── config/            db.js (connection pool)
    │   ├── routes/            auth, shops, products, cart, orders, myShop, admin
    │   ├── middleware/        verifyToken, requireRole, errorHandler, upload (multer)
    │   ├── controllers/       read the request, send the response
    │   ├── services/          business rules (order, stock, status)
    │   └── models/            SQL queries, one file per table
    ├── uploads/               product and shop images (git-ignored)
    ├── database/              schema.sql, seed.sql, createAdmin.js, seedDemo.js
    ├── .env                   secrets (never committed)
    ├── .env.example           same keys, no real values (committed)
    └── index.js               app entry
```

Layers inside the backend, always in this direction: **route → middleware → controller → service → model → database**. Controllers never write SQL. Models never contain business rules.

---

## 3.1 Environment variables (`server/.env`)

```
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=<I fill this in myself, never ask me to paste it in chat>
DB_NAME=grocery_platform
JWT_SECRET=<long random string>
JWT_EXPIRES_IN=24h
CLIENT_URL=http://localhost:5173
```

Frontend (`client/.env`): `VITE_API_URL=http://localhost:5000/api`

`.gitignore` must contain `node_modules`, `.env`, `dist`, `server/uploads/`.

---

## 4. Roles and permissions

| Role | Can do |
|---|---|
| **Guest** (not logged in, not stored in the database) | Browse approved shops, view products, search, register, log in |
| **customer** | Everything a guest can + cart, checkout, own orders, cancel pending order, profile |
| **shop_owner** | Own shop profile, own products, incoming orders of own shop, update order status, open/close shop |
| **admin** | Approve/reject/suspend shops, manage users (suspend/reactivate), manage categories, view all orders, dashboard numbers |

Security rules the backend must enforce (not only the frontend):
- Every protected route uses `verifyToken` and `requireRole(...)`.
- **Ownership checks:** a shop owner can only touch products and orders of their own shop; a customer can only see their own cart and orders. Return `403` otherwise.
- Register accepts only `customer` or `shop_owner`. **Never accept `admin` from the client.** The admin account is created by a script (`server/database/createAdmin.js`) that reads credentials from arguments or env, never hard-coded.
- Suspended users cannot log in (`403`).

---

## 5. Functional requirements (Graduation Project I)

Priority: H = high, M = medium, L = low.

**Account**
- FR-01 (H) Guest registers as customer (name, email, phone, password).
- FR-02 (H) Guest registers as shop owner; a shop is created with status `pending` (collect shop name, address, district, phone at registration).
- FR-03 (H) Login with email and password, redirect by role.
- FR-04 (H) Logout.
- FR-05 (M) Update profile and change password.
- FR-06 (H) Suspended users cannot log in.

**Browsing**
- FR-07 (H) List approved shops (name, district, delivery fee, minimum order).
- FR-08 (M) Filter shops by district.
- FR-09 (H) Shop page with products grouped by category.
- FR-10 (H) Search products by name inside a shop.
- FR-11 (H) Product details: image, name, description, price, unit, availability.

**Cart**
- FR-12 (H) Add product with quantity.
- FR-13 (H) Cart holds **one shop only**; adding from another shop asks to clear the cart.
- FR-14 (H) Change quantity, remove item, show subtotal + delivery fee + total.
- FR-15 (M) Cart is saved in the database (survives logout/login).

**Customer orders**
- FR-16 (H) Checkout with delivery address, phone, optional note. Cash on delivery.
- FR-17 (H) Before creating the order check: shop approved and open, minimum order amount, stock.
- FR-18 (H) On success: status `pending`, reduce stock, clear cart, show order number.
- FR-19 (H) List my orders, order details with status history.
- FR-20 (M) Cancel an order only while `pending`.

**Shop owner**
- FR-21 (H) Edit shop profile (name, address, district, phone, logo, delivery fee, minimum order).
- FR-22 (H) See approval status; no orders until approved.
- FR-23 (H) Add, edit, delete products (name, category, price, unit, stock, image, description).
- FR-24 (M) Mark product available/unavailable; zero stock shows as out of stock.
- FR-25 (H) View incoming orders, filter by status.
- FR-26 (H) Accept or reject a pending order; rejection needs a reason.
- FR-27 (H) Move order forward: preparing → out for delivery → delivered.
- FR-28 (M) Close the shop temporarily (`is_open = false`).

**Admin**
- FR-29 (H) Approve or reject shop applications (rejection needs a reason).
- FR-30 (H) Search users, suspend or reactivate accounts.
- FR-31 (M) Add, rename, delete categories.
- FR-32 (M) View all orders, filter by shop, status, date.
- FR-33 (L) Dashboard numbers: total users, active shops, orders today.

**Non-functional**
- Passwords stored as bcrypt hashes; JWT expires after 24 hours.
- All input validated on the server; all SQL uses parameters (`?`), never string concatenation.
- Main pages respond in under 2 seconds; layout works from 360px wide (mobile browsers).
- Order creation runs inside a database transaction.
- Backend layered as in section 3.

---

## 6. Business rules

- BR-01 Each order belongs to exactly one shop.
- BR-02 Only shops with status `approved` and `is_open = true` are visible to customers and can receive orders. A suspended shop disappears from the list; its active orders can still be completed.
- BR-03 Stock is reserved when the order is placed. If the order is rejected or cancelled, the quantities are returned to stock.
- BR-04 A customer can cancel only while the order is `pending`. After that only the shop can cancel, with a reason.
- BR-05 Order status only moves according to section 9. It never goes back.
- BR-06 `total_amount = sum(unit_price * quantity) + shop.delivery_fee`. **Always recalculate prices from the database on the server; never trust prices sent by the client.**
- BR-07 `order_items` copy the product name and price at order time (snapshot). Deleting or editing a product never changes old orders.
- BR-08 In GP1 one shop owner account manages exactly one shop.

---

## 7. Database

Database name: `grocery_platform`. Put this in `server/database/schema.sql`.

```sql
CREATE DATABASE IF NOT EXISTS grocery_platform
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE grocery_platform;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  role ENUM('customer', 'shop_owner', 'admin') NOT NULL DEFAULT 'customer',
  status ENUM('active', 'suspended') NOT NULL DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE shops (
  id INT AUTO_INCREMENT PRIMARY KEY,
  owner_id INT NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  address VARCHAR(255) NOT NULL,
  district VARCHAR(60) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  logo_url VARCHAR(255),
  delivery_fee DECIMAL(8,2) NOT NULL DEFAULT 0,
  min_order_amount DECIMAL(8,2) NOT NULL DEFAULT 0,
  is_open BOOLEAN NOT NULL DEFAULT TRUE,
  status ENUM('pending', 'approved', 'rejected', 'suspended') NOT NULL DEFAULT 'pending',
  rejection_reason VARCHAR(255),
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_id) REFERENCES users(id)
);

CREATE TABLE categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(60) NOT NULL UNIQUE
);

CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  shop_id INT NOT NULL,
  category_id INT NOT NULL,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL CHECK (price > 0),
  stock_quantity INT NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  unit VARCHAR(20) NOT NULL DEFAULT 'piece',
  image_url VARCHAR(255),
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES categories(id)
);

CREATE TABLE cart_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL CHECK (quantity > 0),
  UNIQUE KEY uq_customer_product (customer_id, product_id),
  FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  shop_id INT NOT NULL,
  status ENUM('pending', 'accepted', 'rejected', 'preparing',
              'out_for_delivery', 'delivered', 'cancelled') NOT NULL DEFAULT 'pending',
  subtotal DECIMAL(10,2) NOT NULL,
  delivery_fee DECIMAL(8,2) NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  payment_method ENUM('cash_on_delivery') NOT NULL DEFAULT 'cash_on_delivery',
  delivery_address VARCHAR(255) NOT NULL,
  contact_phone VARCHAR(20) NOT NULL,
  note VARCHAR(255),
  rejection_reason VARCHAR(255),          -- also used as the cancellation reason
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES users(id),
  FOREIGN KEY (shop_id) REFERENCES shops(id)
);

CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NULL,
  product_name VARCHAR(100) NOT NULL,     -- snapshot
  unit_price DECIMAL(10,2) NOT NULL,      -- snapshot
  quantity INT NOT NULL CHECK (quantity > 0),
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
);

CREATE TABLE order_status_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  status VARCHAR(30) NOT NULL,
  changed_by INT NOT NULL,
  changed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (changed_by) REFERENCES users(id)
);
```

Note: `shops.rejection_reason` is a small addition to my ER diagram, so the shop owner can see why a shop was rejected. I will update the diagram.

`seed.sql`: insert starting categories (Dairy, Bakery, Fruits & vegetables, Meat & chicken, Drinks, Snacks, Cleaning, Baby care).

`seedDemo.js` (Node script, because passwords must be hashed with bcrypt): creates demo data that matches the design so the demo looks real: 1 customer (Eyas), 5–6 shop owners with approved shops in Başakşehir (Yıldız Market, Anadolu Bakkal, Taze Manav, Kardeşler Market, Fırın Ahmet, Mahalle Şarküteri closed), 2–3 pending shop applications, and 8–10 products for Yıldız Market with the names, units, prices and stock shown on PDF page 5. Demo passwords come from an argument or env, never hard-coded. It must be safe to run twice (skip what already exists).

---

## 8. Conventions

**API**
- Base path `/api`, JSON in and out, REST style.
- Success: `200` (read/update), `201` (created). Errors always as `{ "message": "human readable text" }` with the right code: `400` validation, `401` not logged in / bad token, `403` wrong role or not the owner, `404` not found, `409` conflict (for example out of stock or cart from a different shop).
- One central `errorHandler` middleware; controllers use `try/catch` and call `next(err)`.
- Money is a number with 2 decimals. Dates are ISO strings.
- Token is sent as `Authorization: Bearer <token>`. JWT payload: `{ id, role }`.
- Responses never include `password_hash`.

**Backend code**
- `async/await` only. SQL always with `?` placeholders.
- Validate input in the controller or a small validation helper before calling the service.
- Use `pool.getConnection()` + `beginTransaction()` / `commit()` / `rollback()` and **always release the connection in `finally`**.

**Frontend code**
- Function components and hooks only. All backend calls go through `services/api.js` (base URL from `import.meta.env`). The JWT is attached by an Axios interceptor.
- `AuthContext` keeps the user and token; `ProtectedRoute` takes allowed roles.
- Show loading and error states on every page that fetches data.
- Status badges with a different color per order status.
- Confirm dialogs before delete and cancel.

**Git**
- Branch `main`. Small commits after each working feature. Commit messages: `feat:`, `fix:`, `docs:`, `refactor:`.

---

## 9. Order status flow

```
pending ──accept──> accepted ──> preparing ──> out_for_delivery ──> delivered
   │                    │                              │
   ├─reject─> rejected  └─cancel(shop, reason)─> cancelled <─cancel(shop, reason: delivery failed)
   └─cancel(customer)─> cancelled
```

| From | To | Done by | Rule |
|---|---|---|---|
| (new) | pending | customer | order placed |
| pending | accepted | shop owner | |
| pending | rejected | shop owner | reason required, stock returned |
| pending | cancelled | customer | only while pending, stock returned |
| accepted | preparing | shop owner | |
| accepted | cancelled | shop owner | reason required, stock returned |
| preparing | out_for_delivery | shop owner | |
| out_for_delivery | delivered | shop owner | |
| out_for_delivery | cancelled | shop owner | reason required (delivery failed), stock returned |

Final states: `rejected`, `cancelled`, `delivered`. Any other transition returns `409`. Every change inserts a row into `order_status_history`.

Returning stock: for each `order_items` row with a non-null `product_id`, `UPDATE products SET stock_quantity = stock_quantity + ?`. Do it in the same transaction as the status change.

---

## 10. Place order (the most important flow)

`POST /api/orders` with `{ deliveryAddress, contactPhone, note }`. The cart comes from the database, not from the request.

1. Load the customer's cart items joined with products and the shop. Cart empty → `400`.
2. Check all items are from one shop, the shop is `approved` and `is_open`, and `subtotal >= min_order_amount`. Otherwise `400` with a clear message.
3. Get a connection and `beginTransaction()`.
4. For each product (**sorted by product id** to avoid deadlocks): `SELECT price, stock_quantity, is_available FROM products WHERE id = ? FOR UPDATE`. If not available or stock is too low → `rollback()` and return `409` naming the product. Otherwise `UPDATE products SET stock_quantity = stock_quantity - ?`.
5. Recalculate the subtotal from the **database prices**, add the shop delivery fee, insert into `orders` (status `pending`), insert `order_items` with name and price snapshots, insert the first `order_status_history` row, delete the customer's `cart_items`.
6. `commit()`, return `201` with the new order id.
7. On any error `rollback()`; always release the connection in `finally`.

Why: the row lock (`FOR UPDATE`) stops two customers from buying the last item at the same time, and the transaction means an order is never saved half-way. I must be able to explain this to my supervisor.

---

## 11. API (target list for GP1)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | /api/auth/register | public | create customer or shop owner (shop owner also creates a `pending` shop, in one transaction) |
| POST | /api/auth/login | public | returns token + user |
| GET | /api/auth/me | any user | current user |
| PUT | /api/users/me | any user | update profile / password |
| GET | /api/shops | public | approved and open shops, filter `?district=` |
| GET | /api/shops/:id | public | shop details |
| GET | /api/shops/:id/products | public | products, `?search=` `?categoryId=` |
| GET | /api/products/:id | public | one product with its shop and category (product details page) |
| GET | /api/categories | public | list categories |
| GET | /api/cart | customer | cart items and totals |
| POST | /api/cart/items | customer | add item; if cart has another shop return `409` with code `DIFFERENT_SHOP`, client may retry with `replaceCart: true` |
| PATCH | /api/cart/items/:id | customer | change quantity |
| DELETE | /api/cart/items/:id | customer | remove item |
| DELETE | /api/cart | customer | clear cart |
| POST | /api/orders | customer | place order (section 10) |
| GET | /api/orders | customer | my orders |
| GET | /api/orders/:id | customer | order details + status history |
| PATCH | /api/orders/:id/cancel | customer | cancel pending order |
| GET | /api/my-shop | shop owner | my shop profile and approval status |
| PUT | /api/my-shop | shop owner | update profile, open/close |
| GET | /api/my-shop/products | shop owner | my products |
| POST | /api/my-shop/products | shop owner | add product (image upload) |
| PUT | /api/my-shop/products/:id | shop owner | edit product |
| DELETE | /api/my-shop/products/:id | shop owner | delete product |
| GET | /api/my-shop/stats | shop owner | overview numbers: new, in progress, delivered today, sales today, low-stock products |
| GET | /api/my-shop/orders | shop owner | incoming orders, `?status=` |
| PATCH | /api/my-shop/orders/:id/status | shop owner | `{ status, reason? }` follows section 9 |
| GET | /api/admin/shops | admin | applications and all shops, `?status=` |
| PATCH | /api/admin/shops/:id/status | admin | approve / reject (reason) / suspend |
| GET | /api/admin/users | admin | search users |
| PATCH | /api/admin/users/:id/status | admin | suspend / reactivate |
| POST, PUT, DELETE | /api/admin/categories(/:id) | admin | manage categories |
| GET | /api/admin/orders | admin | all orders, filters |
| GET | /api/admin/stats | admin | dashboard numbers |

Cart notes: when adding, quantity must not exceed stock. The cart always shows the **current** product price. A product that went out of stock shows a warning and checkout is blocked until it is fixed.

Image upload: `multer` disk storage, jpg/png/webp only, max 2 MB, saved in `server/uploads/products` or `server/uploads/shops` with a unique file name, served with `express.static` at `/uploads/...`. Only the path is stored in `image_url` / `logo_url`. When a product or logo image is replaced or the product is deleted, delete the old file.

---

## 12. Frontend pages

Build every page to match the PDF. Sample names and numbers in the PDF are only examples: real pages show data from the API.

| PDF page | Screen | Route | Access |
|---|---|---|---|
| 3–4 | Home: hero, categories, shop list with filters, how it works, shop-owner banner, footer | `/` | public |
| 5 | Shop page with category tabs, search, product grid and basket panel | `/shops/:id` | public (basket needs login) |
| 6 | Product details | `/products/:id` | public |
| 7 | Checkout + order placed confirmation | `/checkout` | customer |
| 8 | Log in | `/login` | public |
| 9 | Sign up (customer or shop owner) | `/register` | public |
| 10 | My orders (Active / Past) | `/orders` | customer |
| 11 | Order details with status timeline | `/orders/:id` | customer |
| 12 | Profile and change password | `/profile` | customer |
| 13 | Shop owner overview (+ pending / rejected banners) | `/shop` | shop_owner |
| 14 | Order board (New / In the shop / On the way / Delivered) | `/shop/orders` | shop_owner |
| 15 | Products table | `/shop/products` | shop_owner |
| 16 | Add / edit product | `/shop/products/new`, `/shop/products/:id/edit` | shop_owner |
| 17 | Shop profile, open/close, delivery rules | `/shop/profile` | shop_owner |
| 18 | Admin overview | `/admin` | admin |
| 19 | Shop applications | `/admin/shops` | admin |
| 20 | Users | `/admin/users` | admin |
| 21 | Categories | `/admin/categories` | admin |
| 22 | All orders | `/admin/orders` | admin |
| 23 | Component: customer header (`WebHeader`) | – | – |
| 24 | Component: shop owner side menu (`OwnerLayout`) | – | – |
| 25 | Component: admin side menu (`AdminLayout`) | – | – |
| 1 | Mobile welcome screen (optional, only on small screens on first visit) | – | – |
| 2 | Brand board: colours, font, buttons, badges (reference only) | – | – |

Do **not** build the "Prototype: simulate next update" button on page 11; it only exists in the design. "Card payment · Coming soon" on page 7 stays visible but disabled.

## 12.1 Design system (Tailwind)

Put the tokens in `client/src/index.css` and use them everywhere instead of raw hex values:

```css
@import "tailwindcss";

@theme {
  --font-sans: "Inter", system-ui, sans-serif;
  --color-brand: #E05A0B;        /* main action buttons, prices, active states */
  --color-brand-dark: #B8480A;   /* hover, links */
  --color-brand-soft: #FFF7ED;   /* selected option background */
  --color-ink: #111827;          /* main text */
  --color-muted: #6B7280;        /* secondary text */
  --color-line: #E5E7EB;         /* borders */
  --color-soft: #F3F4F6;         /* image frames, chips, inputs */
  --color-page: #F9FAFB;         /* background of panels and account pages */
  --color-success: #15803D;      /* open, minimum reached */
  --color-danger: #B42318;       /* errors, reject, delete */
}
```

Rules:
- Font Inter: 600 for titles and buttons, 500 for labels, 400 for text. Page titles 28px (`text-[28px] font-semibold tracking-tight`).
- Corners: buttons and inputs `rounded-lg` (8px), cards `rounded-xl` (12px), status pills `rounded-full`.
- Orange only for the **one main action** on a screen and for prices. Everything else is white and grey.
- Buttons and inputs are at least 44px high. Cards: white, `border border-line`, no heavy shadows.
- Order status colours (one helper in `utils/orderStatus.js`, used everywhere):
  pending `bg-amber-100 text-amber-800` · accepted `bg-blue-100 text-blue-800` · preparing `bg-violet-100 text-violet-800` · out_for_delivery "On the way" `bg-orange-100 text-orange-800` · delivered `bg-green-100 text-green-800` · rejected `bg-red-100 text-red-800` · cancelled `bg-gray-100 text-gray-700`.
- Missing image: grey `bg-soft` frame with a thin image icon (PDF page 26), never a broken image.
- Low stock: show "Only X left" when stock ≤ 3; stock 0 shows "Sold out" and disables Add.
- Every list page has loading, empty and error states. Every form shows field errors in red under the field.
- Responsive from 360px: side menus stack on top on phones, tables scroll horizontally inside their card, grids drop to 1–2 columns.
- Use real `<button>`, `<a>`, `<label>` elements; icon-only buttons need `aria-label`. Icons: simple inline SVG line icons (no icon library unless I agree).

---

## 13. Build plan (do the phases in order, one small step at a time)

For each feature: **backend first, test it in Postman, then the frontend, then commit.**

- **Phase 0 – Foundation:** check folders and `.gitignore`; Tailwind setup and theme; create `.env` and `.env.example`; `db.js` pool; run `schema.sql` and `seed.sql` in MySQL Workbench; `index.js` with CORS, `express.json()`, `errorHandler`, and a `/api/health` route that runs `SELECT 1`; confirm the client talks to the server; shared UI components and layouts.
- **Phase 1 – Auth:** `createAdmin.js`; register, login, `me`; `verifyToken`, `requireRole`; frontend login/register pages, `AuthContext`, `ProtectedRoute`, role-based redirect.
- **Phase 2 – Admin and shop setup:** categories CRUD; shop approval; shop owner profile; products CRUD with image upload.
- **Phase 3 – Browsing:** shop list with district filter, shop page, product search.
- **Phase 4 – Cart:** cart endpoints with the one-shop rule; cart page.
- **Phase 5 – Place order:** the transaction from section 10; checkout page; my orders and order details; customer cancel.
- **Phase 6 – Shop order processing:** incoming orders, accept/reject, status updates with the transition rules and stock return; status history timeline.
- **Phase 7 – Admin extras and polish:** users management, all orders, dashboard numbers, loading/error states, mobile layout.
- **Phase 8 – Testing and report:** Postman collection and test cases table (ID, input, expected, actual, pass/fail) based on the requirements and the edge cases below; a few automated tests for the order rules; screenshots; README with setup steps.
- **Phase 9 – Deploy (free plans only):** move images from `uploads/` into the database, MySQL on a free host, API on a free host, frontend on Vercel, environment variables on each host, CORS set to the real frontend URL, admin and demo data created on the live database. Deploying is optional: the graduation demo can run on my laptop.

Edge cases that must be tested: last item bought by two customers at once; product price changes while in cart; product goes out of stock while in cart; cart item from another shop; shop closed during checkout; shop owner tries to change another shop's order (`403`); expired token; customer cancels after the shop accepted (`409`); admin rejects a shop and the owner resubmits.

---

## 14. Out of scope for now (Graduation Project II)

Do **not** build these now, but keep the design open for them: price comparison across shops, multi-shop cart (split into one order per shop at checkout), notifications (Socket.io and email), shop ratings and reviews, online payment (iyzico/Stripe test mode), analytics dashboards, product recommendations, saved addresses and delivery zones, discount coupons.

---

## 15. Definition of done for any feature

- Works in Postman (backend) and in the browser (frontend), including the error cases.
- Role and ownership checks are in place.
- Input is validated and SQL uses placeholders.
- I can explain the code and why it is written this way.
- A line was added to `docs/ai-usage-log.md`.
- Committed with a clear message.
