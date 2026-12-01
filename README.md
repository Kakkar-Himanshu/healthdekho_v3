# HealthDekho

HealthDekho is an insurance management web application. Customers can explore insurance products, get recommendations, register policies, and track premium installments.

## Quick start

Run these commands from the project root. Keep the backend and frontend running in separate terminals.

### 1. Create/start the local PostgreSQL database

**Recommended: Docker Compose**

```sh
docker compose up -d
```

This starts PostgreSQL and creates the `healthdekho` database with the local evaluation credentials shown below.

**Alternative: use an installed PostgreSQL server**

Connect to your local PostgreSQL server as an administrator:

```sh
psql -U postgres -h localhost -p 5432
```

At the `psql` prompt, create the application user and database:

```sql
CREATE USER healthdekho WITH PASSWORD 'healthdekho';
CREATE DATABASE healthdekho OWNER healthdekho;
\q
```

Run these SQL commands once on a fresh PostgreSQL installation. Choose Docker Compose or your installed PostgreSQL server; both use port `5432` by default.

| Setting | Value |
|---|---|
| Database | `healthdekho` |
| Host | `localhost` |
| Port | `5432` |
| Username | `healthdekho` |
| Password | `healthdekho` |
| JDBC URL | `jdbc:postgresql://localhost:5432/healthdekho` |

These are local evaluation credentials only. The backend uses them by default, so no `.env` file is required for a standard local run. To use different settings, update the datasource configuration in `backend/src/main/resources/application.properties` or provide the corresponding environment variables.

### 2. Build and run the backend

In the first terminal:

```sh
cd backend
mvn clean install
mvn spring-boot:run
```

The API will be available at `http://localhost:9090`. On startup, the backend creates/updates the database schema and loads sample data from `backend/src/main/resources/schema.sql` and `backend/src/main/resources/data.sql`.

`mvn clean install` compiles the project, runs its tests, and packages it. `mvn clean compile` is an alternative if you only want a compile check; it is not necessary to run both.

### 3. Install and run the frontend

In a second terminal:

```sh
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## Features

- Customer sign-up and sign-in with secure sessions
- Dashboard showing registered policies and upcoming premium payments
- Browse available insurance products and view policy details
- Recommendations based on age, policy term, and insurance type
- Register eligible policies and generate an installment schedule
- Search registered policies and view payment history
- Responsive React interface backed by a Spring Boot REST API

## Sign in

The sample data includes customer records but does not include sign-in passwords. On the sign-in page, choose **Create an account**:

- To use an imported sample customer, sign up using that customer's email address to set up its sign-in.
- Or create a new customer account.

## Recommendations and AWS Bedrock

Recommendation generation works without AWS credentials. The application first selects active products that the customer is eligible for and has not already registered. If AWS Bedrock is configured, Spring AI generates recommendation explanations; otherwise, the backend uses its built-in fallback explanations.

To explicitly disable AI calls, set `AI_ENABLED=false` in the environment or set `app.ai.enabled=false` in the project-root `.env` file. To use AWS Bedrock, configure the AWS credentials, region, and model in `.env`; do not share or commit real credentials.

## Useful API endpoints

All endpoints are under `/api`. Sign-in is required except for sign-up and sign-in endpoints.

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/auth/signup` | Create an account |
| `POST` | `/api/auth/login` | Sign in |
| `GET` | `/api/dashboard` | Get the customer's registered policies |
| `GET` | `/api/products/available` | List products available to the customer |
| `POST` | `/api/recommendations` | Generate product recommendations |
| `POST` | `/api/policies` | Register a policy |
| `GET` | `/api/payments` | View premium installments |

## Requirements

- Java 21
- Maven 3.9+
- Node.js 20+ and npm
- Docker Desktop with Docker Compose, or a local PostgreSQL installation

## Frontend production build

```sh
cd frontend
npm install
npm run build
```

## Project structure

```text
backend/                         Spring Boot REST API
  src/main/java/                 Controllers, services, repositories, and models
  src/main/resources/schema.sql  PostgreSQL schema
  src/main/resources/data.sql    Sample data
frontend/                        React + Vite web application
docker-compose.yml               Local PostgreSQL service
```
