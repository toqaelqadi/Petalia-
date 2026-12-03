import mongoose from "mongoose";

const deliveryAreaSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    deliveryFee: {
      type: Number,
      required: true,
      min: 0,
    },
    estimatedDeliveryTime: {
      type: String,
      required: true,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export const DeliveryAreas = mongoose.model("DeliveryArea", deliveryAreaSchema);
