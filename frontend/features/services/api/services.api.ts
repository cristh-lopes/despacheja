import { apiFetch } from "@/lib/api-client";
import { toCreateServicePayload } from "../mappers/services.mapper";

import type { Service } from "../types/service";
import type {
  ServiceTransfer,
} from "@/schemas/vehicle-transfer-schema";

export function getServices() {
  return apiFetch<Service[]>("/services", {
    method: "GET",
    cache: "no-store",
  });
}

export function createService(data: ServiceTransfer, daeFile?: File) {
  const payload = toCreateServicePayload(data);

  const formData = new FormData();

  Object.entries(payload).forEach(([key, value]) => {
    if (value === undefined || value === null) return;

    formData.append(key, String(value));
  });

  if (daeFile) {
    formData.append("dae", daeFile, daeFile.name);
  }

  return apiFetch<Service>("/services", {
    method: "POST",
    body: formData,
  });
}

export function updateService(
  id: string | number,
  data: ServiceTransfer,
) {
  const payload = {
    fullName: data.fullName,
    document: data.document.replace(/\D/g, ""),
    plate: data.plate.toUpperCase(),
    renavam: data.renavam,
    chassi: data.chassi,
    status: data.status,
  };

  return apiFetch<Service>(`/services/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}


export async function deleteService(id: string | number) {
  return apiFetch<ServiceTransfer>(`/services/${id}`, { method: "DELETE" });
}

export async function extractDae(file: File) {
  const formData = new FormData();

  formData.append("file", file);

  return apiFetch<ServiceTransfer>("/services/dae/extract", {
    method: "POST",
    body: formData,
  });
}