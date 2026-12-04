import mongoose from "mongoose";

const PRODUCT_ART = [
  "rose",
  "peony",
  "tulip",
  "sunflower",
  "lavender",
  "daisy",
  "chocolate",
  "giftbox",
  "candle",
  "bear",
  "card",
  "mug",
];

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    category: {
      type: String,
      enum: ["flower", "bouquet", "gift"],
      required: true,
    },

    art: {
      type: String,
      enum: PRODUCT_ART,
      default: function () {
        return this.category === "gift" ? "giftbox" : "rose";
      },
    },

    tint: {
      type: String,
      match: /^#(?:[0-9A-Fa-f]{3}|[0-9A-Fa-f]{4}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/,
      default: function () {
        return this.category === "gift" ? "#FFF0B8" : "#FFD6E4";
      },
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    stock: {
      type: Number,
      default: 0,
      min: 0,
    },

    images: {
      type: [String],
      default: [],
    },

    isActive: {
      type: Boolean,
      default: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export const Products = mongoose.model("Product", productSchema);
