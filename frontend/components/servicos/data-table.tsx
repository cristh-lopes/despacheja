"use client";

import * as React from "react";

import {
  type ColumnDef,
  type SortingState,
  type VisibilityState,
  type RowSelectionState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";

import {
  ArrowUpDown,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Columns3,
  FileSymlink,
  Plus,
  RefreshCw,
  SquarePen,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { deleteService, getServices, updateService } from "@/features/services/api/services.api";
import type { Service } from "@/features/services/types/service";

import { maskDocument } from "@/utils/masks";
import { NewServiceModal } from "./new-service-modal";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import Link from "next/link";
import { FormEdit } from "./form-edit";
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle, DrawerTrigger } from "../ui/drawer";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  IconCircleCheckFilled,
  IconLoader,
  IconCircleXFilled,
  IconClock,
  IconTruckDelivery,
} from "@tabler/icons-react";

function getStatusIcon(status: Service["status"]) {
  const iconClass = "size-4 shrink-0";

  switch (status) {
    case "DONE":
      return (
        <span className="flex items-center gap-2 text-green-500">
          <IconCircleCheckFilled className={iconClass} />
          PRONTO
        </span>
      );

    case "PENDING":
      return (
        <span className="flex items-center gap-2 text-yellow-500">
          <IconLoader className={`${iconClass}`} />
          AGUARDANDO
        </span>
      );

    case "INSPECTION":
      return (
        <span className="flex items-center gap-2 text-yellow-500">
          <IconLoader className={`${iconClass} animate-spin`} />
          VISTORIA
        </span>
      );

    case "REGISTERING":
      return (
        <span className="flex items-center gap-2 text-yellow-500">
          <IconLoader className={`${iconClass} animate-spin`} />
          EMPLACAMENTO
        </span>
      );

    case "REJECTED":
      return (
        <span className="flex items-center gap-2 text-red-500">
          <IconCircleXFilled className={iconClass} />
          RETORNOU
        </span>
      );

    case "DELIVERED":
      return (
        <span className="flex items-center gap-2 text-blue-500">
          <IconTruckDelivery className={iconClass} />
          ENTREGUE
        </span>
      );

    case "STARTED":
      return (
        <span className="flex items-center gap-2 text-muted-foreground">
          <IconClock className={iconClass} />
          INICIADO
        </span>
      );

    default:
      return null;
  }
}

function getColumns(
  onEdit: (service: Service) => void,
): ColumnDef<Service>[] {
  return [
    {
      id: "select",
      header: ({ table }) => (
        <div className="flex items-center justify-center">
          <Checkbox
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && "indeterminate")
            }
            onCheckedChange={(value) =>
              table.toggleAllPageRowsSelected(!!value)
            }
            aria-label="Selecionar todos os serviços da página"
          />
        </div>
      ),
      cell: ({ row }) => (
        <div className="flex items-center justify-center">
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            aria-label={`Selecionar serviço de ${row.original.fullName}`}
            onClick={(event) => event.stopPropagation()}
          />
        </div>
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      id: "acoes",
      header: "",
      enableHiding: false,
      cell: ({ row }) => {
        const service = row.original;
        const hasDocument = Boolean(service.daeName);

        return (
          <div className="flex items-center gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <span>
                  <Link
                    href="#"
                    aria-label={
                      hasDocument
                        ? `Visualizar ${service.daeName}`
                        : "Documento indisponível"
                    }
                    aria-disabled={!hasDocument}
                    tabIndex={hasDocument ? 0 : -1}
                    onClick={(event) => {
                      event.stopPropagation();
                      if (!hasDocument) event.preventDefault();
                    }}
                    className={`inline-flex size-8 items-center justify-center rounded-md transition-colors ${hasDocument
                      ? "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                      : "cursor-not-allowed text-muted-foreground/30"
                      }`}
                  >
                    <FileSymlink className="size-4" />
                  </Link>
                </span>
              </TooltipTrigger>
              <TooltipContent>
                {hasDocument ? service.daeName : "Documento indisponível"}
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Editar serviço de ${service.fullName}`}
                  onClick={(event) => {
                    event.stopPropagation();
                    onEdit(service);
                  }}
                  className="size-8 text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                >
                  <SquarePen className="size-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Editar serviço</TooltipContent>
            </Tooltip>
          </div>
        );
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <Badge variant="outline" className="text-muted-foreground px-1.5">
          {getStatusIcon(row.original.status)}
        </Badge>
      ),
    },
    {
      accessorKey: "document",
      header: "CPF/CNPJ",
      cell: ({ row }) => (
        <span className="tabular-nums">
          {maskDocument(row.original.document)}
        </span>
      ),
    },
    {
      accessorKey: "fullName",
      header: ({ column }) => (
        <Button
          variant="ghost"
          size="sm"
          className="-ml-3"
          onClick={(event) => {
            event.stopPropagation();
            column.toggleSorting(column.getIsSorted() === "asc");
          }}
        >
          Nome completo
          <ArrowUpDown className="ml-2 size-4" />
        </Button>
      ),
    },
    {
      accessorKey: "plate",
      header: ({ column }) => (
        <Button
          variant="ghost"
          size="sm"
          className="-ml-3"
          onClick={(event) => {
            event.stopPropagation();
            column.toggleSorting(column.getIsSorted() === "asc");
          }}
        >
          Placa
          <ArrowUpDown className="ml-2 size-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <span className="font-semibold uppercase">{row.original.plate}</span>
      ),
    },
    {
      accessorKey: "renavam",
      header: "RENAVAM",
    },
    {
      accessorKey: "chassi",
      header: "Chassi",
    },
  ];
}

const columnLabels: Record<string, string> = {
  plate: "Placa",
  fullName: "Nome completo",
  document: "CPF/CNPJ",
  renavam: "RENAVAM",
  chassi: "Chassi",
};

const views = [
  { value: "todos", label: "Todos" },
  { value: "prontos", label: "Prontos" },
  { value: "estampagem", label: "Estampagem" },
  { value: "em-andamento", label: "Em andamento" },
  { value: "concluido", label: "Concluídos" },
];

export function DataTable() {
  const [data, setData] = React.useState<Service[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [view, setView] = React.useState("todos");
  const [search, setSearch] = React.useState("");
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [rowSelection, setRowSelection] =
    React.useState<RowSelectionState>({});
  const [selectedService, setSelectedService] =
    React.useState<Service | null>(null);
  const [formMode, setFormMode] = React.useState<"view" | "edit">("view");
  const isMobile = useIsMobile();

  const openService = React.useCallback(
    (service: Service, mode: "view" | "edit" = "view") => {
      setSelectedService(service);
      setFormMode(mode);
    },
    [],
  );

  function handleClose() {
    setSelectedService(null);
    setFormMode("view");
  }

  async function handleDeleteService(id: Service["id"]) {
    try {
      await deleteService(id);

      setData((previous) =>
        previous.filter((service) => service.id !== id),
      );

      setRowSelection((previous) => {
        const updated = { ...previous };
        delete updated[id.toString()];
        return updated;
      });

      handleClose();
    } catch (err) {
      console.error("Erro ao excluir serviço:", err);
      throw err;
    }
  }

  const handleSaveService = async (updatedData: Partial<Service>) => {
    if (!selectedService) return;

    const payload = {
      fullName: updatedData.fullName ?? selectedService.fullName,
      document: updatedData.document ?? selectedService.document,
      plate: updatedData.plate ?? selectedService.plate,
      renavam: updatedData.renavam ?? selectedService.renavam,
      chassi: updatedData.chassi ?? selectedService.chassi,
      status: updatedData.status ?? selectedService.status,
    };

    const updatedService = await updateService(
      selectedService.id,
      payload,
    );

    setData((previous) =>
      previous.map((service) =>
        service.id === selectedService.id
          ? updatedService
          : service,
      ),
    );

    handleClose();
  };

  const columns = React.useMemo(
    () => getColumns((service) => openService(service, "edit")),
    [openService],
  );

  const [pagination, setPagination] = React.useState({
    pageIndex: 0,
    pageSize: 10,
  });

  // Busca os serviços na API
  const loadServices = React.useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const services = await getServices();

      setData(services);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Não foi possível carregar os serviços.";

      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void loadServices();
  }, [loadServices]);

  // Configuração da tabela
  const table = useReactTable({
    data,
    columns,

    state: {
      sorting,
      columnVisibility,
      pagination,
      globalFilter: search,
      rowSelection,
    },

    getRowId: (row) => row.id.toString(),

    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    enableRowSelection: true,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    onGlobalFilterChange: setSearch,

    globalFilterFn: (row, _columnId, filterValue) => {
      const term = String(filterValue ?? "")
        .trim()
        .toLocaleLowerCase("pt-BR");

      if (!term) return true;

      const service = row.original;
      const numericTerm = term.replace(/\D/g, "");

      const searchableFields = [
        service.plate,
        service.fullName,
        service.document,
        maskDocument(service.document),
        service.renavam,
        service.chassi,
      ];

      const matchesText = searchableFields.some((field) =>
        String(field ?? "")
          .toLocaleLowerCase("pt-BR")
          .includes(term),
      );

      const matchesDocument =
        numericTerm.length > 0 &&
        service.document.replace(/\D/g, "").includes(numericTerm);

      return matchesText || matchesDocument;
    },

    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <Tabs
      value={view}
      onValueChange={(value) => {
        setView(value);
      }}
      className="w-full flex-col justify-start gap-6"
    >
      {/* Cabeçalho e filtros */}
      <div className="flex items-center justify-between gap-4 px-4 lg:px-6">
        {/* Seletor mobile */}
        <div className="flex @4xl/main:hidden">
          <Select value={view} onValueChange={setView}>
            <SelectTrigger size="sm">
              <SelectValue placeholder="Selecionar visualização" />
            </SelectTrigger>

            <SelectContent>
              {views.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Abas desktop */}
        <TabsList className="hidden @4xl/main:flex">
          {views.map((item) => (
            <TabsTrigger key={item.value} value={item.value}>
              {item.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* Ações */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => void loadServices()}
            disabled={isLoading}
          >
            <RefreshCw
              className={`size-4 ${isLoading ? "animate-spin" : ""}`}
            />
            <span className="hidden lg:inline">Atualizar</span>
          </Button>

          <NewServiceModal>
            <Button variant="outline" size="sm">
              <Plus />
              <span className="hidden lg:inline">Novo serviço</span>
            </Button>
          </NewServiceModal>
        </div>
      </div>

      {/* Todos os serviços */}
      <TabsContent
        value="todos"
        className="relative flex flex-col gap-4 overflow-auto px-4 lg:px-6"
      >
        {/* Busca e personalização */}
        <div className="flex items-center justify-between gap-2">
          <Input
            placeholder="Buscar por placa, nome, documento ou RENAVAM..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPagination((previous) => ({
                ...previous,
                pageIndex: 0,
              }));
            }}
            className="max-w-sm"
          />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Columns3 />
                <span className="hidden lg:inline">Customizar colunas</span>
                <ChevronDown />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-56">
              {table
                .getAllColumns()
                .filter(
                  (column) =>
                    typeof column.accessorFn !== "undefined" &&
                    column.getCanHide(),
                )
                .map((column) => (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    checked={column.getIsVisible()}
                    onCheckedChange={(value) =>
                      column.toggleVisibility(!!value)
                    }
                  >
                    {columnLabels[column.id] ?? column.id}
                  </DropdownMenuCheckboxItem>
                ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Tabela */}
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader className="bg-muted sticky top-0 z-10">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>

            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-24 text-center"
                  >
                    Carregando serviços...
                  </TableCell>
                </TableRow>
              ) : error ? (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-24 text-center"
                  >
                    <div className="flex flex-col items-center gap-2">
                      <span className="text-destructive">{error}</span>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => void loadServices()}
                      >
                        Tentar novamente
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ) : table.getRowModel().rows.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() ? "selected" : undefined}
                    className="cursor-pointer"
                    onClick={() => openService(row.original, "view")}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-24 text-center"
                  >
                    {search
                      ? "Nenhum serviço encontrado para essa busca."
                      : "Nenhum serviço cadastrado."}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Paginação */}
        <div className="flex items-center justify-between px-2">
          <div className="hidden flex-1 text-sm text-muted-foreground lg:flex">
            {table.getFilteredSelectedRowModel().rows.length} selecionado(s) de {table.getFilteredRowModel().rows.length} serviço(s)
          </div>

          <div className="flex w-full items-center gap-4 lg:w-fit">
            <div className="hidden items-center gap-2 lg:flex">
              <Label htmlFor="rows-per-page">Linhas por página</Label>

              <Select
                value={`${table.getState().pagination.pageSize}`}
                onValueChange={(value) => table.setPageSize(Number(value))}
              >
                <SelectTrigger size="sm" className="w-20" id="rows-per-page">
                  <SelectValue />
                </SelectTrigger>

                <SelectContent side="top">
                  {[10, 20, 30, 40, 50].map((size) => (
                    <SelectItem key={size} value={`${size}`}>
                      {size}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="text-sm font-medium">
              Página {table.getState().pagination.pageIndex + 1} de{" "}
              {Math.max(table.getPageCount(), 1)}
            </div>

            <div className="ml-auto flex items-center gap-2 lg:ml-0">
              <Button
                variant="outline"
                size="icon"
                className="hidden size-8 lg:flex"
                onClick={() => table.setPageIndex(0)}
                disabled={!table.getCanPreviousPage()}
              >
                <ChevronsLeft />
              </Button>

              <Button
                variant="outline"
                size="icon"
                className="size-8"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
              >
                <ChevronLeft />
              </Button>

              <Button
                variant="outline"
                size="icon"
                className="size-8"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
              >
                <ChevronRight />
              </Button>

              <Button
                variant="outline"
                size="icon"
                className="hidden size-8 lg:flex"
                onClick={() =>
                  table.setPageIndex(Math.max(table.getPageCount() - 1, 0))
                }
                disabled={!table.getCanNextPage()}
              >
                <ChevronsRight />
              </Button>
            </div>
          </div>
        </div>
      </TabsContent>

      {/* Status: implementação futura */}
      <TabsContent value="prontos" className="px-4 lg:px-6">
        <div className="flex min-h-64 items-center justify-center rounded-lg border border-dashed">
          <p className="text-sm text-muted-foreground">
            Filtro de serviços prontos será implementado.
          </p>
        </div>
      </TabsContent>

      <TabsContent value="estampagem" className="px-4 lg:px-6">
        <div className="flex min-h-64 items-center justify-center rounded-lg border border-dashed">
          <p className="text-sm text-muted-foreground">
            Filtro de serviços em estampagem será implementado.
          </p>
        </div>
      </TabsContent>

      <TabsContent value="em-andamento" className="px-4 lg:px-6">
        <div className="flex min-h-64 items-center justify-center rounded-lg border border-dashed">
          <p className="text-sm text-muted-foreground">
            Filtro de serviços em andamento será implementado.
          </p>
        </div>
      </TabsContent>

      <TabsContent value="concluido" className="px-4 lg:px-6">
        <div className="flex min-h-64 items-center justify-center rounded-lg border border-dashed">
          <p className="text-sm text-muted-foreground">
            Filtro de serviços concluídos será implementado.
          </p>
        </div>
      </TabsContent>

      <Drawer
        direction={isMobile ? "bottom" : "right"}
        open={!!selectedService}
        onOpenChange={(open) => {
          if (!open) handleClose();
        }}
      >
        <DrawerContent>
          <DrawerHeader className="gap-1">
            <DrawerTitle>
              {selectedService?.fullName}
            </DrawerTitle>
            <DrawerDescription>
              Detalhes do serviço
            </DrawerDescription>
          </DrawerHeader>

          <div className="flex flex-col gap-4 overflow-y-auto px-4 text-sm">
            {selectedService && (
              <FormEdit
                key={selectedService.id}
                service={selectedService}
                mode={formMode}
                onSave={handleSaveService}
                onCancel={handleClose}
                onDelete={() => handleDeleteService(selectedService.id)}
              />
            )}
          </div>
        </DrawerContent>
      </Drawer>
    </Tabs>
  );
}
