import "dotenv/config";
import { createHash } from "node:crypto";
import mongoose from "mongoose";

import { connectDB } from "./configs/db.js";
import { DeliveryAreas } from "./modules/pos/deliveryAreas/deliveryAreas.model.js";
import { Products } from "./modules/pos/products/products.model.js";

const counts = {
  products: { created: 0, reused: 0 },
  deliveryareas: { created: 0, reused: 0 },
};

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
