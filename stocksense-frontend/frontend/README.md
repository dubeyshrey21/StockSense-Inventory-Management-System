# StockSense – frontend

React + Vite frontend for the Spring Boot Inventory Platform.

## Run
1. Start MySQL and the Spring Boot backend (port 8080).
2. In this folder:
   ```
   npm install
   npm run dev
   ```
3. Open http://localhost:5173

First admin login (created by DataInitializer): `admin` / `Admin@123`
Customers can register from the login page.

## Config
- `.env` → `VITE_API_URL` (default `http://localhost:8080`)
- App name and currency symbol: `src/lib.js`
- The backend CORS only allows `http://localhost:5173`, so keep this port. Update `SecurityConfig.java` when you deploy.

## Screens
Admin: Dashboard, Inventory (add/edit/delete, record sale), Demand forecast, Sales, Suppliers, Analytics.
Customer: read-only product catalogue.
