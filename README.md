# StoreOps – Retail Inventory & Order Management System

StoreOps is a retail inventory and order management backend application built using Java, Spring Boot, and MySQL. It provides REST APIs to manage products, stores, customers, inventory, and customer orders.

The application integrates order processing with inventory management, automatically updating stock when orders are placed or cancelled. It also includes order status management, request validation, centralized exception handling, and transaction management.

## Features

- **Product Management:** Create, retrieve, update, and delete products.
- **Store Management:** Create, retrieve, update, and deactivate stores.
- **Customer Management:** Create, retrieve, update, and delete customer records.
- **Inventory Management:** Manage stock across different stores and products.
- **Order Management:** Create orders and retrieve order information.
- **Automatic Stock Deduction:** Automatically reduces inventory when an order is placed.
- **Stock Validation:** Prevents orders when sufficient inventory is unavailable.
- **Order Status Management:** Supports PENDING, CONFIRMED, CANCELLED, and COMPLETED statuses.
- **Stock Restoration:** Restores inventory when an order is cancelled.
- **Transaction Management:** Ensures inventory changes are rolled back when an order fails.
- **Exception Handling:** Handles validation errors, missing resources, duplicate records, and invalid order status transitions.

## Tech Stack

| Technology | Purpose |
|---|---|
| Java 21 | Programming Language |
| Spring Boot | Backend Framework |
| Spring Data JPA | Database Operations |
| Hibernate | Object-Relational Mapping |
| MySQL 8 | Relational Database |
| Maven | Build and Dependency Management |
| Swagger UI / OpenAPI | API Documentation and Testing |
| Postman | API Testing |
| Git & GitHub | Version Control |

## Project Architecture

The project follows a layered architecture to separate responsibilities and maintain organized code.

| Layer | Responsibility |
|---|---|
| Controller | Handles incoming REST API requests |
| Service | Contains business logic |
| Repository | Handles database operations |
| Entity | Represents database tables |
| DTO | Manages API request and response data |
| Exception | Handles application exceptions centrally |
| Enums | Defines order status values |

## Project Modules and API Endpoints

All APIs use the base URL:

`http://localhost:8080`

### 1. Store Management

Base endpoint: `/api/stores`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/stores` | Create a store |
| GET | `/api/stores` | Retrieve all stores |
| GET | `/api/stores/{id}` | Retrieve a store by ID |
| PUT | `/api/stores/{id}` | Update store details |
| PATCH | `/api/stores/{id}/deactivate` | Deactivate a store |

### 2. Product Management

Base endpoint: `/api/products`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/products` | Create a product |
| GET | `/api/products` | Retrieve all products |
| GET | `/api/products/{id}` | Retrieve a product by ID |
| PUT | `/api/products/{id}` | Update product details |
| DELETE | `/api/products/{id}` | Delete a product |

### 3. Inventory Management

Base endpoint: `/api/inventory`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/inventory/stores/{storeId}/products/{productId}` | Create inventory |
| GET | `/api/inventory` | Retrieve all inventory |
| GET | `/api/inventory/{id}` | Retrieve inventory by ID |
| GET | `/api/inventory/stores/{storeId}` | Retrieve inventory by store |
| GET | `/api/inventory/products/{productId}` | Retrieve inventory by product |
| PUT | `/api/inventory/{id}` | Update inventory |

### 4. Customer Management

Base endpoint: `/api/customers`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/customers` | Create a customer |
| GET | `/api/customers` | Retrieve all customers |
| GET | `/api/customers/{id}` | Retrieve a customer by ID |
| PUT | `/api/customers/{id}` | Update customer details |
| DELETE | `/api/customers/{id}` | Delete a customer |

### 5. Order Management

Base endpoint: `/api/orders`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/orders` | Create an order |
| GET | `/api/orders` | Retrieve all orders |
| GET | `/api/orders/{orderId}` | Retrieve an order by ID |
| PATCH | `/api/orders/{orderId}/status` | Update order status |

## Order Processing Workflow

1. A customer places an order for one or more products at a selected store.
2. The system validates the customer, store, products, and available inventory.
3. Product prices are retrieved from the database.
4. The system calculates item subtotals and the total order amount.
5. Inventory stock is automatically reduced.
6. The order is saved with PENDING status.
7. The order can subsequently be confirmed, completed, or cancelled.
8. When an order is cancelled, the ordered quantities are restored to inventory.

Transaction management ensures that failed order processing does not leave partial inventory updates.

### Order Status Transitions

The following status transitions are supported:

- PENDING → CONFIRMED
- PENDING → CANCELLED
- CONFIRMED → COMPLETED
- CONFIRMED → CANCELLED

Invalid status transitions are rejected by the application.

## API Documentation – Swagger UI

StoreOps uses Swagger UI for interactive REST API documentation.

After starting the Spring Boot application, open:

`http://localhost:8080/swagger-ui/index.html`

Swagger UI allows users to:

- Explore available REST API endpoints.
- View request parameters and response schemas.
- Execute GET, POST, PUT, PATCH, and DELETE requests.
- Test API responses directly from the browser.

### Swagger UI Preview

![StoreOps Swagger UI](screenshots/swagger-ui.png)

## Database Configuration

StoreOps uses MySQL as its relational database.

Create the development database:

```sql
CREATE DATABASE storeops_dev;
```

Configure the database connection in:

`src/main/resources/application.properties`

The database password is configured through the `DB_PASSWORD` environment variable.

**Note:** Never commit database passwords or other sensitive credentials to GitHub.

## How to Run the Project

### Prerequisites

- Java 21
- MySQL 8
- Git
- Maven Wrapper (included in the project)
- Postman (optional, for API testing)

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd storeops
```

Replace `YOUR_GITHUB_REPOSITORY_URL` with the actual GitHub repository URL.

### 2. Configure the Database

- Make sure MySQL is running.
- Create the `storeops_dev` database.
- Configure the database username in `application.properties`.

### 3. Set the Database Password

For Windows PowerShell:

```powershell
$env:DB_PASSWORD = Read-Host "Enter MySQL password"
```

### 4. Run the Application

```powershell
.\mvnw.cmd spring-boot:run
```

The Spring Boot application will start at:

`http://localhost:8080`

### 5. Open API Documentation

After the application starts, visit:

`http://localhost:8080/swagger-ui/index.html`

## Testing

The REST APIs have been tested using Postman and Swagger UI.

The following scenarios were verified:

- Successful product, store, customer, and inventory operations.
- Successful order creation.
- Automatic inventory deduction after order placement.
- Rejection of orders with insufficient stock.
- Invalid customer, store, and product ID handling.
- Empty order and invalid quantity validation.
- Transaction rollback when order creation fails.
- Order retrieval by ID and retrieval of all orders.
- Valid and invalid order status transitions.
- Order cancellation and automatic stock restoration.
- Prevention of repeated or invalid status updates.

## Current Project Scope

This version focuses on backend development and REST API functionality.

The following features are outside the current implementation scope:

- Frontend dashboard.
- User authentication and authorization.
- Payment integration.
- Delivery tracking.

## Author

**Kriti Saxena**

Computer Science and Engineering Graduate

GitHub: [saxenaKriti2806](https://github.com/saxenaKriti2806)
