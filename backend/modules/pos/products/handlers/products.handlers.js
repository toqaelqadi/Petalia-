import { Products } from "../products.model.js";
import { sendResponse, pickFields } from "../../../../utils/helper.js";
import { validateData } from "../../../../utils/validateData.js";

const productFields = ["name", "description", "category", "art", "tint", "price", "stock", "images", "isActive"];

export async function getProducts(req, res) {
  const products = await Products.find({ isDeleted: { $ne: true }, isActive: true })
    .sort({ createdAt: -1 });
  sendResponse(res, 200, true, "", products);
}

export async function getAdminProducts(req, res) {
  const products = await Products.find({ isDeleted: { $ne: true } })
    .sort({ createdAt: -1 });
  sendResponse(res, 200, true, "", products);
}

export async function getProductById(req, res) {
  const product = await Products.findOne({
    _id: req.params.id,
    isDeleted: { $ne: true },
    isActive: true,
  });
  if (!product) {
    return sendResponse(res, 404, false, "Product not found");
  }
  sendResponse(res, 200, true, "", product);
}

export async function createProduct(req, res) {
  const { valid, missing } = validateData(["name", "category", "price"], req.body);
  if (!valid) {
    return sendResponse(res, 400, false, `missing or empty fields ${missing.join(" - ")}`);
  }

  const product = await Products.create(pickFields(req.body, productFields));
  sendResponse(res, 201, true, "Product created successfully", product);
}

export async function updateProduct(req, res) {
  const product = await Products.findOneAndUpdate(
    { _id: req.params.id, isDeleted: { $ne: true } },
    { $set: pickFields(req.body, productFields) },
    { new: true, runValidators: true }
  );
  if (!product) {
    return sendResponse(res, 404, false, "Product not found");
  }
  sendResponse(res, 200, true, "Product updated successfully", product);
}

export async function deleteProduct(req, res) {
  const product = await Products.findOneAndUpdate(
    { _id: req.params.id, isDeleted: { $ne: true } },
    { $set: { isDeleted: true, isActive: false } },
    { new: true, runValidators: true }
  );
  if (!product) {
    return sendResponse(res, 404, false, "Product not found");
  }
  sendResponse(res, 200, true, "Product deleted successfully");
}
