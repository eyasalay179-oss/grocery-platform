# AI usage log

AI tool used: Claude Code (Anthropic). One line per finished step.

| Date | Step | What the AI helped with | What I did myself |
|---|---|---|---|
| 2026-12-09 | Setup + Step 0 | Organised docs, wrote root .gitignore and README, installed Tailwind v4, added design tokens, Inter font, status colour helper and a test page | Wrote the project brief and design, decided the folder layout, reviewed and approved each change, tested the page in the browser |
| 2026-12-09 | Step 1 | Wrote .env.example, schema.sql (from my brief), seed.sql, db.js pool, errorHandler, index.js with /api/health; helped debug a missing .env setting | Created my .env with my own secrets, ran schema and seed in MySQL Workbench, tested /api/health in the browser and Postman |
| 2026-12-09 | Step 2 | Installed axios and react-router-dom, wrote api.js with the token interceptor, all routes with placeholder pages, UI components (Button, Input, Select, Textarea, Card, StatusBadge, EmptyState, Spinner, ImageFrame) and the WebHeader, OwnerLayout and AdminLayout | Approved the installs, ran client and server together, checked every layout and the "API connected" message in the browser, including the mobile view |
| 2026-12-12 | Step 3 | Wrote the httpError and validators helpers, user and shop models, authService (bcrypt hashing, JWT, register transaction), authController with validation, verifyToken, requireRole, auth routes and createAdmin.js; fixed the MySQL 8 login after restarts; ran automated checks of all cases | Approved the installs, chose the localhost-only MySQL fix, created my admin account with createAdmin.js and checked that it can log in |
| 2026-12-12 | Step 4 | Wrote AuthContext, ProtectedRoute, AuthLayout, the Log in and Sign up pages (role cards, shop box, server field errors), the districts list, the profile menu with logout, and connected the header and side menus to the logged-in user | Tested the pages in the browser: sign up for each role, field errors, wrong password, role redirects, refresh, logout and the phone layout |
| 2026-12-12 | Step 5 | Wrote seedDemo.js (demo customer, 6 approved shops, 3 pending applications and the 9 Yıldız Market products from the design, safe to run twice) and tested it twice on a temporary database | Chose my demo password, ran the script on my database and checked the data in MySQL Workbench |
