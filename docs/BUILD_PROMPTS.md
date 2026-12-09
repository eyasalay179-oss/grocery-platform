# Komşu – Build prompts for Claude Code

Put this file in `docs/BUILD_PROMPTS.md` and the design in `docs/design/Komsu_Product_Design.pdf`.

How to use:
- Paste **one prompt at a time**, in order. Don't start the next one until the current one works.
- Each prompt points to the PDF pages and to sections of `CLAUDE.md`. The rules about explaining, small steps and asking before installing are already in `CLAUDE.md`.
- After each step: test it (Postman or the browser), make sure you can explain it, then commit.
- Sample names and numbers in the PDF are examples. Pages show real data from the API.

---

## Step 0 – Tailwind and design tokens

```
Read CLAUDE.md and look at PDF page 2 (brand board).
Set up Tailwind CSS v4 in client/ with the @tailwindcss/vite plugin.
Load the Inter font from Google Fonts in index.html.
Put the @import and the @theme tokens from CLAUDE.md section 12.1 in client/src/index.css.
Remove the Vite starter styles and demo content.
Show me a test page with: a primary button, a secondary button, an input with a label and an error message, a card, and the 7 order status pills, all using the tokens.
Explain what @theme does and how a class like bg-brand is created from it.
```

## Step 1 – Server foundation and database

```
Phase 0 from CLAUDE.md, backend part.
1. Create server/.env.example with the keys from section 3.1 (no real values) and tell me what to put in my own .env.
2. Create server/database/schema.sql exactly from section 7 and seed.sql with the 8 categories.
3. Tell me step by step how to run both files in MySQL Workbench and how to check the 8 tables were created.
4. Create src/config/db.js (mysql2 promise pool), src/middleware/errorHandler.js and index.js with cors (CLIENT_URL), express.json() and GET /api/health that runs SELECT 1.
5. Add npm scripts "dev" (nodemon) and "start".
Show me how to test /api/health in the browser and in Postman.
```

## Step 2 – Connect client to server, routes and layouts

```
Look at PDF pages 23, 24 and 25 (header and the two side menus).
1. Install axios. Create client/src/services/api.js with baseURL from VITE_API_URL and an interceptor that adds the JWT from localStorage.
2. Install react-router-dom and create all routes from the table in CLAUDE.md section 12, each with a simple placeholder page for now.
3. Build the shared layout components:
   - WebHeader (page 23): logo "komşu." with the orange dot, district chip, search box, and on the right either "Log in" + orange "Sign up" (guest) or "My orders", basket icon with item count badge, and avatar + first name linking to /profile (customer).
   - OwnerLayout (page 24): white left menu with logo, "Shop panel", links Overview / Orders (with count badge) / Products / Shop profile, the active link highlighted, a card at the bottom with the shop name and "Open for orders" in green, and Log out.
   - AdminLayout (page 25): same style with Overview / Shop applications (count badge) / Users / Categories / All orders, an "AD Admin – Platform manager" card and Log out.
   - On screens under 768px the side menus move to the top.
4. Build small UI components in components/ui: Button (primary, secondary, danger), Input, Select, Textarea, Card, StatusBadge (uses utils/orderStatus.js), EmptyState, Spinner, ImageFrame (grey frame with image icon when there is no image, PDF page 26).
Test: the home placeholder calls /api/health and shows "API connected".
```

## Step 3 – Auth backend

```
Phase 1 backend from CLAUDE.md (sections 4, 5 FR-01 to FR-06, 11).
- POST /api/auth/register: customer or shop_owner only. For a shop owner also create the shop with status pending in the same transaction (shop name, district, phone, address). Validate email format, unique email, password at least 8 characters with a number.
- POST /api/auth/login: same message "Invalid email or password" for a wrong email or a wrong password; 403 for suspended users; returns token and user (without password_hash).
- GET /api/auth/me.
- verifyToken and requireRole(...roles) middleware.
- server/database/createAdmin.js that creates the admin from command-line arguments.
Give me Postman requests for each case, including the error cases.
```

## Step 4 – Log in and Sign up pages

```
Build /login (PDF page 8) and /register (page 9).
Log in: two columns; left side has the logo, "Welcome back", subtitle, Email, Password with "Forgot password?" link (no function yet), the red error message under the password field when login fails, orange "Log in" button, "New to Komşu? Create an account". Right side is a grey panel with a large image frame, a short quote and a caption; hide it on phones.
Sign up: two cards to choose "I want to shop" / "I own a shop" (selected card has an orange border and light orange background). Fields: Full name, Email, Phone, Password with the hint "Use 8 or more characters with a number". When "I own a shop" is selected show a "Your shop" box with Shop name, District, Shop phone, Address and the note that the shop is reviewed before customers can see it. Terms checkbox (required). The button text changes to "Create account and submit shop" for owners. Right panel shows 3 benefits that change with the selected role.
Create AuthContext (user, token, login, logout) and ProtectedRoute(roles). After login or sign up redirect by role: customer → /, shop_owner → /shop, admin → /admin.
Show server validation errors under the matching fields.
```

## Step 5 – Demo data

```
Create server/database/seedDemo.js as described in CLAUDE.md section 7 so the app looks like the design: one customer, the shops on PDF page 3 (Mahalle Şarküteri closed), 2–3 pending applications (page 19) and the Yıldız Market products on page 5 with the same prices, units and stock (Yoghurt 3, Simit 2, Kaşar cheese 0).
Passwords come from an argument. The script must be safe to run twice.
Tell me how to run it and how to check the data in MySQL Workbench.
```

## Step 6 – Admin: shop applications and categories

```
Phase 2 admin part. Backend: GET /api/admin/shops?status=, PATCH /api/admin/shops/:id/status (approve, reject with required reason, suspend), categories CRUD (a category with products can't be deleted → 409 with a clear message).
Frontend /admin/shops (PDF page 19) inside AdminLayout: title "Shop applications" with subtitle, status tabs with counts (Pending · Approved · Rejected · All), list of application cards (initials square, shop name, owner · district · submitted date, status pill); clicking one selects it (dark border) and shows a side panel with shop details (owner, phone, address, delivery fee, minimum order), a "Reason (needed to reject)" textarea, orange "Approve" and red "Reject" (disabled until a reason is written). For a rejected shop show the reason that was sent. Show a short success message after each action.
Frontend /admin/categories (page 21): "New category" input + "Add category", list with "name · N products", Rename (inline edit) and Delete (disabled when it has products), and the note under the list.
```

## Step 7 – Shop owner products and image upload

```
Phase 2 shop part. Install multer.
Backend: upload middleware with multer disk storage as in CLAUDE.md section 11 (server/uploads/products, jpg/png/webp, max 2 MB, unique file names), serve /uploads with express.static, delete the old file when an image is replaced or a product is deleted; GET/POST/PUT/DELETE /api/my-shop/products with ownership checks. The frontend shows images from VITE_API_URL's host + image_url.
Frontend /shop/products (PDF page 15) inside OwnerLayout: title "Products" with "N products · M visible to customers", orange "+ Add product", search box, category tabs, table with photo, name + unit, category, price, stock (orange "3 · low" when ≤ 3, red "Out of stock" at 0), an "Available" switch that saves immediately, Edit and Delete (with a confirm dialog). Note under the table about past orders keeping their price. Table scrolls sideways on phones.
Frontend /shop/products/new and /shop/products/:id/edit (page 16): "Basic info" card (Product name *, Category *, Unit *, Description), "Price and stock" card (Price ₺ *, Stock quantity *, "Show this product to customers" checkbox), "Photo" card with a dashed upload area (click or drag, preview after choosing, "JPG, PNG or WEBP · max 2 MB"), Cancel and orange "Save product". Show red errors under fields (empty name, price must be more than 0).
```

## Step 8 – Shop owner profile and approval state

```
Backend: GET /api/my-shop, PUT /api/my-shop (profile fields, logo upload, is_open). When a rejected shop is edited and saved, set its status back to pending (resubmit).
Frontend /shop/profile (PDF page 17): title + "This is what customers see on your shop page" + status pill (Approved / Pending / Rejected). "Accepting orders" card with a switch (green when open) and the text that explains what open/closed means. "Shop details" card: logo with "Change logo", Shop name, District, Phone, Address, About the shop. "Delivery rules" card: Delivery fee (hint "Enter 0 for free delivery") and Minimum order (hint "Customers can't check out below this"). "Save changes" and a short "Saved" message.
The OwnerLayout bottom card shows the real shop name and Open/Closed.
```

## Step 9 – Home page

```
Phase 3. Backend: GET /api/shops?district= (approved shops only, with product count, open/closed) and GET /api/categories.
Frontend / (PDF pages 3–4) with WebHeader:
- Hero: green pill "N shops open near you", big title "Groceries from the shop next door." with "next door." in orange, subtitle, a district select with orange "Find shops" in one grey box, and 3 small facts (0% commission for shops, Cash at your door, Live order tracking). Right side: a large light image frame with two small floating cards (a product with price, and an order "On the way").
- "Shop by category": a row of category tiles (image frame + name).
- "Shops in <district>" with "N shops deliver to your district" and filter chips All shops / Open now / Free delivery / Min ≤ ₺100 (filter on the client).
- Shop cards: image area with "Open"/"Closed" pill and "Free delivery" pill when the fee is 0, name, area · product count, "Delivery ₺X · Min ₺Y". Closed shops are faded. A card links to /shops/:id.
- Grey "How it works" section with 3 numbered cards, a dark navy banner "Run a grocery shop? Go online today." with an orange "Register your shop" (to /register), and the footer.
Empty state when no shops match.
```

## Step 10 – Shop page and product details

```
Backend: GET /api/shops/:id, GET /api/shops/:id/products?search=&categoryId=, GET /api/products/:id.
Frontend /shops/:id (PDF page 5): light orange banner with shop logo, "Open now" pill, name, address line, and 3 small white boxes (Delivery, Minimum, Payment Cash). Search box and category tabs. Product grid cards: image frame, "Only X left" label when stock ≤ 3, name (links to the product page), unit, price, orange "+" button; after adding it becomes a − qty + stepper; "Sold out" when stock is 0. The orange border marks products in the basket. Right column: "My basket" panel (built in the next step; show an empty placeholder for now).
Frontend /products/:id (page 6): breadcrumb Shops / shop / category / product, large image + 4 thumbnails, category · shop line, name, unit and description line, big price, green "In stock · N left" pill, − qty + and orange "Add to basket · ₺total", "About this product", a 2×2 details list (Unit, Category, Delivered by, Payment), and "More from <shop>" with 4 product cards.
```

## Step 11 – Basket

```
Phase 4. Backend: the cart endpoints in section 11 with the one-shop rule (409 DIFFERENT_SHOP, retry with replaceCart) and quantity ≤ stock.
Frontend: CartContext that loads the cart after login and updates the header badge.
Basket panel on the shop page (PDF page 5, right column): title "My basket" + item count, lines "2× Whole milk ₺79.00", a grey box with the minimum-order message and progress bar ("Add ₺X more for the ₺150 minimum" in orange, "Minimum order reached" in green), Subtotal, Delivery, Total, and the orange "Checkout · ₺total" button that links to /checkout, disabled and grey until the minimum is reached. Empty basket shows a bag frame and "Tap + on a product to add it."
When the customer adds from another shop, show a confirm dialog: "Your basket has items from <shop>. Clear it and start a new basket?".
A guest who presses + is sent to /login.
```

## Step 12 – Checkout and place order

```
Phase 5, the most important step. Follow CLAUDE.md section 10 exactly (transaction, SELECT ... FOR UPDATE sorted by product id, price snapshots, status history, clear cart). Explain every line of the transaction to me.
Frontend /checkout (PDF page 7) on a light grey page: "← Back to <shop>", title "Checkout". Left: card "1. Delivery details" (Delivery address textarea, Phone, Note for the shop (optional)); card "2. Payment" with "Cash on delivery" selected (orange border) and "Card payment – Coming soon" disabled. Right: summary card with shop name, item lines, Subtotal, Delivery fee, Total, orange "Place order" and the small note that prices and stock are checked again.
After success replace the page with the confirmation: green check, "Order #N placed", text about cancelling until the shop accepts and the cash amount, "Track order" (orange) and "Back to shops".
If the server returns 409 (out of stock) or 400 (minimum, closed shop), show the message at the top of the summary and keep the form.
```

## Step 13 – My orders and order details

```
Backend: GET /api/orders, GET /api/orders/:id (with items and status history), PATCH /api/orders/:id/cancel.
Frontend /orders (PDF page 10): title "My orders", Active / Past orders tabs; each order row is a card: shop image frame, shop name, "#id · date · N items", status pill, total, arrow; it links to the details page. Empty state "No active orders. Find a shop".
Frontend /orders/:id (page 11): "← My orders", "Order #N", "Placed today at 14:02 · shop" and the status pill on the right. Left card "Order status": vertical timeline of the 5 steps (done = green check, current = orange dot with the helper text, next = grey) with times from the status history. For rejected or cancelled orders show a red box with the reason at the top. "Cancel order" (red outline, confirm dialog) only while pending; otherwise the grey note "You can only cancel before the shop accepts." Right column: Items card with totals, Delivery card (address, phone, note), shop card with phone and a "Call" link (tel:).
Do not build the "Prototype: simulate next update" button. Refresh the order every 30 seconds while it is not finished.
```

## Step 14 – Shop owner order board and overview

```
Phase 6. Backend: GET /api/my-shop/orders?status=, PATCH /api/my-shop/orders/:id/status following section 9 (reason required for reject and cancel, stock returned in the same transaction), GET /api/my-shop/stats.
Frontend /shop/orders (PDF page 14) inside OwnerLayout: shop name + title "Today's orders", and on the right the "Open for orders" switch. 4 number tiles (New in orange, In progress, Delivered, Cash to collect). Board with 4 columns: New / In the shop / On the way / Delivered, each with a count. Order card: #id, status pill, customer · N items, address, time ago, total. New orders: orange "Accept" and red "Reject"; Reject opens an inline reason field with "Reject order" (disabled until a reason is typed) and "Back". Other cards have one dark button for the next step: "Start preparing →", "Send out →", "Mark delivered →". Show a short dark message after each action. Columns stack on phones. Refresh every 20 seconds.
Frontend /shop (page 13): "Good afternoon, <name>", title "Overview", orange "+ Add product". A yellow banner when the shop is pending, a red banner with the admin's reason and "Fix and resubmit" (to /shop/profile) when rejected. 4 tiles, "Recent orders" list with "Open order board →", and "Low stock" list with "Products →".
```

## Step 15 – Admin overview, users, all orders

```
Phase 7. Backend: GET /api/admin/stats, GET /api/admin/users?search=&role=, PATCH /api/admin/users/:id/status, GET /api/admin/orders?shopId=&status=&date=.
Frontend /admin (PDF page 18): date, title "Overview", 4 tiles that link to their pages (Users with the customers/owners split, Active shops with pending count, Orders today, Categories), "Waiting for approval" list with "Review all →", and "Orders today by status" with horizontal bars in the status colours.
Frontend /admin/users (page 20): subtitle about suspended users, search box, role tabs (All / Customers / Shop owners / Admins), table: initial square + name + email, role, joined date, status pill, "Suspend" (red outline) or "Reactivate"; no button for admins. Confirm before suspending.
Frontend /admin/orders (page 22): "N of M orders today", filters Shop / Status / Date, table: order, shop, customer, time, status pill, total. Empty state when nothing matches.
```

## Step 16 – Profile, mobile check and polish

```
Backend: PUT /api/users/me (profile, and password change that checks the current password).
Frontend /profile (PDF page 12): left mini menu (Personal info, My orders, Log out in red); "Personal info" card (Full name, Email, Phone, Save changes) with a green "Your changes were saved." message; "Change password" card (Current password, New password, Update password).
Then go through every page at 360px, 768px and 1280px wide and fix layout problems. Check every page has loading, empty and error states, every destructive action has a confirm dialog, and the browser tab title matches the page.
Optional: the mobile welcome screen from page 1, shown once on small screens.
```

## Step 17 – Testing

```
Phase 8. Create a Postman collection with every endpoint, grouped by role, using environment variables for the base URL and tokens.
Write a test cases table in docs/test-cases.md (ID, requirement, steps, expected, actual, pass/fail) covering FR-01 to FR-33 and every edge case in CLAUDE.md section 13.
Add a few automated tests with Jest + Supertest for: login errors, the one-shop cart rule, place order out of stock (409), minimum order, customer cancel after accept (409), and an owner changing another shop's order (403).
Write README.md with setup steps for a new computer.
```

## Step 18 – Deploy

```
Phase 9. We have no budget: use free plans only. Guide me step by step, one service at a time, and wait for my OK after each.
0. Images first: free hosts delete the uploads/ folder when the server restarts. Change image storage to the database: add a product_images table (id, data MEDIUMBLOB, mime_type) or image columns, save the uploaded file's bytes there (multer memory storage, same 2 MB limit and file types), serve them at GET /api/images/:id with the right Content-Type and a cache header, and store /api/images/:id in image_url / logo_url. Move the photos I already uploaded locally into the database with a small script. Explain the change and test it locally before deploying.
1. Create the MySQL database on a free plan (Aiven or similar), run schema.sql and seed.sql on it.
2. Deploy server/ to a free host (Render or similar): build and start commands, all environment variables from section 3.1 with the live database values, a new long JWT_SECRET.
3. Deploy client/ to Vercel with VITE_API_URL pointing to the live API, and add a rewrite so refreshing /shops/1 doesn't give 404.
4. Set CLIENT_URL on the API host to the Vercel URL (CORS).
5. Run createAdmin.js and seedDemo.js against the live database.
6. Smoke test the live site with the three roles.
Check the current free-tier limits of each service before we start (no credit card), and tell me about any that sleeps when idle.
```
