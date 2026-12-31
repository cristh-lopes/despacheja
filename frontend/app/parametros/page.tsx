
"use client";

import * as React from "react";
import { z } from "zod";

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
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { useIsMobile } from "@/hooks/use-mobile";
import { IconPlus } from "@tabler/icons-react";

// Schema dos parâmetros
export const schema = z.object({
    id: z.number(),
    key: z.string(),
    value: z.string(),
    status: z.string(),
    type: z.string(),
});

export type Parameter = z.infer<typeof schema>;

interface DataTableProps {
    data: Parameter[];
}

const parameterTypes = [
    { value: "INTEGER", label: "Inteiro" },
    { value: "DECIMAL", label: "Decimal" },
    { value: "STRING", label: "Texto" },
    { value: "LINK", label: "Link" },
    { value: "BOOLEAN", label: "Booleano" },
];

const parameterStatuses = [
    { value: "ACTIVE", label: "Ativo" },
    { value: "INACTIVE", label: "Inativo" },
];

function getParameterTypeLabel(type: string) {
    return parameterTypes.find((item) => item.value === type)?.label ?? type;
}

function getParameterStatusLabel(status: string) {
    return parameterStatuses.find((item) => item.value === status)?.label ?? status;
}

export function DataTable({ data: initialData }: DataTableProps) {
    const [data, setData] = React.useState<Parameter[]>(initialData);

    function handleUpdate(updatedParameter: Parameter) {
        setData((currentData) =>
            currentData.map((parameter) =>
                parameter.id === updatedParameter.id
                    ? updatedParameter
                    : parameter
            )
        );
    }

    return (
        <div className="px-4 lg:px-6">
            <div className="mb-4 w-full flex items-right justify-end">
                <TableCellViewer item={undefined} onSave={handleUpdate} />
            </div>
            <div className="overflow-hidden rounded-lg border">
                <Table>
                    <TableHeader className="bg-muted">
                        <TableRow>
                            <TableHead className="w-[30%]">Chave</TableHead>
                            <TableHead className="w-full">Valor</TableHead>
                            <TableHead className="w-1 whitespace-nowrap">Tipo</TableHead>
                            <TableHead className="w-1 whitespace-nowrap">Status</TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {data.length > 0 ? (
                            data.map((parameter) => (
                                <TableRow key={parameter.id}>
                                    <TableCell>
                                        <TableCellViewer
                                            item={parameter}
                                            onSave={handleUpdate}
                                        />
                                    </TableCell>

                                    <TableCell className="max-w-64 truncate">
                                        {parameter.value}
                                    </TableCell>

                                    <TableCell>
                                        <Badge variant="outline">
                                            {getParameterTypeLabel(parameter.type)}
                                        </Badge>
                                    </TableCell>

                                    <TableCell>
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
    onSave: (parameter: Parameter) => void;
}

function TableCellViewer({
    item,
    onSave,
}: TableCellViewerProps) {
    const isMobile = useIsMobile();

    const [key, setKey] = React.useState(item?.key || "");
    const [value, setValue] = React.useState(item?.value || "");
    const [status, setStatus] = React.useState(item?.status || "");
    const [type, setType] = React.useState(item?.type || "");

    React.useEffect(() => {
        setKey(item?.key || "");
        setValue(item?.value || "");
        setStatus(item?.status || "");
        setType(item?.type || "");
    }, [item]);

    function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        onSave({
            id: item?.id || 0,
            key,
            value,
            status,
            type,
        });
    }

    return (
        <Drawer direction={isMobile ? "bottom" : "right"}>
            <DrawerTrigger asChild>
                {
                    item?.key
                        ? <Button
                            variant="link"
                            className="text-foreground w-fit px-0 text-left"
                        >
                            {item?.key || "Novo parâmetro"}
                        </Button>
                        : <Button variant="default" size="lg">
                            <IconPlus />
                            Novo Parâmetro
                        </Button>
                }


            </DrawerTrigger>

            <DrawerContent>
                <DrawerHeader>
                    <DrawerTitle>Editar parâmetro</DrawerTitle>
                    <DrawerDescription>
                        Altere as informações do parâmetro selecionado.
                    </DrawerDescription>
                </DrawerHeader>

                <form
                    id={`parameter-form-${item?.id || "new"}`}
                    onSubmit={handleSubmit}
                    className="flex flex-col gap-4 overflow-y-auto px-4"
                >
                    <div className="flex flex-col gap-2">
                        <Label htmlFor={`parameter-id-${item?.id || "new"}`}>
                            ID
                        </Label>

                        <Input
                            id={`parameter-id-${item?.id || "new"}`}
                            value={item?.id || ""}
                            disabled
                        />
                    </div>

                    <div className="flex flex-col gap-2">
                        <Label htmlFor={`parameter-key-${item?.id || "new"}`}>
                            Key
                        </Label>

                        <Input
                            id={`parameter-key-${item?.id || "new"}`}
                            value={key}
                            onChange={(event) => setKey(event.target.value)}
                            required
                        />
                    </div>

                    <div className="flex flex-col gap-2">
                        <Label htmlFor={`parameter-value-${item?.id || "new"}`}>
                            Value
                        </Label>

                        <Input
                            id={`parameter-value-${item?.id || "new"}`}
                            value={value}
                            onChange={(event) => setValue(event.target.value)}
                            required
                        />
                    </div>

                    <div className="flex flex-col gap-2">
                        <Label htmlFor={`parameter-type-${item?.id || "new"}`}>
                            Type
                        </Label>

                        <Input
                            id={`parameter-type-${item?.id || "new"}`}
                            value={type}
                            onChange={(event) => setType(event.target.value)}
                            required
                        />
                    </div>

                    <div className="flex flex-col gap-2">
                        <Label htmlFor={`parameter-status-${item?.id || "new"}`}>
                            Status
                        </Label>

                        <Input
                            id={`parameter-status-${item?.id || "new"}`}
                            value={status}
                            onChange={(event) => setStatus(event.target.value)}
                            required
                        />
                    </div>
                </form>

                <DrawerFooter>
                    <DrawerClose asChild>
                        <Button
                            type="submit"
                            form={`parameter-form-${item?.id || "new"}`}
                            className="w-full"
                        >
                            Salvar alterações
                        </Button>
                    </DrawerClose>

                    <DrawerClose asChild>
                        <Button variant="outline" className="w-full">
                            Cancelar
                        </Button>
                    </DrawerClose>
                </DrawerFooter>
            </DrawerContent>
        </Drawer>
    );
}

export default function Page() {
    const data: Parameter[] = [
        {
            id: 1,
            key: "APP_NAME",
            value: "DespacheJá",
            status: "ACTIVE",
            type: "STRING",
        },
        {
            id: 2,
            key: "MAX_UPLOAD_SIZE",
            value: "10485760",
            status: "INACTIVE",
            type: "INTEGER",
        },
    ];

    return <DataTable data={data} />;
}
