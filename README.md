# StoreOps – Retail Inventory & Order Management System

**A Full-Stack Application for Managing Retail Operations**

<p align="center">
  <a href="https://storeops-frontend.onrender.com">Live Demo</a> •
  <a href="https://storeops-api-r9x4.onrender.com/swagger-ui/index.html">API Documentation</a> •
  <a href="https://github.com/saxenaKriti2806/storeops">GitHub Repository</a>
</p>

StoreOps is a full-stack retail inventory and order management application built to simplify day-to-day retail operations. It provides a centralized platform to manage products, stores, customers, inventory, and customer orders.

The application combines a React-based dashboard with a Spring Boot REST API and a MySQL-compatible database. It includes automated inventory updates during order processing, stock validation, order status management, and business analytics.

## Live Application

| Component | Link |
|---|---|
| Frontend | https://storeops-frontend.onrender.com |
| Backend API | https://storeops-api-r9x4.onrender.com |
| Swagger API Documentation | https://storeops-api-r9x4.onrender.com/swagger-ui/index.html |
| Backend Health Check | https://storeops-api-r9x4.onrender.com/actuator/health |

**Demo notice:** This is currently a public demo without authentication or authorization. Please use sample data only. Do not enter real customer information or confidential business data.

## Features

- **Dashboard:** View key business metrics, sales trends, recent orders, and inventory insights.
- **Product Management:** Create, view, update, and delete products.
- **Store Management:** Manage store records and deactivate stores.
- **Customer Management:** Create, view, update, and delete customer records.
- **Inventory Management:** Track stock across different stores and products.
- **Order Management:** Create and retrieve customer orders and manage order statuses.
- **Automatic Stock Deduction:** Inventory is reduced when an order is placed.
- **Stock Validation:** Prevents orders when sufficient inventory is unavailable.
- **Order Cancellation:** Restores inventory when an order is cancelled.
- **Transaction Management:** Maintains consistency during order processing.
- **Centralized Exception Handling:** Handles validation errors, missing resources, and invalid operations.
- **Analytics:** Provides order and inventory insights through the dashboard.

## Tech Stack

| Layer | Technologies |
|---|---|
| Backend | Java 21, Spring Boot |
| API | REST APIs, Spring WebMVC |
| Database | MySQL 8, TiDB Cloud |
| ORM | Spring Data JPA, Hibernate |
| Frontend | React.js, JavaScript (JSX) |
| Styling | HTML5, CSS3 |
|
