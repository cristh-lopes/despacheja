"use client";

import { useState, type FormEvent } from "react";
import type { Service } from "@/features/services/types/service";

import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { DrawerFooter } from "../ui/drawer";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";

interface FormEditProps {
  service: Service;
  mode: "view" | "edit";
  onSave: (data: Partial<Service>) => Promise<void>;
  onCancel: () => void;
  onDelete: () => void;
}

const statusOptions = [
  { id: "DONE", label: "Pronto" },
  { id: "PENDING", label: "Aguardando resposta do DETRAN" },
  { id: "INSPECTION", label: "Aguardando vistoria" },
  { id: "REGISTERING", label: "Aguardando emplacamento" },
  { id: "REJECTED", label: "Retornou" },
  { id: "STARTED", label: "Iniciado" },
  { id: "DELIVERED", label: "Entregue" },
] as const;

export function FormEdit({
  service,
  mode,
  onSave,
  onCancel,
  onDelete,
}: FormEditProps) {
  const [formData, setFormData] = useState({
    fullName: service.fullName ?? "",
    document: service.document ?? "",
    plate: service.plate ?? "",
    renavam: service.renavam ?? "",
    chassi: service.chassi ?? "",
    status: service.status ?? "STARTED",
  });

  const [isSaving, setIsSaving] = useState(false);

  const isView = mode === "view";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setIsSaving(true);

      await onSave({
        ...formData,
        plate: formData.plate.toUpperCase(),
      });
    } catch (error) {
      console.error("Erro ao salvar serviço:", error);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-3">
        <Label htmlFor="fullName">Nome completo</Label>
        <Input
          id="fullName"
          value={formData.fullName}
          onChange={(e) =>
            setFormData({ ...formData, fullName: e.target.value })
          }
          readOnly={isView}
        />
      </div>

      <div className="flex flex-col gap-3">
        <Label htmlFor="document">CPF/CNPJ</Label>
        <Input
          id="document"
          value={formData.document}
          onChange={(e) =>
            setFormData({ ...formData, document: e.target.value })
          }
          readOnly={isView}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-3">
          <Label htmlFor="plate">Placa</Label>
          <Input
            id="plate"
            value={formData.plate}
            onChange={(e) =>
              setFormData({ ...formData, plate: e.target.value })
            }
            readOnly={isView}
          />
        </div>
        <div className="flex flex-col gap-3">
          <Label htmlFor="renavam">RENAVAM</Label>
          <Input
            id="renavam"
            value={formData.renavam}
            onChange={(e) =>
              setFormData({ ...formData, renavam: e.target.value })
            }
            readOnly={isView}
          />
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <Label htmlFor="chassi">Chassi</Label>
        <Input
          id="chassi"
          value={formData.chassi}
          onChange={(e) =>
            setFormData({ ...formData, chassi: e.target.value })
          }
          readOnly={isView}
        />
      </div>

      <div className="flex flex-col gap-3">
        <Label htmlFor="status">Status</Label>

        <Select
          value={formData.status}
          onValueChange={(value) =>
            setFormData((previous) => ({
              ...previous,
              status: value as Service["status"],
            }))
          }
          disabled={isView}
        >
          <SelectTrigger id="status" className="w-full">
            <SelectValue placeholder="Selecione um status" />
          </SelectTrigger>
          <SelectContent>
            {statusOptions.map((option) => (
              <SelectItem key={option.id} value={option.id}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <DrawerFooter className="flex flex-col gap-2 p-0">
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={onCancel}
          disabled={isSaving}
        >
          Cancelar
        </Button>

        {!isView && (
          <>
            <Button
              type="button"
              variant="destructive"
              className="w-full"
              onClick={onDelete}
              disabled={isSaving}
            >
              Excluir serviço
            </Button>

            <Button
              type="submit"
              className="w-full"
              disabled={isSaving}
            >
              {isSaving ? "Salvando..." : "Salvar alterações"}
            </Button>
          </>
        )}
      </DrawerFooter>
    </form>
  );
}