# NovaCart — Java Full Stack E-Commerce

A full-stack e-commerce web application built with **Java / Spring Boot** (REST API & JPA persistence), **MySQL** (relational database), and **Angular** (Bold Dark Mode storefront).

## Features
- **Product Catalog & Filtering:** Browse products by category with server-side pagination and configurable page size.
- **Live Search & Product Details:** Search products by keyword and view detailed product pages.
- **Shopping Cart:** Add/remove items, adjust quantities, and view live cart totals and item counts.
- **Full-Stack Checkout:** Validated customer, shipping/billing address (with "same as shipping" sync), and payment form backed by `POST /api/checkout/purchase`, persisting orders to MySQL and returning an order tracking number.
- **Custom UI Theme:** Dark obsidian interface with cyan/violet accents and **Playfair Display** + **DM Sans** typography.

## Tech Stack
- **Backend:** Java, Spring Boot 2.2.7, Spring Data JPA, Spring Data REST, Maven Wrapper
- **Database:** MySQL (`full-stack-ecommerce`)
- **Frontend:** Angular 9, TypeScript, Bootstrap 4, ng-bootstrap, Font Awesome

## Project Structure
```text
Ecommerce/
├── backend/
│   ├── spring-boot-ecommerce/   # Spring Boot REST API & JPA entities
│   └── sql-resources/           # MySQL user & product seed scripts
└── frontend/
    └── angular-ecommerce/       # Angular storefront application
```

## Getting Started

### 1. Database Setup (MySQL)
Start MySQL, create the `ecommerceapp` user, and import the schema + sample products:
```bash
mysql -u root -p -e "CREATE USER IF NOT EXISTS 'ecommerceapp'@'localhost' IDENTIFIED BY 'ecommerceapp'; GRANT ALL PRIVILEGES ON *.* TO 'ecommerceapp'@'localhost'; FLUSH PRIVILEGES;"
mysql -u root -p < backend/sql-resources/02-create-products.sql
```
*(Customer, address, order, and order-item tables are created automatically by Hibernate on startup.)*

### 2. Run the Spring Boot Backend (`http://localhost:8090`)
```bash
cd backend/spring-boot-ecommerce
chmod +x mvnw
./mvnw clean spring-boot:run
```

### 3. Run the Angular Frontend (`http://localhost:4200`)
Requires **Node.js 16** (or Node 18 with `NODE_OPTIONS=--openssl-legacy-provider`):
```bash
cd frontend/angular-ecommerce
npm install
npm start
```

Open **`http://localhost:4200/`** in your browser.
