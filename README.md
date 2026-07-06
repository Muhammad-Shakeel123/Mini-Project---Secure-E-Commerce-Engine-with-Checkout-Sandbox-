# Mini Project - Secure E-Commerce Engine with Checkout Sandbox

Node.js + Express + MongoDB backend implementing a simple e-commerce flow:

- Auth (register/login) using JWT
- Products CRUD (protected)
- Cart (protected)
- Checkout sandbox (payment intent + confirmation) with tamper-proof payload verification

API docs are generated via Swagger.

---

## Features

### Security & correctness

- **JWT auth** via `Authorization: Bearer <token>`
- **Inventory protection** on checkout using transactional updates in MongoDB sessions
- **Anti-tampering checkout**: payment confirmation verifies an HMAC signature generated at intent-creation time
- **Server-side cart & order consistency**: checkout confirmation validates submitted items match what’s stored in the DB cart

### Developer experience

- Swagger UI available at `/api-docs`
- `/api-docs.json` and `/api-docs/debug` help verify route generation

---

## Project structure

- `backend/` - Express application (ESM)
- `backend/src/routes/*` - HTTP routes (versioned under `/api/v1`)
- `backend/src/controllers/*` - request handlers
- `backend/src/services/*` - business logic
- `backend/src/middlewares/*` - auth + error handling + validation helpers
- `backend/src/models/*` - Mongoose models
- `backend/src/utils/*` - API response/error helpers, env helper

---

## Prerequisites

- Node.js 18+ (recommended)
- MongoDB running locally or a reachable MongoDB instance

---

## Setup

### 1) Install dependencies

```bash
cd backend
npm install
```

### 2) Configure environment variables

Copy the sample env file:

```bash
copy .env.sample .env
```

Edit values as needed.

> Note: the server loads env with `dotenv.config({ path: "./env" })` from `backend/src/index.js`, so the real file name must be `backend/env` **or** `backend/.env` depending on your setup. In this project the default script uses `dotenv/config` and `src/index.js` explicitly loads `./env`. For compatibility, keep `backend/env` **or** adjust if you renamed it.

If you want the common approach, create `backend/env` with the same contents as `.env`.

### 3) Run in development

```bash
cd backend
npm run dev
```

Server will start on `PORT` (default `8000`).

---

## Environment variables

Create `backend/.env` or `backend/env` from `backend/.env.sample`.

- `PORT` - server port (default `8000`)
- `DB_URL` - Mongo connection string (example: `mongodb://localhost:27017`)
- `JWT_SECRET` - secret for signing JWT tokens
- `JWT_EXPIRES_IN` - optional, token lifetime (default `7d` in code)
- `PAYMENT_SANDBOX_SECRET` - secret used for HMAC signature of paymentPayload

Database name:

- `DB_NAME` is hardcoded in `backend/src/constants.js` as `e-commerce-engine`.

---

## API base URL

All routes are mounted under:

- `http://localhost:<PORT>/api/v1`

---

## Swagger / API Docs

- Swagger UI: `GET /api-docs`
- Swagger JSON: `GET /api-docs.json`

---

## Endpoints

### Auth

#### Register

`POST /auth/register`

Body:

```json
{
  "username": "Alice",
  "email": "alice@example.com",
  "password": "strong_password"
}
```

#### Login

`POST /auth/login`

Body:

```json
{
  "email": "alice@example.com",
  "password": "strong_password"
}
```

Returns:

- `token` (JWT)

---

### Products (protected)

#### Get all products

`GET /product/`

#### Create product

`POST /product/create`

Header:

- `Authorization: Bearer <token>`

Body:

```json
{
  "name": "Laptop",
  "price": 999.99,
  "inventoryCount": 10
}
```

#### Get product by id

`POST /product/get`

Body:

```json
{ "productId": "<mongo_id>" }
```

#### Update product

`PATCH /product/update`

Body:

```json
{
  "productId": "<mongo_id>",
  "name": "Laptop Pro",
  "price": 1099.99,
  "inventoryCount": 8
}
```

#### Delete product

`DELETE /product/delete`

Body:

```json
{ "productId": "<mongo_id>" }
```

---

### Cart (protected)

#### Add to cart

`POST /cart/add`

Body:

```json
{ "productId": "<mongo_id>", "quantity": 2 }
```

#### Update cart item

`PATCH /cart/update`

Body:

```json
{ "productId": "<mongo_id>", "quantity": 3 }
```

#### Remove from cart

`DELETE /cart/remove`

Body:

```json
{ "productId": "<mongo_id>" }
```

#### Get cart

`GET /cart/get`

---

### Checkout (protected) - Payment Sandbox

Flow:

1. **Create intent** using the cart stored in DB (ignores any client-supplied items for security)
2. **Confirm checkout** by submitting the returned `paymentIntentId` and `paymentPayload`
3. Server verifies the HMAC signature + that submitted items match the current DB cart
4. Server performs inventory decrement and creates an Order in a MongoDB transaction

#### Create payment intent

`POST /checkout/intent`

Header:

- `Authorization: Bearer <token>`

Body:

```json
{
  "items": [{ "productId": "<mongo_id>", "quantity": 2 }]
}
```

Returns:

- `paymentIntentId`
- `clientSecret` (sandbox string)
- `paymentPayload` including `signature`

#### Confirm checkout

`POST /checkout/confirm`

Header:

- `Authorization: Bearer <token>`

Body:

```json
{
  "paymentIntentId": "<paymentIntentId>",
  "items": [{ "productId": "<mongo_id>", "quantity": 2 }],
  "paymentPayload": {
    "paymentIntentId": "<paymentIntentId>",
    "items": [{ "productId": "<mongo_id>", "quantity": 2 }],
    "signature": "<signature>"
  }
}
```

Returns:

- `orderId`
- `paymentStatus: "paid"`

---

## Notes on the payment sandbox

This project simulates a payment provider using:

- `paymentIntentId` random generation (`pi_<random>`)
- `clientSecret` as a placeholder string (`cs_<paymentIntentId>`)
- `paymentPayload.signature` computed as:
  - `HMAC-SHA256(PAYMENT_SANDBOX_SECRET, JSON.stringify({ paymentIntentId, items }))`

During `/checkout/confirm`, the server:

- recomputes and validates the signature
- checks `paymentIntentId` matches
- checks the submitted `items` match DB cart contents exactly

---

## Troubleshooting

### Mongo connection fails

- Verify `DB_URL` is correct.
- Ensure MongoDB is running and reachable.

### JWT errors

- Ensure `Authorization: Bearer <token>` is provided.
- Ensure `JWT_SECRET` matches the value used during login.

### Checkout signature errors

- Ensure you pass back the **exact** `paymentPayload` received from `/checkout/intent`.

