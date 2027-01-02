
export type ParameterType =
  | "INTEGER"
  | "DECIMAL"
  | "STRING"
  | "LINK"
  | "BOOLEAN";

export type ParameterStatus = "ACTIVE" | "INACTIVE";

export interface Parameter {
  id: number;
  key: string;
  value: string;
  type: ParameterType;
  status: ParameterStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateParameterDTO {
  key: string;
  value: string;
  type: ParameterType;
  status: ParameterStatus;
}
