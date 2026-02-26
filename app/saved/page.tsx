"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { SavedSearch } from "@/lib/types";
import { getSavedSearches, saveSavedSearches } from "@/lib/localStorage";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bookmark, Search, Trash2, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function SavedSearchesPage() {
    const router = useRouter();
    const [searches, setSearches] = useState<SavedSearch[]>([]);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
        setSearches(getSavedSearches());
    }, []);

    const handleDelete = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        const updatedSearches = searches.filter(s => s.id !== id);
        setSearches(updatedSearches);
        saveSavedSearches(updatedSearches);
    };

    const handleApplySearch = (search: SavedSearch) => {
        // Construct query parameters
        const params = new URLSearchParams();
        if (search.query) params.set("q", search.query);
        if (search.filters.sector && search.filters.sector !== "All") params.set("sector", search.filters.sector);
        if (search.filters.stage && search.filters.stage !== "All") params.set("stage", search.filters.stage);
        if (search.filters.geography && search.filters.geography !== "All") params.set("geography", search.filters.geography);
        if (search.filters.minScore > 0) params.set("score", search.filters.minScore.toString());

        // In our implementation, we're relying on localStorage state or we could pass params.
        // However, the requested design says "build /saved/page.tsx", mostly to view the saved searches.
        // If we want it to actually re-apply, we can redirect to /companies with URL params,
        // assuming /companies/page.tsx supports initializing filters from URL params. 
        // If not, we can just save it back into a "current_search" or update the URL.

        // Assuming simple redirect for now
        router.push(`/companies?${params.toString()}`);
    };

    if (!isMounted) return null;

    return (
        <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
            {/* Header */}
            <div className="border-b border-slate-800 pb-6">
                <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
                    <Bookmark className="text-indigo-400" />
                    Saved Searches
                </h1>
                <p className="text-slate-400 mt-2">Quickly access your favorite filter combinations and search queries.</p>
            </div>

            {/* Grid */}
            {searches.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-12 bg-slate-900 border border-slate-800 border-dashed rounded-xl h-64">
                    <div className="bg-slate-800/50 p-4 rounded-full mb-4">
                        <Search className="text-slate-500" size={32} />
                    </div>
                    <h3 className="text-lg font-medium text-slate-300 mb-2">No saved searches</h3>
                    <p className="text-slate-500 mb-6 text-center max-w-sm">
                        You can save your current filter view from the Companies page using the &quot;Save Search&quot; button.
                    </p>
                    <Button onClick={() => router.push('/companies')} variant="outline" className="border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800">
                        Go to Companies
                    </Button>
                </div>
            ) : (
                <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <AnimatePresence mode="popLayout">
                        {searches.map((search, i) => (
                            <motion.div
                                key={search.id}
                                layout
                                initial={{ opacity: 0, x: -20, height: 0 }}
                                animate={{ opacity: 1, x: 0, height: "auto" }}
                                exit={{ opacity: 0, height: 0, scale: 0.95 }}
                                transition={{
                                    opacity: { duration: 0.2 },
                                    layout: { type: "spring", stiffness: 300, damping: 30 },
                                    delay: isMounted ? 0 : i * 0.08
                                }}
                                className="bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-xl p-5 md:p-6 transition-all group flex flex-col relative overflow-hidden"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex items-center gap-2">
                                        <div className="bg-slate-800 p-2 rounded-md">
                                            <Search size={16} className="text-slate-400" />
                                        </div>
                                        <span className="text-xs text-slate-500 font-medium">
                                            {formatDistanceToNow(new Date(search.savedAt))} ago
                                        </span>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={(e) => handleDelete(search.id, e)}
                                        className="h-8 w-8 text-slate-500 hover:text-red-400 hover:bg-red-500/10 -mt-1 -mr-1 transition-colors z-10"
                                        title="Delete search"
                                    >
                                        <Trash2 size={16} />
                                    </Button>
                                </div>

                                <div className="space-y-4 flex-1 mb-6">
                                    {search.query && (
                                        <div>
                                            <span className="text-xs text-slate-500 font-medium uppercase tracking-wider block mb-1">Keywords</span>
                                            <span className="text-slate-200 font-medium text-lg">&quot;{search.query}&quot;</span>
                                        </div>
                                    )}

                                    <div>
                                        <span className="text-xs text-slate-500 font-medium uppercase tracking-wider block mb-2">Filters Applied</span>
                                        <div className="flex flex-wrap gap-2">
                                            {search.filters.sector !== "All" && (
                                                <Badge variant="outline" className="bg-slate-950 border-slate-700 text-slate-300">
                                                    Sector: {search.filters.sector}
                                                </Badge>
                                            )}
                                            {search.filters.stage !== "All" && (
                                                <Badge variant="outline" className="bg-slate-950 border-slate-700 text-slate-300">
                                                    Stage: {search.filters.stage}
                                                </Badge>
                                            )}
                                            {search.filters.geography !== "All" && (
                                                <Badge variant="outline" className="bg-slate-950 border-slate-700 text-slate-300">
                                                    Geography: {search.filters.geography}
                                                </Badge>
                                            )}
                                            {search.filters.minScore > 0 && (
                                                <Badge variant="outline" className="bg-emerald-950/30 border-emerald-800 text-emerald-400">
                                                    Score ≥ {search.filters.minScore}
                                                </Badge>
                                            )}

                                            {/* Fallback if no specific filters (except 'All') are set and no query */}
                                            {search.filters.sector === "All" && search.filters.stage === "All" && search.filters.geography === "All" && search.filters.minScore === 0 && !search.query && (
                                                <span className="text-sm text-slate-500 italic">No specific filters applied</span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <Button
                                    onClick={() => handleApplySearch(search)}
                                    className="w-full bg-slate-800 hover:bg-indigo-600 text-slate-300 hover:text-white transition-colors group-hover:border-indigo-500"
                                >
                                    Apply Search <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
                                </Button>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </motion.div>
            )}
        </div>
    );
}
