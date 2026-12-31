import { z } from "zod";

export const serviceStatusSchema = z.enum([
  "DONE",
  "PENDING",
  "INSPECTION",
  "REJECTED",
  "REGISTERING",
  "DELIVERED",
  "STARTED",
]);

export const autoCompleteTransferSchema = z.object({
  files: z
    .array(z.instanceof(File))
    .min(1, "Selecione ao menos 1 arquivo")
    .optional(),
});

export const serviceSchema = z.object({
  fullName: z.string().min(1, "Nome obrigatório"),

  document: z.string().refine((value) => {
    const digits = value.replace(/\D/g, "");
    return digits.length === 11 || digits.length === 14;
  }, "CPF/CNPJ inválido"),

  plate: z.string().min(1, "Placa obrigatória"),
  renavam: z.string().min(1, "RENAVAM obrigatório"),
  chassi: z.string().min(1, "Chassi obrigatório"),
  status: serviceStatusSchema.default("STARTED"),
});

// Tipos inferidos automaticamente pelo Zod
export type ServiceStatus = z.infer<typeof serviceStatusSchema>;
export type ServiceTransfer = z.infer<typeof serviceSchema>;
export type AutoCompleteTransfer = z.infer<typeof autoCompleteTransferSchema>;