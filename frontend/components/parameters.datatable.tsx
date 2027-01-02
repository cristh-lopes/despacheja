
"use client";

import * as React from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
} from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { useIsMobile } from "@/hooks/use-mobile";
import { IconPlus, IconTrash } from "@tabler/icons-react";

import {
    getParameters,
    createParameter,
    updateParameter,
    deleteParameter,
} from "@/features/parameters/services/parameters.api";

import type {
    Parameter,
    ParameterType,
    ParameterStatus,
} from "@/features/parameters/types/parameter";

const parameterTypes: {
    value: ParameterType;
    label: string;
}[] = [
        { value: "INTEGER", label: "Inteiro" },
        { value: "DECIMAL", label: "Decimal" },
        { value: "STRING", label: "Texto" },
        { value: "LINK", label: "Link" },
        { value: "BOOLEAN", label: "Booleano" },
    ];

const parameterStatuses: {
    value: ParameterStatus;
    label: string;
}[] = [
        { value: "ACTIVE", label: "Ativo" },
        { value: "INACTIVE", label: "Inativo" },
    ];

function getParameterTypeLabel(type: string) {
    return parameterTypes.find(
        (item) => item.value === type,
    )?.label ?? type;
}

function getParameterStatusLabel(status: string) {
    return parameterStatuses.find(
        (item) => item.value === status,
    )?.label ?? status;
}

function formatParameterValue(
    value: string,
    type: ParameterType,
) {
    switch (type) {
        case "INTEGER":
            // Permite somente números inteiros.
            return value.replace(/[^\d-]/g, "").replace(/(?!^)-/g, "");

        case "DECIMAL": {
            // Permite somente números e uma vírgula.
            let formatted = value.replace(/[^\d,]/g, "");

            const parts = formatted.split(",");

            if (parts.length > 2) {
                formatted = `${parts[0]},${parts.slice(1).join("")}`;
            }

            return formatted;
        }

        case "STRING":
        case "LINK":
        case "BOOLEAN":
        default:
            return value;
    }
}

function validateParameterValue(
    value: string,
    type: ParameterType,
): string | null {
    switch (type) {
        case "INTEGER":
            if (!/^-?\d+$/.test(value)) {
                return "Informe um número inteiro válido.";
            }
            return null;

        case "DECIMAL":
            if (!/^-?\d+(,\d+)?$/.test(value)) {
                return "Informe um número decimal válido. Ex.: 150,50";
            }
            return null;

        case "STRING":
            if (!value.trim()) {
                return "Informe um texto.";
            }
            return null;

        case "LINK":
            try {
                const url = new URL(value);

                if (!["http:", "https:"].includes(url.protocol)) {
                    return "Informe um link HTTP ou HTTPS válido.";
                }

                return null;
            } catch {
                return "Informe uma URL válida. Ex.: https://exemplo.com";
            }

        case "BOOLEAN":
            if (!["true", "false"].includes(value)) {
                return "Selecione Verdadeiro ou Falso.";
            }
            return null;

        default:
            return "Selecione um tipo de parâmetro.";
    }
}


export function DataTable() {
    const [data, setData] = React.useState<Parameter[]>([]);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState("");

    React.useEffect(() => {
        async function loadParameters() {
            try {
                setLoading(true);
                setError("");

                const response = await getParameters();
                setData(response);
            } catch (error) {
                console.error("Erro ao buscar parâmetros:", error);
                setError("Não foi possível carregar os parâmetros.");
            } finally {
                setLoading(false);
            }
        }

        loadParameters();
    }, []);

    async function handleSave(parameter: Parameter): Promise<boolean> {
        const normalizedKey = parameter.key.trim().toLowerCase();

        const duplicate = data.some(
            (item) =>
                item.key.trim().toLowerCase() === normalizedKey &&
                item.id !== parameter.id
        );

        if (duplicate) {
            const confirmed = window.confirm(
                `Já existe um parâmetro com a chave "${parameter.key}".\n\nDeseja cadastrar mesmo assim?`
            );

            if (!confirmed) {
                return false;
            }
        }

        try {
            setError("");

            if (parameter.id) {
                const updated = await updateParameter(parameter.id, {
                    key: parameter.key,
                    value: parameter.value,
                    type: parameter.type,
                    status: parameter.status,
                });

                setData((current) =>
                    current.map((item) =>
                        item.id === updated.id ? updated : item
                    )
                );
            } else {
                const created = await createParameter({
                    key: parameter.key,
                    value: parameter.value,
                    type: parameter.type,
                    status: parameter.status,
                });

                setData((current) => [...current, created]);
            }

            return true;
        } catch (error) {
            console.error("Erro ao salvar parâmetro:", error);
            throw error;
        }
    }

    async function handleDelete(id: number) {
        try {
            setError("");

            await deleteParameter(id);

            setData((current) =>
                current.filter((item) => item.id !== id),
            );
        } catch (error) {
            console.error("Erro ao excluir parâmetro:", error);
            throw error;
        }
    }

    return (
        <div className="px-4 lg:px-6">
            <div className="mb-4 flex w-full justify-end">
                <TableCellViewer onSave={handleSave} />
            </div>

            {error && (
                <p className="mb-3 text-sm text-destructive">{error}</p>
            )}

            <div className="overflow-hidden rounded-lg border">
                <Table>
                    <TableHeader className="bg-muted">
                        <TableRow>
                            <TableHead className="w-[30%]">Chave</TableHead>
                            <TableHead className="w-full">Valor</TableHead>
                            <TableHead className="w-1 whitespace-nowrap">
                                Tipo
                            </TableHead>
                            <TableHead className="w-1 whitespace-nowrap">
                                Status
                            </TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell
                                    colSpan={4}
                                    className="h-24 text-center text-muted-foreground"
                                >
                                    Carregando parâmetros...
                                </TableCell>
                            </TableRow>
                        ) : data.length > 0 ? (
                            data.map((parameter) => (
                                <TableRow key={parameter.id}>
                                    <TableCell>
                                        <TableCellViewer
                                            item={parameter}
                                            onSave={handleSave}
                                            onDelete={handleDelete}
                                        />
                                    </TableCell>

                                    <TableCell className="max-w-64 truncate">
                                        {parameter.value}
                                    </TableCell>

                                    <TableCell className="whitespace-nowrap">
                                        <Badge variant="outline">
                                            {getParameterTypeLabel(parameter.type)}
                                        </Badge>
                                    </TableCell>

                                    <TableCell className="whitespace-nowrap">
                                        <Badge variant="outline">
                                            {getParameterStatusLabel(parameter.status)}
                                        </Badge>
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell
                                    colSpan={4}
                                    className="h-24 text-center"
                                >
                                    Nenhum parâmetro encontrado.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}

interface TableCellViewerProps {
    item?: Parameter;
    onSave: (parameter: Parameter) => Promise<boolean>;
    onDelete?: (id: number) => Promise<void>;
}

function TableCellViewer({
    item,
    onSave,
    onDelete,
}: TableCellViewerProps) {
    const isMobile = useIsMobile();

    const [open, setOpen] = React.useState(false);

    const [key, setKey] = React.useState("");
    const [value, setValue] = React.useState("");
    const [type, setType] = React.useState<ParameterType>("STRING");
    const [status, setStatus] = React.useState<ParameterStatus>("ACTIVE");

    const [saving, setSaving] = React.useState(false);
    const [deleting, setDeleting] = React.useState(false);
    const [error, setError] = React.useState("");

    React.useEffect(() => {
        if (!open) return;

        setKey(item?.key ?? "");
        setValue(item?.value ?? "");
        setType(item?.type ?? "STRING");
        setStatus(item?.status ?? "ACTIVE");
        setError("");
    }, [open, item]);

    async function handleSubmit(
        event: React.FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        if (!type) {
            setError("Selecione o tipo do parâmetro.");
            return;
        }

        const validationError = validateParameterValue(
            value,
            type,
        );

        if (validationError) {
            setError(validationError);
            return;
        }

        try {
            setSaving(true);
            setError("");

            const saved = await onSave({
                id: item?.id ?? 0,
                key: key.trim(),
                value: value.trim(),
                type,
                status,
                createdAt: item?.createdAt ?? "",
                updatedAt: item?.updatedAt ?? "",
            });

            if (saved) {
                setOpen(false);
            }

            setOpen(false);
        } catch (error) {
            console.error(error);
            setError("Não foi possível salvar o parâmetro.");
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete() {
        if (!item || !onDelete) return;

        const confirmed = window.confirm(
            `Deseja realmente excluir o parâmetro "${item.key}"?`,
        );

        if (!confirmed) return;

        try {
            setDeleting(true);
            setError("");

            await onDelete(item.id);

            setOpen(false);
        } catch (error) {
            console.error(error);
            setError("Não foi possível excluir o parâmetro.");
        } finally {
            setDeleting(false);
        }
    }

    const formId = `parameter-form-${item?.id ?? "new"}`;

    return (
        <Drawer
            direction={isMobile ? "bottom" : "right"}
            open={open}
            onOpenChange={setOpen}
        >
            <DrawerTrigger asChild>
                {item ? (
                    <Button
                        variant="link"
                        className="h-auto w-fit px-0 text-left text-foreground"
                    >
                        {item.key}
                    </Button>
                ) : (
                    <Button variant="default" size="lg">
                        <IconPlus />
                        Novo Parâmetro
                    </Button>
                )}
            </DrawerTrigger>

            <DrawerContent>
                <DrawerHeader>
                    <DrawerTitle>
                        {item ? "Editar parâmetro" : "Novo parâmetro"}
                    </DrawerTitle>

                    <DrawerDescription>
                        {item
                            ? "Altere as informações do parâmetro selecionado."
                            : "Preencha os dados para cadastrar um novo parâmetro."}
                    </DrawerDescription>
                </DrawerHeader>

                <form
                    id={formId}
                    onSubmit={handleSubmit}
                    className="flex flex-col gap-4 overflow-y-auto px-4"
                >
                    {item && (
                        <div className="flex flex-col gap-2">
                            <Label>ID</Label>
                            <Input value={item.id} disabled />
                        </div>
                    )}

                    <div className="flex flex-col gap-2">
                        <Label htmlFor={`${formId}-key`}>Chave</Label>
                        <Input
                            id={`${formId}-key`}
                            value={key}
                            onChange={(event) => setKey(event.target.value)}
                            placeholder="Ex.: APP_NAME"
                            required
                            maxLength={150}
                        />
                    </div>

                    <div className="flex flex-col gap-2">
                        <Label>Tipo</Label>

                        <Select
                            value={type}
                            onValueChange={(newType) => {
                                setType(newType as ParameterType);
                                setValue("");
                                setError("");
                            }}
                        >
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Selecione o tipo" />
                            </SelectTrigger>

                            <SelectContent>
                                {parameterTypes.map((parameterType) => (
                                    <SelectItem
                                        key={parameterType.value}
                                        value={parameterType.value}
                                    >
                                        {parameterType.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="flex flex-col gap-2">
                        <Label htmlFor={`${formId}-value`}>
                            Valor
                        </Label>

                        {type === "BOOLEAN" ? (
                            <Select
                                value={value}
                                onValueChange={setValue}
                                disabled={!type}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Selecione o valor" />
                                </SelectTrigger>

                                <SelectContent>
                                    <SelectItem value="true">Verdadeiro</SelectItem>
                                    <SelectItem value="false">Falso</SelectItem>
                                </SelectContent>
                            </Select>
                        ) : (
                            <Input
                                id={`${formId}-value`}
                                value={value}
                                onChange={(event) => {
                                    setValue(
                                        formatParameterValue(
                                            event.target.value,
                                            type as ParameterType,
                                        ),
                                    );
                                    setError("");
                                }}
                                disabled={!type}
                                required
                                placeholder={
                                    !type
                                        ? "Selecione primeiro o tipo"
                                        : type === "INTEGER"
                                            ? "Ex.: 150"
                                            : type === "DECIMAL"
                                                ? "Ex.: 150,50"
                                                : type === "LINK"
                                                    ? "https://exemplo.com"
                                                    : "Digite um texto"
                                }
                                inputMode={
                                    type === "INTEGER" || type === "DECIMAL"
                                        ? "decimal"
                                        : "text"
                                }
                                type="text"
                            />
                        )}

                        {type === "DECIMAL" && (
                            <p className="text-xs text-muted-foreground">
                                Utilize vírgula para separar as casas decimais.
                            </p>
                        )}

                        {type === "INTEGER" && (
                            <p className="text-xs text-muted-foreground">
                                Somente números inteiros são permitidos.
                            </p>
                        )}

                        {type === "LINK" && (
                            <p className="text-xs text-muted-foreground">
                                Informe uma URL começando com https:// ou http://.
                            </p>
                        )}
                    </div>

                    <div className="flex flex-col gap-2">
                        <Label>Status</Label>

                        <Select
                            value={status}
                            onValueChange={(value) =>
                                setStatus(value as ParameterStatus)
                            }
                        >
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Selecione o status" />
                            </SelectTrigger>

                            <SelectContent>
                                {parameterStatuses.map((parameterStatus) => (
                                    <SelectItem
                                        key={parameterStatus.value}
                                        value={parameterStatus.value}
                                    >
                                        {parameterStatus.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {error && (
                        <p className="text-sm text-destructive">{error}</p>
                    )}
                </form>

                <DrawerFooter className="flex flex-col gap-2">
                    <Button
                        type="submit"
                        form={formId}
                        className="w-full"
                        disabled={saving || deleting}
                    >
                        {saving ? "Salvando..." : "Salvar alterações"}
                    </Button>

                    {item && onDelete && (
                        <Button
                            type="button"
                            variant="destructive"
                            className="w-full"
                            onClick={handleDelete}
                            disabled={saving || deleting}
                        >
                            <IconTrash />
                            {deleting ? "Excluindo..." : "Excluir parâmetro"}
                        </Button>
                    )}

                    <DrawerClose asChild>
                        <Button
                            type="button"
                            variant="outline"
                            className="w-full"
                            disabled={saving || deleting}
                        >
                            Cancelar
                        </Button>
                    </DrawerClose>
                </DrawerFooter>
            </DrawerContent>
        </Drawer>
    );
}

export default DataTable;
