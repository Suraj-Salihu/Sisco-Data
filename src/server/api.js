import { randomUUID } from "node:crypto";
import {
  CABLE_PACKAGES,
  DATA_PLANS,
  ELECTRICITY_PROVIDERS,
  NETWORKS,
  SERVICES
} from "../catalog.js";

const transactions = [];
const maxBodyBytes = 10_000;

function sendJson(response, statusCode, data) {
  response.writeHead(statusCode, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store"
  });
  response.end(JSON.stringify(data));
}

async function readJson(request) {
  let body = "";
  for await (const chunk of request) {
    body += chunk;
    if (Buffer.byteLength(body) > maxBodyBytes) {
      throw Object.assign(new Error("Request body is too large."), { statusCode: 413 });
    }
  }
  try {
    return JSON.parse(body);
  } catch {
    throw Object.assign(new Error("Request body must be valid JSON."), { statusCode: 400 });
  }
}

function validatePurchase(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { error: "Provide purchase details." };
  }

  const { service } = input;
  if (!Object.hasOwn(SERVICES, service)) return { error: "Choose a valid service." };

  let description;
  let amount;
  let detail;

  if (service === "data" || service === "airtime") {
    const network = String(input.network || "");
    const phone = String(input.phone || "").replace(/\s/g, "");
    if (!NETWORKS.includes(network)) return { error: "Choose a valid network." };
    if (!/^\d{10,13}$/.test(phone)) return { error: "Enter a valid phone number." };
    detail = { network, phone };

    if (service === "data") {
      const plan = DATA_PLANS.find(({ id }) => id === input.planId);
      if (!plan) return { error: "Choose a valid data plan." };
      amount = plan.price;
      description = `${plan.label} data · ${network}`;
      detail.planId = plan.id;
    } else {
      amount = Number(input.amount);
      if (!Number.isSafeInteger(amount) || amount < 50 || amount > 50_000 || amount % 50 !== 0) {
        return { error: "Airtime must be between ₦50 and ₦50,000 in ₦50 increments." };
      }
      description = `Airtime · ${network}`;
    }
  }

  if (service === "electricity") {
    const provider = String(input.provider || "");
    const meterNumber = String(input.meterNumber || "");
    amount = Number(input.amount);
    if (!ELECTRICITY_PROVIDERS.includes(provider)) return { error: "Choose a valid electricity provider." };
    if (!/^\d{6,15}$/.test(meterNumber)) return { error: "Enter a valid meter number." };
    if (!Number.isSafeInteger(amount) || amount < 1000 || amount > 500_000) {
      return { error: "Electricity payments must be between ₦1,000 and ₦500,000." };
    }
    detail = { provider, meterNumber };
    description = `Electricity bill · ${provider}`;
  }

  if (service === "cable") {
    const cableProvider = String(input.cableProvider || "");
    const smartcard = String(input.smartcard || "");
    const plan = CABLE_PACKAGES.find(({ id, provider }) => id === input.packageId && provider === cableProvider);
    if (!plan) return { error: "Choose a valid package for your cable provider." };
    if (!/^\d{8,12}$/.test(smartcard)) return { error: "Enter a valid smartcard or IUC number." };
    amount = plan.price;
    description = `${plan.label} subscription`;
    detail = { cableProvider, smartcard, packageId: plan.id };
  }

  const transaction = {
    id: randomUUID(),
    service,
    description,
    amount,
    status: "demo",
    createdAt: new Date().toISOString(),
    ...detail
  };
  transactions.unshift(transaction);
  return { transaction };
}

export function createApiHandler() {
  return async (request, response) => {
    const url = new URL(request.url, "http://localhost");
    if (url.pathname === "/api/health" && request.method === "GET") {
      return sendJson(response, 200, { status: "ok" });
    }
    if (url.pathname === "/api/transactions" && request.method === "GET") {
      return sendJson(response, 200, { transactions });
    }
    if (url.pathname !== "/api/purchases") {
      return sendJson(response, 404, { error: "API route not found." });
    }
    if (request.method !== "POST") {
      response.setHeader("allow", "POST");
      return sendJson(response, 405, { error: "Method not allowed." });
    }

    try {
      const result = validatePurchase(await readJson(request));
      if (result.error) return sendJson(response, 400, result);
      return sendJson(response, 201, {
        transaction: result.transaction,
        message: "Demo request created. No payment was made."
      });
    } catch (error) {
      return sendJson(response, error.statusCode || 500, {
        error: error.statusCode ? error.message : "The request could not be processed."
      });
    }
  };
}
