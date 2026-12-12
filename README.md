# Komşu

**Groceries from the shop next door.**

Komşu ("neighbour" in Turkish) is a grocery ordering and delivery management system for local shops. Customers order from approved shops in their district and pay in cash at the door. Shop owners manage their products and orders, and an admin approves shops and manages the platform.

Graduation Project · Altınbaş University

## Progress

The project is built in small steps ([docs/BUILD_PROMPTS.md](docs/BUILD_PROMPTS.md)). Each finished step is one commit.

**Phase 0 – Foundation**
- [x] Step 0 – Tailwind CSS and design tokens
- [x] Step 1 – Express server, MySQL database and health check
- [x] Step 2 – Routing, API client, UI components and layouts

**Phase 1 – Accounts**
- [x] Step 3 – Sign up, log in and roles on the server (JWT)
- [x] Step 4 – Log in and Sign up pages
- [x] Step 5 – Demo data script

**Phase 2 – Admin and shop setup**
- [x] Step 6 – Shop applications and categories (admin)
- [x] Step 7 – Products with image upload (shop owner)
- [x] Step 8 – Shop profile and approval status (shop owner)

**Phase 3 – Browsing**
- [ ] Step 9 – Home page with the shop list and district filter
- [ ] Step 10 – Shop page, product search and product details

**Phase 4 – Basket**
- [ ] Step 11 – Basket (one shop per basket)

**Phase 5 – Ordering**
- [ ] Step 12 – Checkout and placing an order
- [ ] Step 13 – My orders and order details

**Phase 6 – Shop order processing**
- [ ] Step 14 – Order board and shop overview

**Phase 7 – Admin extras and polish**
- [ ] Step 15 – Admin overview, users and all orders
- [ ] Step 16 – Profile, mobile check and polish

**Phase 8 – Testing**
- [ ] Step 17 – Postman collection, test cases and automated tests

**Phase 9 – Deploy (optional)**
- [ ] Step 18 – Free hosting for the database, API and website

## Tech stack

- **Client:** React + Vite, Tailwind CSS
- **Server:** Node.js + Express
- **Database:** MySQL

## Project structure

```
client/   React front end
server/   Express API, database schema and scripts
docs/     Build steps, product design and AI usage log
```

## Setup

The full setup guide will be added at the end of the project.
