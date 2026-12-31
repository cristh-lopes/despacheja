// DELIVERED = ENTREGUE
// DONE = PRONTO
// PENDING = AGUARDANDO RESPOSTA O DETRAN 
// INSPECTION = AGUARDANDO VISTORIA 
// REGISTERING = AGUARDANDO EMPLACAMENTO REGISTERED
// REJECTED = RETORNOU 
// STARTED = INICIADO
export type ServiceStatus =
  | "DONE"
  | "PENDING"
  | "INSPECTION"
  | "REJECTED"
  | "REGISTERING"
  | "DELIVERED"
  | "STARTED";

export interface Service {
  id: string | number;
  daeName?: string;
  fullName: string;
  document: string;
  plate: string;
  renavam: string;
  chassi: string;
  status: ServiceStatus;
}