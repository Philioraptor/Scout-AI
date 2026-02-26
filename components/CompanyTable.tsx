"use client";

import { Company } from "@/lib/types";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowUpDown, ArrowUp, ArrowDown, ExternalLink, Sparkles, Building2, Download, Plus, X } from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { SaveToListModal } from "@/components/SaveToListModal";
import { useState } from "react";

interface CompanyTableProps {
    companies: Company[];
    isLoading: boolean;
    sortConfig: { key: keyof Company; direction: "asc" | "desc" } | null;
    onSort: (key: keyof Company) => void;
    page: number;
    totalPages: number;
    totalItems: number;
    setPage: (page: number) => void;
    selectedIds: string[];
    onSelectAll: (checked: boolean) => void;
    onSelectRow: (id: string, checked: boolean) => void;
    onClearSelection?: () => void;
}

export function CompanyTable({
    companies,
    isLoading,
    sortConfig,
    onSort,
    page,
    totalPages,
    totalItems,
    setPage,
    selectedIds,
    onSelectAll,
    onSelectRow,
    onClearSelection,
}: CompanyTableProps) {
    const renderSortIcon = (columnKey: keyof Company) => {
        if (sortConfig?.key !== columnKey) return <ArrowUpDown className="ml-2 h-4 w-4 text-slate-600" />;
        return sortConfig.direction === "asc" ? (
            <ArrowUp className="ml-2 h-4 w-4 text-slate-300" />
        ) : (
            <ArrowDown className="ml-2 h-4 w-4 text-slate-300" />
        );
    };

    const getScoreColor = (score: number) => {
        if (score >= 70) return "bg-green-500/20 text-green-400 hover:bg-green-500/30 border-green-500/30";
        if (score >= 40) return "bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30 border-yellow-500/30";
        return "bg-red-500/20 text-red-400 hover:bg-red-500/30 border-red-500/30";
    };

    const allSelected = companies.length > 0 && selectedIds.length === companies.length;
    const someSelected = selectedIds.length > 0 && !allSelected;

    const [isAddToListOpen, setIsAddToListOpen] = useState(false);

    const handleExportCSV = () => {
        const selectedCompanies = companies.filter(c => selectedIds.includes(c.id));
        const headers = ["ID", "Name", "Sector", "Stage", "Geography", "Score", "Website"];
        const csvContent = [
            headers.join(","),
            ...selectedCompanies.map(c =>
                `"${c.id}","${c.name}","${c.sector}","${c.stage}","${c.geography}",${c.thesisScore},"${c.website}"`
            )
        ].join("\n");

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `scoutai_export_${new Date().getTime()}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="relative flex flex-col h-full space-y-4">
            <div className="rounded-md border border-slate-800 bg-slate-900/50 overflow-hidden relative flex-1 min-h-[400px]">
                <div className="overflow-x-auto absolute inset-0">
                    <Table className="min-w-[800px]">
                        <TableHeader className="bg-slate-900/80 sticky top-0 backdrop-blur-sm z-10">
                            <TableRow className="border-slate-800 hover:bg-transparent">
                                <TableHead className="w-12 text-center">
                                    <Checkbox
                                        checked={allSelected ? true : someSelected ? "indeterminate" : false}
                                        onCheckedChange={(checked) => onSelectAll(!!checked)}
                                        aria-label="Select all"
                                        className="border-slate-600 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
                                    />
                                </TableHead>
                                <TableHead className="cursor-pointer hover:text-white transition-colors" onClick={() => onSort("name")}>
                                    <div className="flex items-center">Name {renderSortIcon("name")}</div>
                                </TableHead>
                                <TableHead className="cursor-pointer hover:text-white transition-colors" onClick={() => onSort("sector")}>
                                    <div className="flex items-center">Sector {renderSortIcon("sector")}</div>
                                </TableHead>
                                <TableHead className="cursor-pointer hover:text-white transition-colors" onClick={() => onSort("stage")}>
                                    <div className="flex items-center">Stage {renderSortIcon("stage")}</div>
                                </TableHead>
                                <TableHead>Geography</TableHead>
                                <TableHead className="cursor-pointer hover:text-white transition-colors" onClick={() => onSort("thesisScore")}>
                                    <div className="flex items-center">Score {renderSortIcon("thesisScore")}</div>
                                </TableHead>
                                <TableHead className="cursor-pointer hover:text-white transition-colors hidden md:table-cell" onClick={() => onSort("foundedYear")}>
                                    <div className="flex items-center">Founded {renderSortIcon("foundedYear")}</div>
                                </TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            <AnimatePresence mode="popLayout">
                                {isLoading ? (
                                    Array.from({ length: 5 }).map((_, i) => (
                                        <TableRow key={`skeleton-${i}`} className="border-slate-800 border-b">
                                            <TableCell><Skeleton className="h-4 w-4 rounded bg-slate-800" /></TableCell>
                                            <TableCell><Skeleton className="h-4 w-32 bg-slate-800" /></TableCell>
                                            <TableCell><Skeleton className="h-4 w-24 bg-slate-800" /></TableCell>
                                            <TableCell><Skeleton className="h-4 w-16 bg-slate-800" /></TableCell>
                                            <TableCell><Skeleton className="h-4 w-20 bg-slate-800" /></TableCell>
                                            <TableCell><Skeleton className="h-6 w-12 rounded-full bg-slate-800" /></TableCell>
                                            <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-12 bg-slate-800" /></TableCell>
                                            <TableCell className="text-right"><Skeleton className="h-8 w-16 ml-auto bg-slate-800" /></TableCell>
                                        </TableRow>
                                    ))
                                ) : companies.length === 0 ? (
                                    <motion.tr
                                        key="empty"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="hover:bg-transparent"
                                    >
                                        <TableCell colSpan={8} className="h-64 text-center">
                                            <div className="flex flex-col items-center justify-center space-y-3 text-slate-500">
                                                <Building2 size={48} className="text-slate-700" />
                                                <p className="text-lg font-medium text-slate-300">No companies match your filters</p>
                                                <p className="text-sm">Try adjusting your search or filter criteria.</p>
                                            </div>
                                        </TableCell>
                                    </motion.tr>
                                ) : (
                                    companies.map((company, i) => (
                                        <motion.tr
                                            key={company.id}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, scale: 0.98 }}
                                            transition={{ duration: 0.2, delay: i * 0.05 }}
                                            className="border-b transition-colors hover:bg-slate-800/80 data-[state=selected]:bg-slate-800 border-slate-800 group cursor-default"
                                            data-state={selectedIds.includes(company.id) && "selected"}
                                        >
                                            <TableCell>
                                                <Checkbox
                                                    checked={selectedIds.includes(company.id)}
                                                    onCheckedChange={(checked) => onSelectRow(company.id, !!checked)}
                                                    aria-label={`Select ${company.name}`}
                                                    className="border-slate-600 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <div className="font-semibold text-slate-100 group-hover:text-blue-400 transition-colors">
                                                    <Link href={`/companies/${company.id}`}>{company.name}</Link>
                                                </div>
                                                <div className="text-xs text-slate-500 truncate max-w-[200px]">{company.description}</div>
                                            </TableCell>
                                            <TableCell className="text-slate-300">{company.sector}</TableCell>
                                            <TableCell>
                                                <span className="text-slate-300">{company.stage}</span>
                                            </TableCell>
                                            <TableCell className="text-slate-400">{company.geography}</TableCell>
                                            <TableCell>
                                                <Badge variant="outline" className={`${getScoreColor(company.thesisScore)} py-0.5 px-2 border relative overflow-hidden group/badge`}>
                                                    <span className="relative z-10 font-bold tracking-wider flex items-center">
                                                        {company.thesisScore}
                                                        {company.thesisScore >= 70 ? <ArrowUp size={12} className="ml-1" /> : company.thesisScore >= 40 ? <span className="ml-1 text-[10px] leading-none">→</span> : <ArrowDown size={12} className="ml-1" />}
                                                    </span>
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-slate-400 hidden md:table-cell">{company.foundedYear}</TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex items-center justify-end gap-2 opacity-80 group-hover:opacity-100 transition-opacity">
                                                    <Button variant="ghost" size="icon" asChild className="h-8 w-8 text-slate-400 hover:text-white hover:bg-slate-700">
                                                        <Link href={`/companies/${company.id}`} title="View Details">
                                                            <ExternalLink size={16} />
                                                        </Link>
                                                    </Button>
                                                    <Button variant="ghost" size="icon" asChild className="h-8 w-8 text-amber-500/70 hover:text-amber-400 hover:bg-amber-500/10">
                                                        <Link href={`/companies/${company.id}?enrich=true`} title="Enrich Data">
                                                            <Sparkles size={16} />
                                                        </Link>
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </motion.tr>
                                    ))
                                )}
                            </AnimatePresence>
                        </TableBody>
                    </Table>
                </div>
            </div>

            {/* Pagination component */}
            {!isLoading && companies.length > 0 && (
                <div className="flex items-center justify-between mt-auto">
                    <div className="text-sm text-slate-400">
                        Showing <span className="text-slate-200 font-medium">{(page - 1) * 20 + 1}</span> to{" "}
                        <span className="text-slate-200 font-medium">{Math.min(page * 20, totalItems)}</span> of{" "}
                        <span className="text-slate-200 font-medium">{totalItems}</span> companies
                    </div>
                    <div className="flex items-center space-x-2 border border-slate-800 rounded-md overflow-hidden bg-slate-900/50">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setPage(Math.max(1, page - 1))}
                            disabled={page === 1}
                            className="rounded-none border-r border-slate-800 hover:bg-slate-800 text-slate-300 h-9 px-4 disabled:opacity-50"
                        >
                            Previous
                        </Button>
                        <div className="text-sm px-4 font-medium text-slate-300">
                            Page {page} of {totalPages}
                        </div>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setPage(Math.min(totalPages, page + 1))}
                            disabled={page === totalPages || totalPages === 0}
                            className="rounded-none border-l border-slate-800 hover:bg-slate-800 text-slate-300 h-9 px-4 disabled:opacity-50"
                        >
                            Next
                        </Button>
                    </div>
                </div>
            )}

            {/* Sticky Bottom bulk actions */}
            {selectedIds.length > 0 && (
                <div className="fixed bottom-6 left-1/2 -translate-x-1/2 md:translate-x-0 md:left-[50%] z-50 animate-in slide-in-from-bottom-5">
                    <div className="bg-blue-600 text-white px-6 py-3 rounded-full flex items-center shadow-lg shadow-blue-500/20 gap-4 border border-blue-500/50">
                        <span className="font-semibold">{selectedIds.length} selected</span>
                        <div className="w-px h-5 bg-blue-500/50 mx-1"></div>
                        <Button size="sm" variant="ghost" onClick={() => setIsAddToListOpen(true)} className="hover:bg-blue-700 hover:text-white rounded-full h-8 px-3">
                            <Plus size={16} className="mr-2" /> Add to List
                        </Button>
                        <Button size="sm" variant="ghost" onClick={handleExportCSV} className="hover:bg-blue-700 hover:text-white rounded-full h-8 px-3">
                            <Download size={16} className="mr-2" /> Export CSV
                        </Button>
                        {onClearSelection && (
                            <Button size="icon" variant="ghost" onClick={onClearSelection} className="hover:bg-blue-700 hover:text-white rounded-full h-8 w-8 ml-1" title="Clear selection">
                                <X size={16} />
                            </Button>
                        )}
                    </div>
                </div>
            )}

            <SaveToListModal
                companyIds={selectedIds}
                isOpen={isAddToListOpen}
                onClose={() => setIsAddToListOpen(false)}
            />
        </div>
    );
}
