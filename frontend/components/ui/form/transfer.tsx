"use client";

import { Form, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FileUploader } from "@/components/file-uploader";
import { maskDocument, maskPlate, maskRENAVAM } from "@/utils/masks";

import {
  AutoCompleteTransfer,
  autoCompleteTransferSchema,
  serviceSchema,
} from "@/schemas/vehicle-transfer-schema";
import { Loader2 } from "lucide-react";
import {
  createService,
  extractDae,
} from "@/features/services/api/services.api";

// const STATES = [{ label: "Minas Gerais", value: "MG" }];

// const CITIES = [
//   { label: "Ipatinga", value: "Ipatinga" },
//   { label: "Santana do Paraíso", value: "Santana do Paraíso" },
// ];

type ServiceTransfer = z.infer<typeof serviceSchema>;

export default function TransferForm() {
  const form = useForm<ServiceTransfer>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {} as ServiceTransfer,
  });

  const autoCompleteForm = useForm({
    resolver: zodResolver(autoCompleteTransferSchema),
  });

  // ----------------------------------------------------
  // AUTOCOMPLETE → PREENCHE O FORM PRINCIPAL
  // ----------------------------------------------------
  async function autoComplete({ data }: { data: AutoCompleteTransfer }) {
    const file = data.files?.[0];

    if (!file) {
      toast.error("Selecione um arquivo DAE.");
      return;
    }

    try {
      const extracted = await extractDae(file);

      const autoFilled: ServiceTransfer = {
        fullName: extracted.fullName,
        document: maskDocument(extracted.document),
        plate: maskPlate(extracted.plate),
        renavam: maskRENAVAM(extracted.renavam),
        chassi: extracted.chassi,
      };

      form.reset(autoFilled);

      autoCompleteForm.clearErrors("files");

      toast.success("Dados extraídos do DAE com sucesso!");
    } catch (error) {
      console.error("Erro ao extrair DAE:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Não foi possível preencher o formulário.",
      );
    }
  }

  async function onSubmit({ data }: { data: ServiceTransfer }) {
    try {
      const daeFile = autoCompleteForm.getValues("files")?.[0];

      const result = await createService(data, daeFile);

      toast.success("Serviço cadastrado com sucesso!");

      form.reset();
      autoCompleteForm.reset();
    } catch (error) {
      console.error("Erro ao cadastrar serviço:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Não foi possível cadastrar o serviço.",
      );
    }
  }

  const watchedFiles = useWatch({
    control: autoCompleteForm.control,
    name: "files",
  });

  return (
    <>
      <Form
        className="space-y-10 max-w-4xl mx-auto pt-10 w-full"
        onSubmit={autoComplete}
        {...autoCompleteForm}
      >
        <div className="border p-4 rounded-xl space-y-4">
          <div>
            <h2 className="text-xl font-medium mb-0">
              Completar automaticamente
            </h2>
            <span className="text-primary">
              Envie os arquivos para completar automaticamente.
            </span>
          </div>

          <FileUploader
            value={watchedFiles}
            onChange={(files) =>
              autoCompleteForm.setValue("files", files, {
                shouldValidate: true,
              })
            }
            accept=".pdf"
            maxFiles={1}
            maxSize={10 * 1024 * 1024}
          />

          <FieldError>
            {autoCompleteForm.formState.errors.files?.message as string}
          </FieldError>

          <Button type="submit" className="w-full">
            Auto completar formulário
          </Button>
        </div>
      </Form>
      <Form
        className="space-y-10 max-w-4xl mx-auto pb-10 w-full"
        onSubmit={onSubmit}
        {...form}
      >
        <div className="border p-6 rounded-xl">
          <h2 className="text-xl font-semibold mb-4">Dados do veículo</h2>

          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-4">
              <Field>
                <FieldLabel>Placa *</FieldLabel>
                <Input
                  placeholder="ABC1D23"
                  {...form.register("plate", {
                    onChange: (e) =>
                      (e.target.value = maskPlate(e.target.value)),
                  })}
                  required
                />
                <FieldError>{form.formState.errors.plate?.message}</FieldError>
              </Field>
            </div>

            <div className="col-span-4">
              <Field>
                <FieldLabel>Renavam *</FieldLabel>
                <Input
                  placeholder="Somente números"
                  {...form.register("renavam", {
                    onChange: (e) =>
                      (e.target.value = maskRENAVAM(e.target.value)),
                  })}
                />
                <FieldError>
                  {form.formState.errors.renavam?.message}
                </FieldError>
              </Field>
            </div>

            <div className="col-span-4">
              <Field>
                <FieldLabel>Chassi *</FieldLabel>
                <Input
                  placeholder="Número do chassi"
                  {...form.register("chassi")}
                />
                <FieldError>{form.formState.errors.chassi?.message}</FieldError>
              </Field>
            </div>
          </div>
        </div>

        <div className="space-y-4 border p-6 rounded-xl">
          <h2 className="text-xl font-semibold mb-4">Dados do comprador</h2>

          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-6">
              <Field>
                <FieldLabel>Nome completo *</FieldLabel>
                <Input {...form.register("fullName")} placeholder="Nome" />
                <FieldError>
                  {form.formState.errors.fullName?.message}
                </FieldError>
              </Field>
            </div>
            <div className="col-span-6">
              <Field>
                <FieldLabel>CPF/CNPJ *</FieldLabel>
                <Input
                  placeholder="000.000.000-00"
                  {...form.register("document", {
                    onChange: (e) =>
                      (e.target.value = maskDocument(e.target.value)),
                  })}
                />
                <FieldError>
                  {form.formState.errors.document?.message}
                </FieldError>
              </Field>
            </div>
          </div>
        </div>

        {/*
        <div className="space-y-4 border p-6 rounded-xl">
          <h2 className="text-xl font-semibold mb-4">Contato</h2>

          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-6">
              <Field>
                <FieldLabel>Nome</FieldLabel>
                <Input {...form.register("contact.name")} placeholder="Nome" />
                <FieldError>
                  {form.formState.errors.contact?.name?.message}
                </FieldError>
              </Field>
            </div>
            <div className="col-span-6">
              <Field>
                <FieldLabel>Telefone</FieldLabel>
                <Input
                  placeholder="Telefone"
                  {...form.register("contact.phone", {
                    onChange: (e) =>
                      (e.target.value = maskPhone(e.target.value)),
                  })}
                />
                <FieldError>
                  {form.formState.errors.contact?.phone?.message}
                </FieldError>
              </Field>
            </div>
          </div>
        </div>
        */}

        <Button
          type="submit"
          className="w-full h-10 text-md"
          disabled={form.formState.isSubmitting}
        >
          {form.formState.isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Cadastrando serviço...
            </>
          ) : (
            "Cadastrar serviço"
          )}
        </Button>
      </Form>
    </>
  );
}
