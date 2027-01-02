
import { apiFetch } from "@/lib/api-client";
import { Parameter } from "../types/parameter";

export type ParameterType =
  | "INTEGER"
  | "DECIMAL"
  | "STRING"
  | "LINK"
  | "BOOLEAN";

export type ParameterStatus = "ACTIVE" | "INACTIVE";

export type CreateParameterPayload = {
  key: string;
  value: string;
  type: ParameterType;
  status: ParameterStatus;
};

export type UpdateParameterPayload = CreateParameterPayload;

export function getParameters() {
  return apiFetch<Parameter[]>("/parameters", {
    method: "GET",
    cache: "no-store",
  });
}

export function createParameter(data: CreateParameterPayload) {
  return apiFetch<Parameter>("/parameters", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateParameter(
  id: number,
  data: UpdateParameterPayload,
) {
  return apiFetch<Parameter>(`/parameters/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export function deleteParameter(id: number) {
  return apiFetch<Parameter>(`/parameters/${id}`, {
    method: "DELETE",
  });
}
