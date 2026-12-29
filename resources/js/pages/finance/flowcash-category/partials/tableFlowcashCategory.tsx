import DataTable from '@/components/data-table-v9';
import DeleteButton from '@/components/delete-button';
import EditButton from '@/components/edit-button';
import { Button } from '@/components/ui/button';
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from '@/components/ui/input-group';
import { lucideIcons } from '@/lib/lucide-icons';
import type { FlowcashCategory, Pagination } from '@/types/data';
import { router } from '@inertiajs/react';
import { tableFeatures, type ColumnDef } from '@tanstack/react-table';
import { ClipboardPen, Component, MousePointer2, Search } from 'lucide-react';
import { useState } from 'react';
import { useDebouncedCallback } from 'use-debounce';

interface TableFlowcashCategoryProps {
    paginationData: Pagination<FlowcashCategory>;
    filters: {
        search: string;
        perPage: number;
    };
}

const features = tableFeatures({});

export default function TableFlowcashCategory({
    paginationData,
    filters,
}: TableFlowcashCategoryProps) {
    const data = paginationData?.data;

    const [search, setSearch] = useState(filters.search);
    const debouncedSearch = useDebouncedCallback((value: string) => {
        applyFilter(perPage, value);
    }, 1000);
    const [perPage, setPerPage] = useState(String(filters.perPage));

    const applyFilter = (perPage: string, search: string) => {
        router.get(
            '/flowcash-categories',
            {
                page: 1,
                perPage: Number(perPage),
                search: search,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const columns: ColumnDef<typeof features, FlowcashCategory>[] = [
        {
            id: 'number',
            header: '#',
            cell: ({ row }) =>
                paginationData.from !== null
                    ? paginationData.from + row.index
                    : '-',
        },
        {
            accessorKey: 'name',
            header: () => (
                <div className="flex items-center gap-1">
                    <ClipboardPen className="h-4 w-4" />
                    <p>Category Name</p>
                </div>
            ),
            cell: (info) => info.getValue(),
        },
        {
            accessorKey: 'icon',
            header: () => (
                <div className="flex items-center gap-1">
                    <Component className="h-4 w-4" />
                    <p>Icon</p>
                </div>
            ),
            cell: ({ row }) => {
                const iconName = row.original.icon;
                const IconComponent = (lucideIcons as Record<string, any>)[
                    iconName
                ];

                if (!IconComponent) {
                    return (
                        <div className="text-sm text-red-500">Invalid icon</div>
                    );
                }

                return (
                    <div className="flex items-center gap-1">
                        <IconComponent className="h-4 w-4" />
                        <p>{row.original.icon}</p>
                    </div>
                );
            },
        },
        {
            id: 'actions',
            header: () => (
                <div className="flex items-center gap-1">
                    <MousePointer2 className="h-4 w-4" />
                    <p>Actions</p>
                </div>
            ),
            cell: ({ row }) => (
                <div className="flex justify-start gap-2">
                    <EditButton
                        url={`/flowcash-categories/${row.original.id}/edit`}
                    />
                    <DeleteButton
                        url={`/flowcash-categories/${row.original.id}`}
                        confirmMessage="Are you sure to delete this category?"
                    />
                </div>
            ),
        },
    ];

    return (
        <div className="flex flex-col gap-4 rounded-md border p-4">
            <div className="flex items-center justify-between">
                <p className="font-medium">Flowcash Category Data</p>
                <div className="flex items-center gap-4">
                    <InputGroup className="max-w-xs">
                        <InputGroupInput
                            placeholder="Search by category name..."
                            className="w-64"
                            onChange={(e) => {
                                const value = e.target.value;

                                setSearch(value);
                                debouncedSearch(value);
                            }}
                            value={search}
                        />
                        <InputGroupAddon>
                            <Search />
                        </InputGroupAddon>
                    </InputGroup>
                    <Button
                        size="sm"
                        onClick={() =>
                            router.get('/flowcash-categories/create')
                        }
                    >
                        Create New Flowcash Category
                    </Button>
                </div>
            </div>
            <div className="mx-auto flex w-full flex-col gap-4">
                <DataTable
                    options={{
                        features,
                        columns,
                        data,
                    }}
                    pagination={paginationData}
                    onPaginationChange={{
                        page: (url: string) => router.get(url),
                        perPage: (value: number) =>
                            applyFilter(String(value), search),
                    }}
                />
            </div>
        </div>
    );
}
