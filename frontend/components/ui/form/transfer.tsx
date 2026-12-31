"use client";

import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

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

type ServiceTransfer = z.infer<typeof serviceSchema>;

export default function TransferForm() {
  const router = useRouter();
  const form = useForm<ServiceTransfer>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {} as ServiceTransfer,
  });

  const autoCompleteForm = useForm<AutoCompleteTransfer>({
    resolver: zodResolver(autoCompleteTransferSchema),
    defaultValues: { files: [] },
  });

  async function autoComplete(data: AutoCompleteTransfer) {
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

  async function onSubmit(data: ServiceTransfer) {
    try {
      const daeFile = autoCompleteForm.getValues("files")?.[0];

      await createService(data, daeFile);

      toast.success("Serviço cadastrado com sucesso!");

      form.reset();
      autoCompleteForm.reset();

      router.push("/servicos");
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
      <form
        className="space-y-10 max-w-4xl mx-auto pt-10 w-full"
        onSubmit={autoCompleteForm.handleSubmit(autoComplete)}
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
                shouldDirty: true,
              })
            }
            accept=".pdf"
            maxFiles={1}
            maxSize={10 * 1024 * 1024}
          />

          <FieldError>
            {autoCompleteForm.formState.errors.files?.message as string | undefined}
          </FieldError>

          <Button
            type="submit"
            className="w-full"
            disabled={autoCompleteForm.formState.isSubmitting}
          >
            {autoCompleteForm.formState.isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Extraindo dados...
              </>
            ) : (
              "Auto completar formulário"
            )}
          </Button>
        </div>
      </form>
      <form
        className="space-y-10 max-w-4xl mx-auto pb-10 w-full"
        onSubmit={form.handleSubmit(onSubmit)}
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
      </form>
    </>
  );
}
