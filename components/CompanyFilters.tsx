"use client";

import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { FilterState } from "@/lib/types";
import { Search, Bookmark } from "lucide-react";
import { Label } from "@/components/ui/label";

interface CompanyFiltersProps {
    searchQuery: string;
    setSearchQuery: (val: string) => void;
    filters: FilterState;
    setFilters: (filters: FilterState) => void;
    onSaveSearch: () => void;
}

export function CompanyFilters({
    searchQuery,
    setSearchQuery,
    filters,
    setFilters,
    onSaveSearch,
}: CompanyFiltersProps) {
    const updateFilter = (key: keyof FilterState, value: string | number) => {
        setFilters({ ...filters, [key]: value });
    };

    return (
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 mb-6 space-y-4">
            <div className="flex flex-col md:flex-row gap-4">
                {/* Search */}
                <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <Input
                        type="text"
                        placeholder="Search by name or description..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-slate-950 border-slate-800 pl-9 text-slate-50 placeholder:text-slate-500"
                    />
                </div>

                {/* Action Button */}
                <Button onClick={onSaveSearch} variant="outline" className="shrink-0 bg-slate-950 border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white">
                    <Bookmark size={16} className="mr-2" />
                    Save Search
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pt-2">
                {/* Sector */}
                <div className="space-y-1.5">
                    <Label className="text-xs text-slate-400 font-medium">Sector</Label>
                    <Select value={filters.sector} onValueChange={(v) => updateFilter("sector", v)}>
                        <SelectTrigger className="w-full bg-slate-950 border-slate-800">
                            <SelectValue placeholder="All Sectors" />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-900 border-slate-800 text-slate-300">
                            <SelectItem value="All">All Sectors</SelectItem>
                            <SelectItem value="B2B SaaS">B2B SaaS</SelectItem>
                            <SelectItem value="AI/ML">AI/ML</SelectItem>
                            <SelectItem value="Climate Tech">Climate Tech</SelectItem>
                            <SelectItem value="Developer Tools">Developer Tools</SelectItem>
                            <SelectItem value="Fintech">Fintech</SelectItem>
                            <SelectItem value="Healthcare AI">Healthcare AI</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Stage */}
                <div className="space-y-1.5">
                    <Label className="text-xs text-slate-400 font-medium">Stage</Label>
                    <Select value={filters.stage} onValueChange={(v) => updateFilter("stage", v)}>
                        <SelectTrigger className="w-full bg-slate-950 border-slate-800">
                            <SelectValue placeholder="All Stages" />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-900 border-slate-800 text-slate-300">
                            <SelectItem value="All">All Stages</SelectItem>
                            <SelectItem value="Seed">Seed</SelectItem>
                            <SelectItem value="Series A">Series A</SelectItem>
                            <SelectItem value="Series B">Series B</SelectItem>
                            <SelectItem value="Series C+">Series C+</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Geography */}
                <div className="space-y-1.5">
                    <Label className="text-xs text-slate-400 font-medium">Geography</Label>
                    <Select value={filters.geography} onValueChange={(v) => updateFilter("geography", v)}>
                        <SelectTrigger className="w-full bg-slate-950 border-slate-800">
                            <SelectValue placeholder="All Geographies" />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-900 border-slate-800 text-slate-300">
                            <SelectItem value="All">All Geographies</SelectItem>
                            <SelectItem value="North America">North America</SelectItem>
                            <SelectItem value="Europe">Europe</SelectItem>
                            <SelectItem value="Asia">Asia</SelectItem>
                            <SelectItem value="Global">Global</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Score Slider */}
                <div className="space-y-3">
                    <div className="flex justify-between items-center">
                        <Label className="text-xs text-slate-400 font-medium">Min Thesis Score</Label>
                        <span className="text-xs font-semibold text-slate-300">{filters.minScore}</span>
                    </div>
                    <Slider
                        value={[filters.minScore]}
                        onValueChange={(val) => updateFilter("minScore", val[0])}
                        max={100}
                        step={1}
                        className="w-full"
                    />
                </div>
            </div>
        </div>
    );
}
