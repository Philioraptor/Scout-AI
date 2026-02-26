"use client";

import { EnrichResult } from "@/lib/types";
import { CheckCircle2, AlertTriangle, AlertCircle, ArrowUpRight } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { motion } from "framer-motion";

interface SignalsTimelineProps {
    data: EnrichResult | null;
    cachedAt?: string;
    onEnrichClick: () => void;
}

export function SignalsTimeline({ data, cachedAt, onEnrichClick }: SignalsTimelineProps) {
    if (!data || !cachedAt) {
        return (
            <div className="flex flex-col items-center justify-center p-12 bg-slate-900 border border-slate-800 border-dashed rounded-xl h-64 relative">
                <div className="bg-slate-800/50 p-4 rounded-full mb-4">
                    <AlertCircle className="text-slate-500" size={32} />
                </div>
                <h3 className="text-lg font-medium text-slate-300 mb-2">No signals available</h3>
                <p className="text-slate-500 mb-6 max-w-sm text-center">
                    Enrich this company to automatically extract live signals from their website and digital footprint.
                </p>
                <button
                    onClick={onEnrichClick}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-6 py-2 rounded-md flex items-center transition-colors shadow-lg shadow-indigo-600/20"
                >
                    Enrich Data Now
                </button>

                {/* Decorative arrow pointing vaguely towards the enrich button placeholder */}
                <div className="absolute right-8 top-12 opacity-50 hidden md:flex items-center gap-2 text-indigo-400 rotate-12">
                    <span className="font-writing text-lg italic">Try it out!</span>
                    <ArrowUpRight size={32} strokeWidth={1.5} />
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center mb-6 border-b border-slate-800 pb-4">
                <h3 className="text-lg font-medium text-slate-200">Recent Signals</h3>
                <span className="text-xs text-slate-500">
                    Last updated • {formatDistanceToNow(new Date(cachedAt))} ago
                </span>
            </div>

            <div className="relative pl-6 border-l border-slate-800 space-y-8 pb-4">
                {data.signals.map((signal, i) => (
                    <motion.div
                        key={i}
                        className="relative"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.08, duration: 0.3 }}
                    >
                        {/* Timeline dot */}
                        <div className="absolute -left-[30px] bg-slate-950 p-1 rounded-full border border-slate-800 mt-1">
                            {signal.type === "positive" && <CheckCircle2 size={14} className="text-emerald-500" />}
                            {signal.type === "warning" && <AlertTriangle size={14} className="text-amber-500" />}
                            {signal.type === "neutral" && <AlertCircle size={14} className="text-blue-400" />}
                        </div>

                        <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg inline-block text-slate-300">
                            {signal.label}
                            <div className="text-xs text-slate-500 mt-2 font-medium">
                                EXTRACTED
                            </div>
                        </div>
                    </motion.div>
                ))}

                {/* Start dot */}
                <div className="relative">
                    <div className="absolute -left-[27px] h-2 w-2 bg-slate-700 rounded-full mt-2 ring-4 ring-slate-950"></div>
                    <div className="text-sm text-slate-600 font-medium">Company Added</div>
                </div>
            </div>
        </div>
    );
}
