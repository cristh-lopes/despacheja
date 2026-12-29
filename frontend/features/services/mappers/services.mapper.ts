
import type { ServiceTransfer } from "@/schemas/vehicle-transfer-schema";

export function toCreateServicePayload(data: ServiceTransfer) {
  return {
    ...data,
    document: data.document.replace(/\D/g, ""),
  };
}
