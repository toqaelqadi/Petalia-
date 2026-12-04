import mongoose from "mongoose";
import { Orders } from "../orders.model.js";
import { Products } from "../../products/products.model.js";
import { DeliveryAreas } from "../../deliveryAreas/deliveryAreas.model.js";
import { Clients } from "../../clients/clients.model.js";
import { sendResponse } from "../../../../utils/helper.js";
import { validateData } from "../../../../utils/validateData.js";

const orderStatuses = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

// Used when something fails after stock was already taken, so stock is never lost.
async function restoreStockChanges(changes) {
  const results = await Promise.allSettled(
    changes.map(({ productId, quantity }) =>
      Products.findByIdAndUpdate(productId, { $inc: { stock: quantity } })
    )
  );
  return results.some((result) => result.status === "rejected");
}

export async function createOrder(req, res) {
  const { valid, missing } = validateData(
    ["client", "items", "deliveryArea", "shippingAddress"],
    req.body
  );
  if (!valid) {
    return sendResponse(res, 400, false, `missing or empty fields ${missing.join(" - ")}`);
  }

  const { client, items, deliveryArea, shippingAddress } = req.body;

  if (
    typeof client !== "string" ||
    !mongoose.isValidObjectId(client) ||
    typeof deliveryArea !== "string" ||
    !mongoose.isValidObjectId(deliveryArea) ||
    typeof shippingAddress !== "string" ||
    !Array.isArray(items)
  ) {
    return sendResponse(
      res,
      400,
      false,
      "Valid client and delivery area IDs, items, and shipping address are required"
    );
  }

  if (
    items.some(
      (item) =>
        !item ||
        typeof item !== "object" ||
        Array.isArray(item) ||
        typeof item.product !== "string" ||
        !mongoose.isValidObjectId(item.product) ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1
    )
  ) {
    return sendResponse(
      res,
      400,
      false,
      "Each item must have a valid product ID and positive integer quantity"
    );
  }

  const clientRecord = await Clients.findById(client);
  if (!clientRecord) {
    return sendResponse(res, 404, false, "Client not found");
  }
  if (clientRecord.isBlocked) {
    return sendResponse(res, 403, false, "Blocked clients cannot place orders");
  }

  const area = await DeliveryAreas.findOne({
    _id: deliveryArea,
    isActive: true,
    isDeleted: { $ne: true },
  });
  if (!area) {
    return sendResponse(res, 400, false, "Delivery area is unavailable");
  }

  const updatedProducts = [];

  try {
    const orderItems = [];
    let subtotal = 0;

    for (const item of items) {
      const product = await Products.findOneAndUpdate(
        {
          _id: item.product,
          isActive: true,
          isDeleted: { $ne: true },
          stock: { $gte: item.quantity },
        },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );

      if (!product) {
        const error = new Error(`Product unavailable or insufficient stock: ${item.product}`);
        error.statusCode = 400;
        throw error;
      }

      updatedProducts.push({ productId: product._id, quantity: item.quantity });
      orderItems.push({
        product: product._id,
        name: product.name,
        quantity: item.quantity,
        unitPrice: product.price,
      });
      subtotal += product.price * item.quantity;
    }

    const order = await Orders.create({
      orderNumber: `PET-${Date.now()}`,
      client: clientRecord._id,
      items: orderItems,
      deliveryArea: area._id,
      deliveryFee: area.deliveryFee,
      total: subtotal + area.deliveryFee,
      shippingAddress,
    });

    sendResponse(res, 201, true, "Order created successfully", order);
  } catch (error) {
    const rollbackFailed = await restoreStockChanges(updatedProducts);
    if (rollbackFailed) {
      throw new Error("Order creation failed and stock restoration was incomplete", {
        cause: error,
      });
    }
    throw error;
  }
}

export async function getOrders(req, res) {
  const orders = await Orders.find()
    .populate("client")
    .populate("deliveryArea")
    .sort({ createdAt: -1 });
  sendResponse(res, 200, true, "", orders);
}

export async function updateOrderStatus(req, res) {
  const { valid, missing } = validateData(["status"], req.body);
  if (!valid) {
    return sendResponse(res, 400, false, `missing or empty fields ${missing.join(" - ")}`);
  }

  const { status } = req.body;
  if (!orderStatuses.includes(status)) {
    return sendResponse(res, 400, false, "Invalid order status");
  }

  const order = await Orders.findById(req.params.id);
  if (!order) {
    return sendResponse(res, 404, false, "Order not found");
  }
  if (order.status === "cancelled") {
    return sendResponse(res, 400, false, "This order is already cancelled");
  }
  if (order.status === "delivered" && status === "cancelled") {
    return sendResponse(res, 400, false, "A delivered order cannot be cancelled");
  }

  const restoredProducts = [];

  try {
    // Put the stock back when an order is cancelled.
    if (status === "cancelled") {
      for (const item of order.items) {
        const product = await Products.findByIdAndUpdate(item.product, {
          $inc: { stock: item.quantity },
        });
        if (product) {
          restoredProducts.push({ productId: item.product, quantity: item.quantity });
        }
      }
    }

    order.status = status;
    await order.save();

    sendResponse(res, 200, true, "Order status updated successfully", order);
  } catch (error) {
    if (restoredProducts.length > 0) {
      const rollbackResults = await Promise.allSettled(
        restoredProducts.map(({ productId, quantity }) =>
          Products.findOneAndUpdate(
            { _id: productId, stock: { $gte: quantity } },
            { $inc: { stock: -quantity } },
            { new: true }
          )
        )
      );

      const rollbackFailed = rollbackResults.some(
        (result) => result.status === "rejected" || result.value === null
      );
      if (rollbackFailed) {
        throw new Error("Order status update failed and stock restoration was incomplete", {
          cause: error,
        });
      }
    }
    throw error;
  }
}
