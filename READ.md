# CraftingTable

CraftingTable is a full-stack online store project I made for my university course. The idea is inspired by D&R and Minecraft style, and it includes things like books, vinyl records, notebooks, desk lamps, and build sets.

I built the frontend with React and Vite, the backend with Spring Boot, and I used PostgreSQL and Firebase for the database and user accounts.

## What You Can Do

### As a customer
- Browse 5 categories and 15 starter products on the home page and catalog page.
- Search for products, filter by category, sort by price, and show only items in stock.
- Add products to the cart, change the amount, or remove them. You cannot add more than the stock limit.
- Sign in and place an order with a shipping address (at least 10 characters). Payment is simulated, so no real card info is used, and every order gets a `SIM-...` code.
- Check your past orders and their status on the `/orders` page.
- Ask a question on a product page and read the admin's reply there.

### As an admin (`/admin`)
- Add new products, edit them, upload images, or hide products from the store.
- Update stock numbers and filter products with low stock (5 or less).
- View customer orders and change their status (`PENDING`, `CONFIRMED`, `SHIPPED`, `DELIVERED`, `CANCELLED`).
- Read and answer customer questions.

## Technologies Used

- **Frontend:** React 19, Vite, Material UI (MUI), Axios, Firebase
- **Backend:** Java, Spring Boot, Maven, Spring Data JPA, Firebase Admin SDK
- **Database:** PostgreSQL (`craftingtabledb`)

## Project Folders

- `SourceCode/frontend` - React website (port `3000`). Starter product images are in `public/images/`.
- `SourceCode/backend` - Spring Boot API (port `8080`).
- `SourceCode/backend/database` - SQL files (`ddlschema.sql` for tables and `dmlseeds.sql` for starter data).

## How to Run It

Before you start, you need Java, Node.js, PostgreSQL (port `5432`), and a Firebase project with Authentication turned on.

### 1. Download the project
```bash
git clone [https://github.com/sevsaylight/CraftingTable.git](https://github.com/sevsaylight/CraftingTable.git)
cd CraftingTable
```

### 2. Set up the database
1. Create a PostgreSQL database named `craftingtabledb`.
2. Run `SourceCode/backend/database/ddlschema.sql` first to create the tables.
3. Run `SourceCode/backend/database/dmlseeds.sql` next to add the 5 categories and 15 products.
4. Check `SourceCode/backend/src/main/resources/application.properties` and update the PostgreSQL username or password if yours is different.

### 3. Add the Firebase key
I didn't upload my Firebase private key file to GitHub because it is private.

1. Download your service account JSON file from Firebase Console.
2. Rename it to `firebase-service-account.json`.
3. Put it in `SourceCode/backend/src/main/resources/`.
4. If you use your own Firebase project, update `SourceCode/frontend/src/firebase.js` with your web config.

### 4. Start the backend
You can open `SourceCode/backend` in IntelliJ IDEA and run `StoreApplication.java`, or use the terminal.

On Windows:
```powershell
cd SourceCode\backend
.\mvnw.cmd spring-boot:run
```

On Mac/Linux:
```bash
cd SourceCode/backend
./mvnw spring-boot:run
```

### 5. Start the frontend
Open a second terminal:
```bash
cd SourceCode/frontend
npm install
npm run dev
```

Then open `http://localhost:3000` in your browser.

### 6. Make an admin account
Sign up once on the website so your account is saved in PostgreSQL. Then run this SQL in pgAdmin with your own email:

```sql
UPDATE users
SET role = 'ADMIN'
WHERE email = 'your-email@example.com';
```

Log out and log in again, and the **Admin** button will show up in the top menu.

## Pages

- `/` - Home page
- `/catalog` - All products with search and filters
- `/cart` - Shopping cart
- `/login` - Sign in and sign up
- `/checkout` - Checkout page (login needed)
- `/orders` - Order history (login needed)
- `/admin` - Admin panel (admin only)

## Notes

- Because `spring.jpa.hibernate.ddl-auto=validate` is on, you need to run `ddlschema.sql` before starting the backend.
- Prices and stock are checked on the backend when you place an order, not only on the frontend.
- Starter images load from `public/images/` on port `3000`. New images uploaded from the Admin Panel are saved to the backend `media/` folder and load from port `8080`.
- Payment is fake (only for this project), so it does not use real credit card data.
