import { DeliveryAreas } from "../deliveryAreas.model.js";
import { sendResponse, pickFields } from "../../../../utils/helper.js";
import { validateData } from "../../../../utils/validateData.js";

const areaFields = ["name", "deliveryFee", "estimatedDeliveryTime", "isActive"];

export async function getDeliveryAreas(req, res) {
  const areas = await DeliveryAreas.find({
    isDeleted: { $ne: true },
    isActive: true,
  }).sort({ name: 1 });
  sendResponse(res, 200, true, "", areas);
}

export async function getAdminDeliveryAreas(req, res) {
  const areas = await DeliveryAreas.find({ isDeleted: { $ne: true } }).sort({ name: 1 });
  sendResponse(res, 200, true, "", areas);
}

export async function createDeliveryArea(req, res) {
  const { valid, missing } = validateData(["name", "deliveryFee", "estimatedDeliveryTime"], req.body);
  if (!valid) {
    return sendResponse(res, 400, false, `missing or empty fields ${missing.join(" - ")}`);
  }

  const area = await DeliveryAreas.create(pickFields(req.body, areaFields));
  sendResponse(res, 201, true, "Delivery area created successfully", area);
}

export async function updateDeliveryArea(req, res) {
  const area = await DeliveryAreas.findOneAndUpdate(
    { _id: req.params.id, isDeleted: { $ne: true } },
    { $set: pickFields(req.body, areaFields) },
    { new: true, runValidators: true }
  );
  if (!area) {
    return sendResponse(res, 404, false, "Delivery area not found");
  }
  sendResponse(res, 200, true, "Delivery area updated successfully", area);
}

export async function deleteDeliveryArea(req, res) {
  const area = await DeliveryAreas.findOneAndUpdate(
    { _id: req.params.id, isDeleted: { $ne: true } },
    { $set: { isDeleted: true, isActive: false } },
    { new: true, runValidators: true }
  );
  if (!area) {
    return sendResponse(res, 404, false, "Delivery area not found");
  }
  sendResponse(res, 200, true, "Delivery area deleted successfully");
}
