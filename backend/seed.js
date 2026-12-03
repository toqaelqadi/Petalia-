import "dotenv/config";
import { createHash } from "node:crypto";
import mongoose from "mongoose";

import { connectDB } from "./configs/db.js";
import { Clients } from "./modules/pos/clients/clients.model.js";
import { DeliveryAreas } from "./modules/pos/deliveryAreas/deliveryAreas.model.js";
import { Orders } from "./modules/pos/orders/orders.model.js";
import { Products } from "./modules/pos/products/products.model.js";

const counts = {
  clients: { created: 0, reused: 0 },
  products: { created: 0, reused: 0 },
  deliveryareas: { created: 0, reused: 0 },
  orders: { created: 0, reused: 0 },
};

const clientSeeds = [
  { name: "Layla Hassan", email: "layla.hassan.seed@example.com", phone: "+20 100 555 0101" },
  { name: "Omar Nabil", email: "omar.nabil.seed@example.com", phone: "+20 100 555 0102" },
  { name: "Mariam Fawzy", email: "mariam.fawzy.seed@example.com", phone: "+20 100 555 0103" },
  { name: "Youssef Adel", email: "youssef.adel.seed@example.com", phone: "+20 100 555 0104" },
  { name: "Nour El Din", email: "nour.eldin.seed@example.com", phone: "+20 100 555 0105" },
  { name: "Salma Mostafa", email: "salma.mostafa.seed@example.com", phone: "+20 100 555 0106" },
  { name: "Karim Samir", email: "karim.samir.seed@example.com", phone: "+20 100 555 0107" },
  { name: "Farah Tarek", email: "farah.tarek.seed@example.com", phone: "+20 100 555 0108" },
];

const productSeeds = [
  {
    name: "Classic Red Rose Bouquet",
    category: "flower",
    art: "rose",
    tint: "#FFD6E4",
    description: "A hand-tied bouquet of premium red roses with fresh seasonal greenery.",
    price: 780,
    stock: 14,
  },
  {
    name: "Blush Peony Arrangement",
    category: "flower",
    art: "peony",
    tint: "#F8C8D8",
    description: "Soft blush peonies arranged with delicate greenery in a glass vase.",
    price: 1250,
    stock: 9,
  },
  {
    name: "Sunrise Tulip Bouquet",
    category: "flower",
    art: "tulip",
    tint: "#FFE0C2",
    description: "A cheerful mix of fresh tulips in warm sunrise shades.",
    price: 690,
    stock: 18,
  },
  {
    name: "Golden Sunflower Bunch",
    category: "flower",
    art: "sunflower",
    tint: "#FFF0B8",
    description: "Bright sunflowers gathered with eucalyptus and kraft wrapping.",
    price: 540,
    stock: 22,
  },
  {
    name: "Lavender Field Bundle",
    category: "flower",
    art: "lavender",
    tint: "#DED6FF",
    description: "Fragrant lavender stems tied by hand for a simple, lasting gift.",
    price: 620,
    stock: 16,
  },
  {
    name: "Daisy Garden Bouquet",
    category: "flower",
    art: "daisy",
    tint: "#FFF7D6",
    description: "A relaxed arrangement of white daisies with a sunny yellow center.",
    price: 590,
    stock: 20,
  },
  {
    name: "Artisan Chocolate Selection",
    category: "gift",
    art: "chocolate",
    tint: "#E7C3A8",
    description: "A gift box of assorted artisan chocolates, wrapped for gifting.",
    price: 480,
    stock: 25,
  },
  {
    name: "Petalia Keepsake Gift Box",
    category: "gift",
    art: "giftbox",
    tint: "#FFF0B8",
    description: "A ready-to-gift keepsake box with a satin ribbon and curated treats.",
    price: 850,
    stock: 12,
  },
  {
    name: "Rose Garden Scented Candle",
    category: "gift",
    art: "candle",
    tint: "#F4D6DC",
    description: "A floral-scented candle in a reusable glass vessel.",
    price: 390,
    stock: 20,
  },
  {
    name: "Plush Brown Bear",
    category: "gift",
    art: "bear",
    tint: "#E6C6A7",
    description: "A soft plush bear that pairs perfectly with a bouquet.",
    price: 720,
    stock: 10,
  },
  {
    name: "Handwritten Greeting Card",
    category: "gift",
    art: "card",
    tint: "#FFF1D6",
    description: "A folded greeting card with space for a personal handwritten note.",
    price: 150,
    stock: 40,
  },
  {
    name: "Ceramic Heart Mug",
    category: "gift",
    art: "mug",
    tint: "#E8EEF4",
    description: "A ceramic mug with a small heart detail, suitable for everyday use.",
    price: 430,
    stock: 18,
  },
];

const deliveryAreaSeeds = [
  { name: "Heliopolis", deliveryFee: 55, estimatedDeliveryTime: "45-60 minutes" },
  { name: "Maadi", deliveryFee: 70, estimatedDeliveryTime: "60-90 minutes" },
  { name: "Zamalek", deliveryFee: 65, estimatedDeliveryTime: "45-75 minutes" },
  { name: "Nasr City", deliveryFee: 50, estimatedDeliveryTime: "45-75 minutes" },
  { name: "New Cairo", deliveryFee: 90, estimatedDeliveryTime: "75-120 minutes" },
];

const orderSeeds = [
  {
    orderNumber: "PT-SEED-2026-001",
    clientIndex: 0,
    deliveryAreaIndex: 0,
    shippingAddress: "12 El Thawra Street, Heliopolis, Cairo",
    status: "delivered",
    items: [{ productIndex: 0, quantity: 1 }, { productIndex: 6, quantity: 1 }],
  },
  {
    orderNumber: "PT-SEED-2026-002",
    clientIndex: 1,
    deliveryAreaIndex: 1,
    shippingAddress: "8 Road 9, Maadi, Cairo",
    status: "delivered",
    items: [{ productIndex: 1, quantity: 1 }],
  },
  {
    orderNumber: "PT-SEED-2026-003",
    clientIndex: 2,
    deliveryAreaIndex: 2,
    shippingAddress: "21 Brazil Street, Zamalek, Cairo",
    status: "delivered",
    items: [{ productIndex: 2, quantity: 2 }, { productIndex: 10, quantity: 1 }],
  },
  {
    orderNumber: "PT-SEED-2026-004",
    clientIndex: 3,
    deliveryAreaIndex: 3,
    shippingAddress: "15 Abbas El Akkad Street, Nasr City, Cairo",
    status: "confirmed",
    items: [{ productIndex: 3, quantity: 1 }, { productIndex: 8, quantity: 1 }],
  },
  {
    orderNumber: "PT-SEED-2026-005",
    clientIndex: 4,
    deliveryAreaIndex: 4,
    shippingAddress: "6 North 90 Street, New Cairo",
    status: "pending",
    items: [{ productIndex: 5, quantity: 1 }, { productIndex: 11, quantity: 1 }],
  },
  {
    orderNumber: "PT-SEED-2026-006",
    clientIndex: 5,
    deliveryAreaIndex: 0,
    shippingAddress: "31 El Hegaz Street, Heliopolis, Cairo",
    status: "shipped",
    items: [{ productIndex: 0, quantity: 2 }],
  },
  {
    orderNumber: "PT-SEED-2026-007",
    clientIndex: 6,
    deliveryAreaIndex: 2,
    shippingAddress: "4 Mohamed Mazhar Street, Zamalek, Cairo",
    status: "delivered",
    items: [{ productIndex: 7, quantity: 1 }, { productIndex: 9, quantity: 1 }],
  },
  {
    orderNumber: "PT-SEED-2026-008",
    clientIndex: 7,
    deliveryAreaIndex: 1,
    shippingAddress: "19 Street 233, Degla, Maadi, Cairo",
    status: "pending",
    items: [{ productIndex: 4, quantity: 1 }, { productIndex: 10, quantity: 2 }],
  },
  {
    orderNumber: "PT-SEED-2026-009",
    clientIndex: 0,
    deliveryAreaIndex: 3,
    shippingAddress: "3 Makram Ebeid Street, Nasr City, Cairo",
    status: "cancelled",
    items: [{ productIndex: 6, quantity: 2 }, { productIndex: 10, quantity: 1 }],
  },
  {
    orderNumber: "PT-SEED-2026-010",
    clientIndex: 3,
    deliveryAreaIndex: 4,
    shippingAddress: "28 South 90 Street, New Cairo",
    status: "confirmed",
    items: [{ productIndex: 1, quantity: 1 }, { productIndex: 9, quantity: 1 }],
  },
];

function stableObjectId(collection, identity) {
  const hex = createHash("sha256")
    .update(`petalia-seed:${collection}:${identity}`)
    .digest("hex")
    .slice(0, 24);
  return new mongoose.Types.ObjectId(hex);
}

async function createOrReuse(Model, collection, identity, identityFilter, values) {
  const existing = await Model.findOne(identityFilter);
  if (existing) {
    counts[collection].reused += 1;
    return existing;
  }

  const _id = stableObjectId(collection, identity);
  try {
    const created = await Model.create({ _id, ...values });
    counts[collection].created += 1;
    return created;
  } catch (error) {
    if (error.code !== 11000) {
      throw error;
    }

    const duplicate = (await Model.findOne(identityFilter)) ?? (await Model.findById(_id));
    if (!duplicate) {
      throw error;
    }
    counts[collection].reused += 1;
    return duplicate;
  }
}

async function seedRecords() {
  const clients = [];
  for (const client of clientSeeds) {
    clients.push(
      await createOrReuse(Clients, "clients", client.email, { email: client.email }, client)
    );
  }

  const products = [];
  for (const product of productSeeds) {
    products.push(
      await createOrReuse(Products, "products", product.name, { name: product.name }, {
        ...product,
        images: [],
        isActive: true,
      })
    );
  }

  const deliveryAreas = [];
  for (const area of deliveryAreaSeeds) {
    deliveryAreas.push(
      await createOrReuse(
        DeliveryAreas,
        "deliveryareas",
        area.name,
        { name: area.name },
        { ...area, isActive: true }
      )
    );
  }

  for (const order of orderSeeds) {
    const client = clients[order.clientIndex];
    const deliveryArea = deliveryAreas[order.deliveryAreaIndex];
    const items = order.items.map(({ productIndex, quantity }) => {
      const product = products[productIndex];
      return {
        product: product._id,
        name: product.name,
        quantity,
        unitPrice: product.price,
      };
    });
    const deliveryFee = deliveryArea.deliveryFee;
    const itemsTotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);

    await createOrReuse(
      Orders,
      "orders",
      order.orderNumber,
      { orderNumber: order.orderNumber },
      {
        orderNumber: order.orderNumber,
        client: client._id,
        deliveryArea: deliveryArea._id,
        items,
        deliveryFee,
        total: Number((itemsTotal + deliveryFee).toFixed(2)),
        status: order.status,
        shippingAddress: order.shippingAddress,
      }
    );
  }
}

async function main() {
  try {
    const db = await connectDB();
    if (db.databaseName !== "petalia") {
      throw new Error("Seed script only runs against the petalia database");
    }

    await seedRecords();
  } finally {
    console.log("Seed summary:");
    for (const [collection, result] of Object.entries(counts)) {
      console.log(`  ${collection}: ${result.created} created, ${result.reused} reused`);
    }
    await mongoose.disconnect();
  }
}

main().catch((error) => {
  const name = error && error.name ? error.name : "Error";
  const message = error && error.message ? error.message : String(error);
  console.error(`Seed failed (${name}): ${message}`);

  if (error && error.errors && typeof error.errors === "object") {
    for (const [field, fieldError] of Object.entries(error.errors)) {
      console.error(`  ${field}: ${fieldError.message || String(fieldError)}`);
    }
  }

  process.exitCode = 1;
});
