import { Clients } from "../clients.model.js";
import { sendResponse, pickFields } from "../../../../utils/helper.js";
import { validateData } from "../../../../utils/validateData.js";

const clientProfileFields = ["name", "email", "phone"];

function isValidClientId(id) {
  return /^[a-f\d]{24}$/i.test(id);
}

export async function getClients(req, res) {
  const clients = await Clients.find().sort({ createdAt: -1 });
  sendResponse(res, 200, true, "", clients);
}

export async function getClientById(req, res) {
  if (!isValidClientId(req.params.id)) {
    return sendResponse(res, 400, false, "Invalid client ID");
  }

  const client = await Clients.findById(req.params.id);
  if (!client) {
    return sendResponse(res, 404, false, "Client not found");
  }
  sendResponse(res, 200, true, "", client);
}

export async function createClient(req, res) {
  const { valid, missing } = validateData(["name"], req.body);
  if (!valid) {
    return sendResponse(res, 400, false, `missing or empty fields ${missing.join(" - ")}`);
  }

  const client = await Clients.create(pickFields(req.body, clientProfileFields));
  sendResponse(res, 201, true, "Client created successfully", client);
}

export async function updateClient(req, res) {
  if (!isValidClientId(req.params.id)) {
    return sendResponse(res, 400, false, "Invalid client ID");
  }

  const updates = pickFields(req.body, clientProfileFields);
  if (Object.keys(updates).length === 0) {
    return sendResponse(res, 400, false, "At least one client profile field is required");
  }

  const client = await Clients.findByIdAndUpdate(
    req.params.id,
    { $set: updates },
    { new: true, runValidators: true }
  );
  if (!client) {
    return sendResponse(res, 404, false, "Client not found");
  }
  sendResponse(res, 200, true, "Client updated successfully", client);
}

export async function deleteClient(req, res) {
  if (!isValidClientId(req.params.id)) {
    return sendResponse(res, 400, false, "Invalid client ID");
  }

  const client = await Clients.findByIdAndDelete(req.params.id);
  if (!client) {
    return sendResponse(res, 404, false, "Client not found");
  }
  sendResponse(res, 200, true, "Client deleted successfully");
}

async function setClientBlocked(req, res, isBlocked) {
  if (!isValidClientId(req.params.id)) {
    return sendResponse(res, 400, false, "Invalid client ID");
  }

  const client = await Clients.findByIdAndUpdate(
    req.params.id,
    { $set: { isBlocked } },
    { new: true, runValidators: true }
  );
  if (!client) {
    return sendResponse(res, 404, false, "Client not found");
  }
  sendResponse(res, 200, true, `Client ${isBlocked ? "blocked" : "unblocked"} successfully`, client);
}

export async function blockClient(req, res) {
  await setClientBlocked(req, res, true);
}

export async function unblockClient(req, res) {
  await setClientBlocked(req, res, false);
}
