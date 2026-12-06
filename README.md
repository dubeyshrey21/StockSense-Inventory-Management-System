# StockSense – Inventory & Demand Forecasting Platform

A full-stack inventory management platform designed to help businesses track stock, manage sales and suppliers, analyze inventory performance, and forecast future demand to make smarter replenishment decisions.

## Overview

StockSense combines inventory management with demand forecasting and analytics to provide better visibility into stock levels, sales trends, and replenishment requirements. It helps reduce stockouts, identify slow-moving products, and support data-driven inventory decisions.

## Features

- **Dashboard:** Overview of inventory, sales, stock alerts, and key business metrics.
- **Inventory Management:** Add, update, view, and manage product information and stock quantities.
- **Sales Management:** Record and track sales transactions.
- **Supplier Management:** Maintain supplier details and lead-time information.
- **Demand Forecasting:** Estimate product demand using a 30-day moving average.
- **Smart Reordering:** Calculate suggested replenishment quantities using forecast demand, supplier lead time, and safety stock.
- **Stock Health Monitoring:** Identify healthy, low-stock, reorder-needed, and slow-moving products.
- **Analytics:** Visualize inventory and sales performance through charts and summaries.
- **Forecast Export:** Export forecast information as CSV.
- **Role-Based Access:** Separate administrative and customer-facing functionality.

## Technology Stack

### Frontend
- React.js
- Vite
- React Router
- Recharts
- Lucide React
- CSS

### Backend
- Java
- Spring Boot
- Spring Security
- Spring Data JPA
- Maven

### Database
- MySQL

### Tools
- Git
- GitHub
- Postman
- VS Code / Eclipse

## Demand Forecasting

StockSense uses a moving-average-based approach to estimate demand.

**Forecasted Daily Demand:**

Average daily sales calculated from the previous 30 days.

**Suggested Reorder Quantity:**

`Forecasted Daily Demand × (Supplier Lead Time + Safety Days) − Current Stock`

The suggested reorder quantity is kept non-negative.

The safety-stock period is configured as 7 days in the current replenishment logic.

## Project Structure

```text
StockSense-Inventory-Management-System/
│
├── Inventory-backend/
│   └── Inventory-backend/
│       └── backend-out/
│           ├── src/
│           │   ├── main/
│           │   │   ├── java/
│           │   │   └── resources/
│           │   └── test/
│           ├── pom.xml
│           └── mvnw
│
├── stocksense-frontend/
│   └── frontend/
│       ├── src/
│       │   ├── pages/
│       │   ├── App.jsx
│       │   └── main.jsx
│       ├── package.json
│       └── vite.config.js
│
├── Screenshot/
│
└── README.md
```

## Getting Started

### Prerequisites

- Java 17 or compatible version required by the backend
- Maven (or included Maven wrapper)
- Node.js and npm
- MySQL

### 1. Clone the Repository

```bash
git clone https://github.com/dubeyshrey21/StockSense-Inventory-Management-System.git
cd StockSense-Inventory-Management-System
```

### 2. Configure the Database

Create a MySQL database for the application.

Configure your database connection in the backend `application.properties` using environment variables:

```properties
spring.datasource.url=${DB_URL}
spring.datasource.username=${DB_USERNAME}
spring.datasource.password=${DB_PASSWORD}
```

Set the corresponding environment variables before starting the backend. Never commit actual database credentials.

### 3. Run the Backend

```bash
cd Inventory-backend/Inventory-backend/backend-out
./mvnw spring-boot:run
```

If required, make the wrapper executable:

```bash
chmod +x mvnw
```

### 4. Run the Frontend

Open another terminal:

```bash
cd stocksense-frontend/frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your terminal.

Ensure the frontend API configuration points to the running backend.

## Screenshots

Application screenshots are available in the [`Screenshot`](./Screenshot) directory.

## Future Enhancements

- Advanced time-series forecasting models
- Automated reorder notifications
- Cloud deployment
- Multi-warehouse inventory support
- Enhanced reporting and business insights

## Author

**Shrey Dubey**

- GitHub: [@dubeyshrey21](https://github.com/dubeyshrey21)

---

*StockSense – Smarter Inventory. Better Decisions.*
