# HealthDekho — Insurance Management System

A full stack Java 21, Spring Boot 3.5.7, Spring Data JPA, PostgreSQL, Spring AI, React and Axios application covering the three supplied functional requirements: customer dashboard and policy discovery, AI policy recommendations, and insurance policy registration.

## Requirements

- Java 21 and Maven 3.9+
- Node.js 20+ and npm
- PostgreSQL 16+, or Docker Compose
- AWS Bedrock credentials for model-generated recommendation explanations

## Start PostgreSQL

From the project root, run `docker compose up -d`. Docker is not required if PostgreSQL is installed locally; create database `healthdekho`. Copy `.env.example` to `.env` and set `spring.datasource.url`, `spring.datasource.username`, and `spring.datasource.password` to match your database.

The compose file's local database credentials are `healthdekho` / `healthdekho`; set `spring.datasource.username` and `spring.datasource.password` in `.env` when using the included PostgreSQL container.

On startup the backend applies the idempotent PostgreSQL scripts in `backend/src/main/resources/schema.sql` and `data.sql`, then Hibernate validates the mappings. The supplied data script adds five customers, four products, sample policies, installments, payment records, and recommendation/claim history. Existing records are preserved by the script's conflict handling. Use a fresh database for a first local setup; the previous Hibernate-generated local tables used a different layout and need a migration before they can be reused.

The supplied AWS customer schema has no login fields. The application therefore stores sign-in names and password hashes in the additional `customer_credentials` table created by `schema.sql`, leaving the supplied business tables intact. Imported customers do not have passwords in `data.sql`; use **Create an account** with the customer's imported email to set a password before signing in. New sign-ups use their email address as their sign-in name.

If PostgreSQL reports `FATAL: role "healthdekho" does not exist`, create the app login from pgAdmin. Connect the Query Tool to the `healthdekho` database using your PostgreSQL administrator account and run this once:

```sql
CREATE ROLE healthdekho WITH LOGIN PASSWORD 'healthdekho';
GRANT ALL PRIVILEGES ON DATABASE healthdekho TO healthdekho;
GRANT USAGE, CREATE ON SCHEMA public TO healthdekho;
```

Set `spring.datasource.username` and `spring.datasource.password` in `.env` to the app role credentials. If you use a different database name, update the `GRANT ... ON DATABASE` target and `spring.datasource.url`.

## Start the backend

```sh
cd backend
mvn spring-boot:run
```

The REST API runs on `http://localhost:9090`. To sign in as one of the imported customers, first set a password through **Create an account** using that customer's email.

Recommendations use AWS Bedrock Converse. Copy the supplied properties template and enter your database and AWS credentials:

```sh
cp -n .env.example .env
# Edit .env and set spring.datasource.* and spring.ai.bedrock.aws.* values.
```

Spring Boot imports the repository-root `.env` when launched from either the project root or `backend` directory. The file uses canonical Spring property names so database and Bedrock settings bind correctly. The file is ignored by Git. In production, inject these values through the deployment platform's secret manager instead of storing a `.env` file. AWS credentials need Bedrock model invocation permissions in the configured region; an IAM role is preferable to long-lived access keys where available.

Configure `spring.ai.bedrock.converse.chat.options.model` to a chat model enabled for your AWS account and region. For HTTPS production deployments, set `server.servlet.session.cookie.secure=true`; it is false in the local HTTP template. `app.ai.embedding-model` is reserved for a future embedding feature; the current application does not call an embedding model. Production schema handling defaults to Hibernate validation (`spring.jpa.hibernate.ddl-auto=validate`); apply database schema migrations before deploying.

## Start the frontend

In a second terminal:

```sh
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Axios sends the session cookie to the backend. Set `VITE_API_URL` only when the backend API uses a different origin.

## Features

- Spring Security authenticated customer sessions and customer-scoped API queries
- Customer dashboard with registered policies, cover totals, and upcoming installments
- Available product discovery that excludes products already registered by the customer
- Spring AI recommendations saved in PostgreSQL and constrained to eligible active database products
- Policy registration with customer details, age eligibility, duplicate prevention, maturity date, total premium, and installment schedule
- Customer policy search and premium schedule/payment history
- SQL-managed local sample data and responsive React interface

## Project layout

```text
backend/src/main/resources/schema.sql   PostgreSQL schema used locally and for deployment
backend/src/main/resources/data.sql     Idempotent sample data
backend/                                Spring Boot MVC application
frontend/                               React + Vite application and Axios API client
docker-compose.yml
```
