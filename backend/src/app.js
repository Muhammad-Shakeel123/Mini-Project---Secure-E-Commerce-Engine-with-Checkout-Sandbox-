import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import swaggerJsdoc from "swagger-jsdoc";
import path from "path";
import { fileURLToPath } from "url";

import { errorHandler } from "./middlewares/error.middleware.js";
import apiRoutes from "./routes/index.js";

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ================= Swagger Configuration =================
const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title:
        "Mini Project - Secure E-Commerce Engine with Checkout Sandbox API Documentation",
      version: "1.0.0",
      description: "API endpoints for our application",
    },
    servers: [
      {
        url: "/api/v1",
        description: "Local Server",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "Enter your token in the format: Bearer <token>",
        },
      },
      schemas: {
        Product: {
          type: "object",
          properties: {
            _id: { type: "string" },
            name: { type: "string" },
            price: { type: "number" },
            inventoryCount: { type: "number" },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        Cart: {
          type: "object",
          properties: {
            _id: { type: "string" },
            userId: { type: "string" },
            items: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  productId: { type: "string" },
                  quantity: { type: "number" },
                },
              },
            },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
      },
    },
  },
  apis: [
    path.posix.join(process.cwd().replace(/\\/g, "/"), "src/routes", "*.js"),
    path.posix.join(
      process.cwd().replace(/\\/g, "/"),
      "src/routes",
      "**",
      "*.js",
    ),
  ],
};

let swaggerDocs = swaggerJsdoc(swaggerOptions);
console.log(Object.keys(swaggerDocs.paths));

if (!swaggerDocs || !swaggerDocs.paths) {
  swaggerDocs = { ...swaggerDocs, paths: {} };
}

console.log(
  "[swagger] generated paths keys (count):",
  Object.keys(swaggerDocs?.paths || {}).length,
);

app.get("/api-docs.json", (req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.send(swaggerDocs);
});
app.get("/api-docs/debug", (req, res) => {
  res.json({
    generatedPaths: Object.keys(swaggerDocs?.paths || {}),
    count: Object.keys(swaggerDocs?.paths || {}).length,
    sample: Object.keys(swaggerDocs?.paths || {}).slice(0, 30),
  });
});
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerDocs, {
    explorer: true,
    swaggerOptions: {
      persistAuthorization: true,
      docExpansion: "list",
      defaultModelsExpandDepth: -1,
    },
  }),
);

// Middlewares
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json());

// Main API Route
app.use("/api/v1", apiRoutes);

// 404 Route handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// Global Error Handler
app.use(errorHandler);

export default app;
