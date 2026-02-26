"use client";

import { useState, useEffect, useMemo } from "react";
import { CompanyFilters } from "@/components/CompanyFilters";
import { CompanyTable } from "@/components/CompanyTable";
import { Company, FilterState } from "@/lib/types";
import { getSavedSearches, saveSavedSearches } from "@/lib/localStorage";
import companiesData from "@/data/companies.json";

const ITEMS_PER_PAGE = 20;

export default function CompaniesPage() {
    const [isLoading, setIsLoading] = useState(true);

    // State for Filters
    const [searchQuery, setSearchQuery] = useState("");
    const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");
    const [filters, setFilters] = useState<FilterState>({
        sector: "All",
        stage: "All",
        geography: "All",
        minScore: 0,
    });

    // State for Table Options
    const [sortConfig, setSortConfig] = useState<{ key: keyof Company; direction: "asc" | "desc" } | null>(null);
    const [page, setPage] = useState(1);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);

    // Debounce search query
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearchQuery(searchQuery);
            setPage(1); // Reset page on new search
        }, 200);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    // Reset page on filter change
    useEffect(() => {
        setPage(1);
    }, [filters]);

    // Initial load simulation
    useEffect(() => {
        const timer = setTimeout(() => {
            setIsLoading(false);
        }, 500);
        return () => clearTimeout(timer);
    }, []);

    const handleSaveSearch = () => {
        const searches = getSavedSearches();
        const newSearch = {
            id: crypto.randomUUID(),
            query: debouncedSearchQuery,
            filters: { ...filters },
            savedAt: new Date().toISOString(),
        };
        saveSavedSearches([newSearch, ...searches]);
        alert("Search saved successfully!"); // Simple alert for MVP
    };

    const handleSort = (key: keyof Company) => {
        let direction: "asc" | "desc" = "asc";
        if (sortConfig && sortConfig.key === key && sortConfig.direction === "asc") {
            direction = "desc";
        }
        setSortConfig({ key, direction });
    };

    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            setSelectedIds(filteredAndSortedCompanies.map(c => c.id));
        } else {
            setSelectedIds([]);
        }
    };

    const handleSelectRow = (id: string, checked: boolean) => {
        if (checked) {
            setSelectedIds(prev => [...prev, id]);
        } else {
            setSelectedIds(prev => prev.filter(selectedId => selectedId !== id));
        }
    };

    const filteredAndSortedCompanies = useMemo(() => {
        let result = [...(companiesData as Company[])];

        // Filter by search query
        if (debouncedSearchQuery) {
            const q = debouncedSearchQuery.toLowerCase();
            result = result.filter(
                c => c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q)
            );
        }

        // Filter by dropdowns
        if (filters.sector !== "All") {
            result = result.filter(c => c.sector === filters.sector);
        }
        if (filters.stage !== "All") {
            result = result.filter(c => c.stage === filters.stage);
        }
        if (filters.geography !== "All") {
            result = result.filter(c => c.geography === filters.geography);
        }

        // Filter by Min Score
        if (filters.minScore > 0) {
            result = result.filter(c => c.thesisScore >= filters.minScore);
        }

        // Sort
        if (sortConfig) {
            result.sort((a, b) => {
                const valA = a[sortConfig.key];
                const valB = b[sortConfig.key];

                if (valA === valB) return 0;

                const ascendingSort = valA < valB ? -1 : 1;
                return sortConfig.direction === "asc" ? ascendingSort : -ascendingSort;
            });
        }

        return result;
    }, [debouncedSearchQuery, filters, sortConfig]);

    const totalPages = Math.ceil(filteredAndSortedCompanies.length / ITEMS_PER_PAGE);

    // Get current page items
    const paginatedCompanies = useMemo(() => {
        const start = (page - 1) * ITEMS_PER_PAGE;
        return filteredAndSortedCompanies.slice(start, start + ITEMS_PER_PAGE);
    }, [filteredAndSortedCompanies, page]);

    return (
        <div className="h-full flex flex-col max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-6 shrink-0">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-white mb-1">Companies</h1>
                    <p className="text-slate-400 text-sm">Discover and evaluate potential investment opportunities.</p>
                </div>
            </div>

            <div className="shrink-0">
                <CompanyFilters
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                    filters={filters}
                    setFilters={setFilters}
                    onSaveSearch={handleSaveSearch}
                />
            </div>

            <div className="flex-1 min-h-0 bg-slate-950 flex flex-col">
                <CompanyTable
                    companies={paginatedCompanies}
                    isLoading={isLoading}
                    sortConfig={sortConfig}
                    onSort={handleSort}
                    page={page}
                    totalPages={totalPages}
                    totalItems={filteredAndSortedCompanies.length}
                    setPage={setPage}
                    selectedIds={selectedIds}
                    onSelectAll={handleSelectAll}
                    onSelectRow={handleSelectRow}
                    onClearSelection={() => setSelectedIds([])}
                />
            </div>
        </div>
    );
}
