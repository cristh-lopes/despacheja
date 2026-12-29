import { apiFetch } from "@/lib/api-client";
import { toCreateServicePayload } from "../mappers/services.mapper";

import type { Service } from "../types/service";
import type {
  AutoCompleteTransfer,
  ServiceTransfer,
} from "@/schemas/vehicle-transfer-schema";

export function getServices() {
  return apiFetch<Service[]>("/services", {
    method: "GET",
    cache: "no-store",
  });
}

export function createService(data: ServiceTransfer) {
  return apiFetch<Service>("/services", {
    method: "POST",
    body: JSON.stringify(toCreateServicePayload(data)),
  });
}

export async function extractDae(file: File) {
  const formData = new FormData();

  formData.append("file", file);

  return apiFetch<ServiceTransfer>("/services/dae/extract", {
    method: "POST",
    body: formData,
  });
}
