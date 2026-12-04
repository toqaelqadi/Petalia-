import path from "node:path";
import { fileURLToPath } from "node:url";
import swaggerJsdoc from "swagger-jsdoc";

const projectRoot = path
  .dirname(path.dirname(fileURLToPath(import.meta.url)))
  .replace(/\\/g, "/");

const options = {
  definition: {
    openapi: "3.0.3",
    info: {
      title: "Petalia API",
      version: "1.0.0",
      description: "API documentation for Petalia Flower Shop",
    },
    servers: [
      {
        url: "http://localhost:4000",
        description: "Local development server (default port)",
      },
    ],
    tags: [
      { name: "Authentication", description: "Admin authentication and recovery" },
      { name: "Products", description: "Product catalog management" },
      { name: "Inventory", description: "Product inventory and stock management" },
      { name: "Orders", description: "Order management" },
      { name: "Clients", description: "Store customer management" },
      { name: "Delivery Areas", description: "Delivery area management" },
      { name: "Dashboard", description: "Dashboard overview and service status" },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
        refreshCookie: {
          type: "apiKey",
          in: "cookie",
          name: "refreshToken",
        },
      },
      schemas: {
        ErrorResponse: {
          type: "object",
          required: ["success", "message"],
          properties: {
            success: { type: "boolean", enum: [false] },
            message: { type: "string" },
            data: { type: "array", items: {}, description: "Always empty on errors." },
          },
        },
        MessageResponse: {
          type: "object",
          required: ["success", "message"],
          properties: {
            success: { type: "boolean", enum: [true] },
            message: { type: "string" },
            data: { type: "array", items: {}, description: "Empty for message-only replies." },
          },
        },
        LoginRequest: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: { type: "string" },
            password: { type: "string", format: "password" },
          },
        },
        AdminProfile: {
          type: "object",
          required: ["id", "firstName", "lastName", "email", "role"],
          properties: {
            id: { type: "string" },
            firstName: { type: "string" },
            lastName: { type: "string" },
            email: { type: "string" },
            role: { type: "string", enum: ["super_admin", "admin"] },
          },
        },
        LoginResponse: {
          type: "object",
          required: ["success", "message", "data"],
          properties: {
            success: { type: "boolean", enum: [true] },
            message: { type: "string" },
            data: {
              type: "object",
              required: ["accessToken", "admin"],
              properties: {
                accessToken: { type: "string" },
                admin: { $ref: "#/components/schemas/AdminProfile" },
              },
            },
          },
        },
        CurrentAdminResponse: {
          type: "object",
          required: ["success", "message", "data"],
          properties: {
            success: { type: "boolean", enum: [true] },
            message: { type: "string" },
            data: { $ref: "#/components/schemas/AdminProfile" },
          },
        },
        AccessTokenResponse: {
          type: "object",
          required: ["success", "message", "data"],
          properties: {
            success: { type: "boolean", enum: [true] },
            message: { type: "string" },
            data: {
              type: "object",
              required: ["accessToken"],
              properties: { accessToken: { type: "string" } },
            },
          },
        },
        ForgotPasswordRequest: {
          type: "object",
          required: ["email"],
          properties: {
            email: { type: "string", format: "email", maxLength: 254 },
          },
        },
        ForgotPasswordResponse: {
          type: "object",
          required: ["success", "message"],
          properties: {
            success: { type: "boolean", enum: [true] },
            message: { type: "string" },
          },
        },
        VerifyOtpRequest: {
          type: "object",
          required: ["email", "otp"],
          properties: {
            email: { type: "string", format: "email", maxLength: 254 },
            otp: { type: "string", pattern: "^\\d{6}$" },
          },
        },
        VerifyOtpResponse: {
          type: "object",
          required: ["success", "message", "data"],
          properties: {
            success: { type: "boolean", enum: [true] },
            message: { type: "string" },
            data: {
              type: "object",
              required: ["resetToken"],
              properties: {
                resetToken: { type: "string", pattern: "^[a-fA-F0-9]{64}$" },
              },
            },
          },
        },
        ResetPasswordRequest: {
          type: "object",
          required: ["email", "resetToken", "newPassword"],
          properties: {
            email: { type: "string", format: "email", maxLength: 254 },
            resetToken: { type: "string", pattern: "^[a-fA-F0-9]{64}$" },
            newPassword: {
              type: "string",
              format: "password",
              minLength: 8,
              description: "At most 72 UTF-8 bytes are accepted.",
            },
          },
        },
        Product: {
          type: "object",
          properties: {
            _id: { type: "string" },
            name: { type: "string" },
            description: { type: "string" },
            category: { type: "string", enum: ["flower", "bouquet", "gift"] },
            art: { type: "string", enum: ["rose", "peony", "tulip", "sunflower", "lavender", "daisy", "chocolate", "giftbox", "candle", "bear", "card", "mug"] },
            tint: { type: "string", pattern: "^#(?:[0-9A-Fa-f]{3}|[0-9A-Fa-f]{4}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$" },
            price: { type: "number", minimum: 0 },
            stock: { type: "number", minimum: 0 },
            images: { type: "array", items: { type: "string" } },
            isActive: { type: "boolean" },
            isDeleted: { type: "boolean" },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        CreateProductRequest: {
          type: "object",
          required: ["name", "category", "price"],
          properties: {
            name: { type: "string" },
            description: { type: "string" },
            category: { type: "string", enum: ["flower", "bouquet", "gift"] },
            art: { type: "string", enum: ["rose", "peony", "tulip", "sunflower", "lavender", "daisy", "chocolate", "giftbox", "candle", "bear", "card", "mug"] },
            tint: { type: "string", pattern: "^#(?:[0-9A-Fa-f]{3}|[0-9A-Fa-f]{4}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$" },
            price: { type: "number", minimum: 0 },
            stock: { type: "number", minimum: 0 },
            images: { type: "array", items: { type: "string" } },
            isActive: { type: "boolean" },
          },
        },
        UpdateProductRequest: {
          type: "object",
          properties: {
            name: { type: "string" },
            description: { type: "string" },
            category: { type: "string", enum: ["flower", "bouquet", "gift"] },
            art: { type: "string", enum: ["rose", "peony", "tulip", "sunflower", "lavender", "daisy", "chocolate", "giftbox", "candle", "bear", "card", "mug"] },
            tint: { type: "string", pattern: "^#(?:[0-9A-Fa-f]{3}|[0-9A-Fa-f]{4}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$" },
            price: { type: "number", minimum: 0 },
            stock: { type: "number", minimum: 0 },
            images: { type: "array", items: { type: "string" } },
            isActive: { type: "boolean" },
          },
        },
        StockUpdateRequest: {
          type: "object",
          required: ["stock"],
          properties: {
            stock: { type: "integer", minimum: 0 },
          },
        },
        InventoryProduct: {
          type: "object",
          properties: {
            _id: { type: "string" },
            name: { type: "string" },
            category: { type: "string", enum: ["flower", "bouquet", "gift"] },
            stock: { type: "number", minimum: 0 },
            price: { type: "number", minimum: 0 },
            isActive: { type: "boolean" },
            stockStatus: {
              type: "string",
              enum: ["Out of Stock", "Low Stock", "In Stock"],
            },
          },
        },
        InventoryStockUpdate: {
          type: "object",
          properties: {
            id: { type: "string" },
            name: { type: "string" },
            stock: { type: "number" },
            stockStatus: {
              type: "string",
              enum: ["Out of Stock", "Low Stock", "In Stock"],
            },
          },
        },
        ProductListResponse: {
          type: "object",
          required: ["success", "message", "data"],
          properties: {
            success: { type: "boolean", enum: [true] },
            message: { type: "string" },
            data: { type: "array", items: { $ref: "#/components/schemas/Product" } },
          },
        },
        ProductResponse: {
          type: "object",
          required: ["success", "message", "data"],
          properties: {
            success: { type: "boolean", enum: [true] },
            message: { type: "string" },
            data: { $ref: "#/components/schemas/Product" },
          },
        },
        ProductMutationResponse: {
          type: "object",
          required: ["success", "message", "data"],
          properties: {
            success: { type: "boolean", enum: [true] },
            message: { type: "string" },
            data: { $ref: "#/components/schemas/Product" },
          },
        },
        InventoryListResponse: {
          type: "object",
          required: ["success", "message", "data"],
          properties: {
            success: { type: "boolean", enum: [true] },
            message: { type: "string" },
            data: {
              type: "array",
              items: { $ref: "#/components/schemas/InventoryProduct" },
            },
          },
        },
        InventoryUpdateResponse: {
          type: "object",
          required: ["success", "message", "data"],
          properties: {
            success: { type: "boolean", enum: [true] },
            message: { type: "string" },
            data: { $ref: "#/components/schemas/InventoryStockUpdate" },
          },
        },
        Client: {
          type: "object",
          properties: {
            _id: { type: "string" },
            name: { type: "string" },
            email: { type: "string" },
            phone: { type: "string" },
            isBlocked: { type: "boolean" },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        CreateClientRequest: {
          type: "object",
          required: ["name"],
          properties: {
            name: { type: "string" },
            email: { type: "string" },
            phone: { type: "string" },
          },
        },
        UpdateClientRequest: {
          type: "object",
          properties: {
            name: { type: "string" },
            email: { type: "string" },
            phone: { type: "string" },
          },
        },
        ClientListResponse: {
          type: "object",
          required: ["success", "message", "data"],
          properties: {
            success: { type: "boolean", enum: [true] },
            message: { type: "string" },
            data: { type: "array", items: { $ref: "#/components/schemas/Client" } },
          },
        },
        ClientMutationResponse: {
          type: "object",
          required: ["success", "message", "data"],
          properties: {
            success: { type: "boolean", enum: [true] },
            message: { type: "string" },
            data: { $ref: "#/components/schemas/Client" },
          },
        },
        DeliveryArea: {
          type: "object",
          properties: {
            _id: { type: "string" },
            name: { type: "string" },
            deliveryFee: { type: "number", minimum: 0 },
            estimatedDeliveryTime: { type: "string" },
            isActive: { type: "boolean" },
            isDeleted: { type: "boolean" },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        CreateDeliveryAreaRequest: {
          type: "object",
          required: ["name", "deliveryFee", "estimatedDeliveryTime"],
          properties: {
            name: { type: "string" },
            deliveryFee: { type: "number", minimum: 0 },
            estimatedDeliveryTime: { type: "string" },
            isActive: { type: "boolean" },
          },
        },
        UpdateDeliveryAreaRequest: {
          type: "object",
          properties: {
            name: { type: "string" },
            deliveryFee: { type: "number", minimum: 0 },
            estimatedDeliveryTime: { type: "string" },
            isActive: { type: "boolean" },
          },
        },
        DeliveryAreaListResponse: {
          type: "object",
          required: ["success", "message", "data"],
          properties: {
            success: { type: "boolean", enum: [true] },
            message: { type: "string" },
            data: {
              type: "array",
              items: { $ref: "#/components/schemas/DeliveryArea" },
            },
          },
        },
        DeliveryAreaMutationResponse: {
          type: "object",
          required: ["success", "message", "data"],
          properties: {
            success: { type: "boolean", enum: [true] },
            message: { type: "string" },
            data: { $ref: "#/components/schemas/DeliveryArea" },
          },
        },
        OrderItem: {
          type: "object",
          properties: {
            product: { type: "string" },
            name: { type: "string" },
            quantity: { type: "integer", minimum: 1 },
            unitPrice: { type: "number", minimum: 0 },
          },
        },
        CreateOrderRequest: {
          type: "object",
          required: ["client", "items", "deliveryArea", "shippingAddress"],
          properties: {
            client: { type: "string" },
            items: {
              type: "array",
              minItems: 1,
              items: {
                type: "object",
                required: ["product", "quantity"],
                properties: {
                  product: { type: "string" },
                  quantity: { type: "integer", minimum: 1 },
                },
              },
            },
            deliveryArea: { type: "string" },
            shippingAddress: { type: "string" },
          },
        },
        UpdateOrderStatusRequest: {
          type: "object",
          required: ["status"],
          properties: {
            status: {
              type: "string",
              enum: ["pending", "confirmed", "shipped", "delivered", "cancelled"],
            },
          },
        },
        Order: {
          type: "object",
          properties: {
            _id: { type: "string" },
            orderNumber: { type: "string" },
            client: {
              oneOf: [
                { type: "string" },
                { $ref: "#/components/schemas/Client" },
              ],
            },
            items: {
              type: "array",
              items: { $ref: "#/components/schemas/OrderItem" },
            },
            deliveryArea: {
              oneOf: [
                { type: "string" },
                { $ref: "#/components/schemas/DeliveryArea" },
              ],
            },
            deliveryFee: { type: "number", minimum: 0 },
            total: { type: "number", minimum: 0 },
            status: {
              type: "string",
              enum: ["pending", "confirmed", "shipped", "delivered", "cancelled"],
            },
            shippingAddress: { type: "string" },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        OrderListResponse: {
          type: "object",
          required: ["success", "message", "data"],
          properties: {
            success: { type: "boolean", enum: [true] },
            message: { type: "string" },
            data: { type: "array", items: { $ref: "#/components/schemas/Order" } },
          },
        },
        OrderMutationResponse: {
          type: "object",
          required: ["success", "message", "data"],
          properties: {
            success: { type: "boolean", enum: [true] },
            message: { type: "string" },
            data: { $ref: "#/components/schemas/Order" },
          },
        },
        DashboardOverview: {
          type: "object",
          required: [
            "totalOrders",
            "totalProducts",
            "totalClients",
            "totalRevenue",
            "pendingOrders",
            "deliveredOrders",
            "cancelledOrders",
            "lowStockProducts",
            "outOfStockProducts",
          ],
          properties: {
            totalOrders: { type: "integer" },
            totalProducts: { type: "integer" },
            totalClients: { type: "integer" },
            totalRevenue: { type: "number" },
            pendingOrders: { type: "integer" },
            deliveredOrders: { type: "integer" },
            cancelledOrders: { type: "integer" },
            lowStockProducts: { type: "integer" },
            outOfStockProducts: { type: "integer" },
          },
        },
        DashboardOverviewResponse: {
          type: "object",
          required: ["success", "message", "data"],
          properties: {
            success: { type: "boolean", enum: [true] },
            message: { type: "string" },
            data: { $ref: "#/components/schemas/DashboardOverview" },
          },
        },
      },
      responses: {
        BadRequest: {
          description: "Malformed request body or request validation failed",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ErrorResponse" },
            },
          },
        },
        PayloadTooLarge: {
          description: "The request body exceeds the accepted size limit",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ErrorResponse" },
            },
          },
        },
        Conflict: {
          description: "The request conflicts with an existing record",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ErrorResponse" },
            },
          },
        },
        Unauthorized: {
          description: "Authentication is missing or invalid",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ErrorResponse" },
            },
          },
        },
        Forbidden: {
          description: "The operation is not allowed",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ErrorResponse" },
            },
          },
        },
        NotFound: {
          description: "The requested resource was not found",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ErrorResponse" },
            },
          },
        },
        TooManyRequests: {
          description: "The OTP attempt limit was reached",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ErrorResponse" },
            },
          },
        },
        ServiceUnavailable: {
          description: "The password reset email service is not configured",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ErrorResponse" },
            },
          },
        },
        InternalServerError: {
          description: "The server could not complete the request",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ErrorResponse" },
            },
          },
        },
      },
    },
  },
  apis: [`${projectRoot}/modules/**/*.js`, `${projectRoot}/app.js`],
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
