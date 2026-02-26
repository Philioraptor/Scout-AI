"use client";

import { EnrichResult } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, AlertTriangle, AlertCircle, RefreshCw, ExternalLink } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { motion } from "framer-motion";

interface EnrichmentCardProps {
    data: EnrichResult;
    cachedAt?: string;
    onRefresh?: () => void;
    isRefreshing?: boolean;
}

export function EnrichmentCard({ data, cachedAt, onRefresh, isRefreshing }: EnrichmentCardProps) {
    return (
        <div className="bg-slate-900 border border-indigo-500/30 rounded-xl overflow-hidden shadow-lg shadow-indigo-500/5 animate-in fade-in duration-500">
            {/* Header Bar */}
            <div className="bg-indigo-950/40 border-b border-indigo-500/20 px-4 py-2 flex justify-between items-center text-xs text-indigo-300">
                <div className="flex items-center gap-2">
                    <span className="flex h-2 w-2 relative">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                    </span>
                    {cachedAt ? `Cached ${formatDistanceToNow(new Date(cachedAt))} ago` : "Just enriched"}
                </div>
                {onRefresh && (
                    <button
                        onClick={onRefresh}
                        disabled={isRefreshing}
                        className="flex items-center gap-1 hover:text-white transition-colors disabled:opacity-50"
                    >
                        <RefreshCw size={12} className={isRefreshing ? "animate-spin" : ""} />
                        Refresh
                    </button>
                )}
            </div>

            <div className="p-5 md:p-6 space-y-6">
                {/* Summary */}
                <div className="border-l-2 border-indigo-500 pl-4 py-1">
                    <p className="text-slate-300 italic leading-relaxed">{data.summary}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* What They Do */}
                    <div className="space-y-3">
                        <h3 className="text-sm font-semibold text-slate-100 uppercase tracking-wider">What They Do</h3>
                        <ul className="space-y-2">
                            {data.whatTheyDo.map((item, i) => (
                                <li key={i} className="flex gap-2 text-slate-300 text-sm">
                                    <span className="text-indigo-400 mt-1">•</span>
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Signals */}
                    <div className="space-y-3">
                        <h3 className="text-sm font-semibold text-slate-100 uppercase tracking-wider">Key Signals</h3>
                        <div className="space-y-2">
                            {data.signals.map((signal, i) => (
                                <div key={i} className="flex items-start gap-2 bg-slate-950 px-3 py-2 rounded-md border border-slate-800">
                                    {signal.type === "positive" && <CheckCircle2 size={16} className="text-emerald-500 mt-0.5 shrink-0" />}
                                    {signal.type === "warning" && <AlertTriangle size={16} className="text-amber-500 mt-0.5 shrink-0" />}
                                    {signal.type === "neutral" && <AlertCircle size={16} className="text-blue-400 mt-0.5 shrink-0" />}
                                    <span className="text-sm text-slate-300">{signal.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Keywords */}
                <div className="space-y-3 pt-2">
                    <h3 className="text-sm font-semibold text-slate-100 uppercase tracking-wider">Keywords</h3>
                    <div className="flex flex-wrap gap-2">
                        {data.keywords.map((kw, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: i * 0.03, duration: 0.2 }}
                            >
                                <Badge className="bg-indigo-600/20 text-indigo-300 hover:bg-indigo-600/30 border-0 pointer-events-none">
                                    {kw}
                                </Badge>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Sources */}
                <div className="pt-4 mt-2 border-t border-slate-800">
                    <p className="text-xs text-slate-500 mb-2">Sources analyzed:</p>
                    <div className="flex flex-col gap-1.5">
                        {data.sources.map((source, i) => (
                            <a
                                key={i}
                                href={source.url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs text-slate-400 hover:text-indigo-400 flex items-center gap-1.5 transition-colors w-fit"
                            >
                                <ExternalLink size={10} />
                                {source.url}
                            </a>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
