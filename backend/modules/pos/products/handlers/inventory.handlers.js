import { Products } from "../products.model.js";
import { sendResponse } from "../../../../utils/helper.js";

const LOW_STOCK_LIMIT = 5;

function getStockStatus(stock) {
  if (stock === 0) return "Out of Stock";
  if (stock <= LOW_STOCK_LIMIT) return "Low Stock";
  return "In Stock";
}

export async function getInventory(req, res) {
  const products = await Products.find({ isDeleted: { $ne: true } })
    .select("name category stock price isActive")
    .sort({ name: 1 });

  const inventory = products.map((product) => ({
    ...product.toObject(),
    stockStatus: getStockStatus(product.stock),
  }));

  sendResponse(res, 200, true, "", inventory);
}

export async function updateProductStock(req, res) {
  const stock = req.body?.stock;
  if (!Number.isInteger(stock) || stock < 0) {
    return sendResponse(res, 400, false, "Stock must be a non-negative integer");
  }

  const product = await Products.findOneAndUpdate(
    { _id: req.params.id, isDeleted: { $ne: true } },
    { stock },
    { new: true, runValidators: true }
  );
  if (!product) {
    return sendResponse(res, 404, false, "Product not found");
  }

  sendResponse(res, 200, true, "Stock updated successfully", {
    id: product._id,
    name: product.name,
    stock: product.stock,
    stockStatus: getStockStatus(product.stock),
  });
}
