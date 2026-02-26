"use client";

import { useState, useEffect, useRef } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import companiesData from "@/data/companies.json";
import { Badge } from "@/components/ui/badge";

export function Topbar() {
    const [searchQuery, setSearchQuery] = useState("");
    const [isOpen, setIsOpen] = useState(false);
    const [selectedIndex, setSelectedIndex] = useState(-1);
    const router = useRouter();
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Filter companies
    const results = searchQuery.trim()
        ? companiesData.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()) || c.description.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 5)
        : [];

    useEffect(() => {
        setSelectedIndex(-1);
    }, [searchQuery]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                setIsOpen(true);
                document.getElementById('global-search')?.focus();
            }
            if (e.key === 'Escape') {
                setIsOpen(false);
                setSearchQuery("");
                document.getElementById('global-search')?.blur();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    // Click outside to close
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelect = (id: string) => {
        setIsOpen(false);
        setSearchQuery("");
        router.push(`/companies/${id}`);
    };

    const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (!isOpen || results.length === 0) return;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setSelectedIndex(prev => (prev < results.length - 1 ? prev + 1 : prev));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setSelectedIndex(prev => (prev > 0 ? prev - 1 : prev));
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (selectedIndex >= 0 && selectedIndex < results.length) {
                handleSelect(results[selectedIndex].id);
            } else if (results.length > 0) {
                handleSelect(results[0].id);
            }
        }
    };

    return (
        <header className="h-16 flex items-center px-4 md:px-8 border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-40">
            <div className="relative w-full max-w-md mx-auto md:mx-0" ref={dropdownRef}>
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <Input
                    id="global-search"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setIsOpen(true);
                    }}
                    onFocus={() => setIsOpen(true)}
                    onKeyDown={handleInputKeyDown}
                    placeholder="Search companies... ⌘K"
                    className="w-full bg-slate-800 border-none pl-10 text-white placeholder:text-slate-400 focus-visible:ring-1 focus-visible:ring-slate-600 focus-visible:ring-offset-0 input-no-border"
                />

                <AnimatePresence>
                    {isOpen && searchQuery.trim().length > 0 && (
                        <motion.div
                            initial={{ opacity: 0, y: -8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            className="absolute top-12 left-0 right-0 bg-slate-900 border border-slate-800 rounded-md shadow-2xl overflow-hidden z-50"
                        >
                            {results.length > 0 ? (
                                <div className="py-2">
                                    {results.map((company, i) => (
                                        <motion.div
                                            key={company.id}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: i * 0.05 }}
                                            onClick={() => handleSelect(company.id)}
                                            className={`px-4 py-2 cursor-pointer flex justify-between items-center transition-colors ${i === selectedIndex ? 'bg-slate-800' : 'hover:bg-slate-800'}`}
                                        >
                                            <span className="font-medium text-slate-200">{company.name}</span>
                                            <Badge variant="outline" className="bg-slate-950 border-slate-700 text-slate-400 text-xs">
                                                {company.sector}
                                            </Badge>
                                        </motion.div>
                                    ))}
                                </div>
                            ) : (
                                <div className="px-4 py-4 text-sm text-slate-500 text-center">
                                    No companies found
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Mobile Title */}
            <h1 className="md:hidden ml-4 text-xl font-bold text-white whitespace-nowrap">ScoutAI</h1>
        </header>
    );
}
