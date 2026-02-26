"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Company, EnrichResult } from "@/lib/types";
import { getNotes, saveNote, getEnrichCache, saveEnrichCache } from "@/lib/localStorage";
import companiesData from "@/data/companies.json";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { SaveToListModal } from "@/components/SaveToListModal";
import { EnrichmentCard } from "@/components/EnrichmentCard";
import { SignalsTimeline } from "@/components/SignalsTimeline";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Sparkles, ExternalLink, Globe, MapPin, Building, Users, Calendar, Check, Loader2, BookmarkPlus } from "lucide-react";
import { motion } from "framer-motion";

export default function CompanyProfilePage() {
    const params = useParams();
    const router = useRouter();
    const searchParams = useSearchParams();
    const { toast } = useToast();

    const companyId = params.id as string;
    const autoEnrich = searchParams.get("enrich") === "true";

    const [company, setCompany] = useState<Company | null>(null);
    const [activeTab, setActiveTab] = useState("overview");

    // Notes State
    const [note, setNote] = useState("");
    const [isSavingNote, setIsSavingNote] = useState(false);
    const [showSavedFlash, setShowSavedFlash] = useState(false);

    // Enrichment State
    const [enrichData, setEnrichData] = useState<EnrichResult | null>(null);
    const [enrichCacheTime, setEnrichCacheTime] = useState<string | undefined>();
    const [isEnriching, setIsEnriching] = useState(false);

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [successFlash, setSuccessFlash] = useState(false);

    // Load Data
    useEffect(() => {
        const found = (companiesData as Company[]).find(c => c.id === companyId);
        if (!found) {
            router.push("/companies");
            return;
        }
        setCompany(found);

        // Load notes
        setNote(getNotes(companyId));

        // Load enrichment cache
        const cache = getEnrichCache(companyId);
        if (cache) {
            setEnrichData(cache);
            // Let's assume the cache time is tracked outside or just use a dummy 'just now'
            setEnrichCacheTime(new Date().toISOString());
        }

        if (autoEnrich && !cache && !isEnriching) {
            handleEnrich(found.website);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [companyId, autoEnrich, router]);

    // Debounce saving notes
    useEffect(() => {
        if (!company) return;

        setIsSavingNote(true);
        const timer = setTimeout(() => {
            saveNote(companyId, note);
            setIsSavingNote(false);
            setShowSavedFlash(true);
            setTimeout(() => setShowSavedFlash(false), 2000);
        }, 500);

        return () => clearTimeout(timer);
    }, [note, companyId, company]);

    const handleEnrich = async (websiteUrl?: string) => {
        const urlToEnrich = websiteUrl || company?.website;
        if (!urlToEnrich) return;

        setIsEnriching(true);

        try {
            const res = await fetch("/api/enrich", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ companyId, website: urlToEnrich })
            });

            if (!res.ok) {
                throw new Error("Failed to enrich data");
            }

            const data: EnrichResult = await res.json();

            // Save cache
            saveEnrichCache(companyId, data);

            setEnrichData(data);
            setEnrichCacheTime(new Date().toISOString());
            setActiveTab("overview");

            setSuccessFlash(true);
            setTimeout(() => setSuccessFlash(false), 2000);

            toast({
                title: "Enrichment Complete",
                description: `Successfully extracted signals for ${company?.name}.`,
                className: "bg-emerald-950 border-emerald-800 text-emerald-50",
            });
        } catch (err) {
            console.error(err);
            toast({
                title: "Enrichment failed",
                description: "Enrichment failed — check your API key or try again",
                variant: "destructive",
                action: (
                    <button
                        onClick={() => handleEnrich(urlToEnrich)}
                        className="inline-flex h-8 shrink-0 items-center justify-center rounded-md border border-slate-200/40 bg-transparent px-3 text-sm font-medium ring-offset-background transition-colors hover:bg-slate-100/20 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
                    >
                        Retry
                    </button>
                )
            });
        } finally {
            setIsEnriching(false);
        }
    };

    const getScoreColor = (score: number) => {
        if (score >= 70) return "bg-emerald-500/20 text-emerald-400 border-emerald-500/30";
        if (score >= 40) return "bg-amber-500/20 text-amber-400 border-amber-500/30";
        return "bg-rose-500/20 text-rose-400 border-rose-500/30";
    };

    if (!company) return <div className="p-8"><Loader2 className="animate-spin text-slate-500" /></div>;

    const faviconUrl = `https://www.google.com/s2/favicons?domain=${company.website.replace(/^https?:\/\//, '')}&sz=64`;

    return (
        <div className="max-w-5xl mx-auto pb-12 animate-in fade-in duration-300">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm text-slate-400 mb-6">
                <Link href="/companies" className="hover:text-white transition-colors flex items-center gap-1">
                    <ArrowLeft size={14} /> Companies
                </Link>
                <span>/</span>
                <span className="text-slate-200">{company.name}</span>
            </div>

            {/* Header Profile */}
            <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="bg-slate-900 border border-slate-800 rounded-xl p-6 md:p-8 mb-8 relative overflow-hidden"
            >
                {/* Abstract background blobs */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                <div className="absolute bottom-0 left-1/4 w-48 h-48 bg-emerald-500/5 rounded-full blur-3xl translate-y-1/2"></div>

                <div className="relative z-10 flex flex-col md:flex-row md:items-start justify-between gap-6">
                    <div className="flex items-start gap-5">
                        <div className="w-16 h-16 rounded-xl bg-slate-800 border border-slate-700 p-3 shadow-sm shrink-0 flex items-center justify-center overflow-hidden">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={faviconUrl} alt={`${company.name} logo`} className="w-full h-full object-contain" />
                        </div>
                        <div className="space-y-2.5">
                            <div className="flex items-center gap-3 flex-wrap">
                                <h1 className="text-3xl font-bold text-white tracking-tight">{company.name}</h1>
                                <Badge variant="outline" className={`${getScoreColor(company.thesisScore)} px-2.5 py-0.5 border font-semibold`}>
                                    Score: {company.thesisScore}
                                </Badge>
                            </div>
                            <a
                                href={company.website}
                                target="_blank"
                                rel="noreferrer"
                                className="text-blue-400 hover:text-blue-300 flex items-center gap-1.5 text-sm transition-colors w-fit"
                            >
                                <Globe size={14} /> {company.website.replace(/^https?:\/\//, '')} <ExternalLink size={12} />
                            </a>
                            <div className="flex gap-2 mt-2">
                                <Badge className="bg-slate-800 text-slate-200 hover:bg-slate-800">{company.sector}</Badge>
                                <Badge className="bg-slate-800 text-slate-200 hover:bg-slate-800">{company.stage}</Badge>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-row gap-3 md:shrink-0 w-full md:w-auto mt-4 md:mt-0">
                        <Button
                            variant="outline"
                            onClick={() => setIsModalOpen(true)}
                            className="flex-1 md:flex-none bg-slate-950 border-slate-700 text-slate-200 hover:bg-slate-800 hover:text-white"
                        >
                            <BookmarkPlus size={16} className="mr-2" /> Save to List
                        </Button>
                        <motion.div
                            animate={isEnriching ? { scale: [1, 1.02, 1] } : {}}
                            transition={{ repeat: isEnriching ? Infinity : 0, duration: 1.5 }}
                            className="flex-1 md:flex-none"
                        >
                            <Button
                                onClick={() => handleEnrich()}
                                disabled={isEnriching}
                                className={`w-full transition-colors ${successFlash
                                    ? "bg-emerald-500 hover:bg-emerald-600 text-white"
                                    : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-600/20"
                                    }`}
                            >
                                {isEnriching ? (
                                    <><Loader2 size={16} className="mr-2 animate-spin" /> Enriching...</>
                                ) : successFlash ? (
                                    <><Check size={16} className="mr-2" /> Enriched</>
                                ) : (
                                    <><Sparkles size={16} className="mr-2" /> Enrich</>
                                )}
                            </Button>
                        </motion.div>
                    </div>
                </div>
            </motion.div>

            {/* Main Content Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="bg-slate-900 border border-slate-800 mb-6 p-1 h-12">
                    <TabsTrigger value="overview" className="data-[state=active]:bg-slate-800 data-[state=active]:text-white text-slate-400 px-6 font-medium">Overview</TabsTrigger>
                    <TabsTrigger value="signals" className="data-[state=active]:bg-slate-800 data-[state=active]:text-white text-slate-400 px-6 font-medium flex gap-2">
                        Signals {enrichData && <span className="flex h-1.5 w-1.5 rounded-full bg-indigo-500"></span>}
                    </TabsTrigger>
                    <TabsTrigger value="notes" className="data-[state=active]:bg-slate-800 data-[state=active]:text-white text-slate-400 px-6 font-medium">Notes</TabsTrigger>
                </TabsList>

                {/* OVERVIEW TAB */}
                <TabsContent value="overview" className="mt-0 outline-none">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-8"
                    >
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            <div className="md:col-span-2 space-y-8">
                                <div>
                                    <h3 className="text-lg font-medium text-slate-200 mb-3">About</h3>
                                    <p className="text-slate-400 leading-relaxed text-lg">{company.description}</p>
                                </div>

                                <div className="space-y-4">
                                    <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Tags</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {company.tags.map((tag, i) => (
                                            <Badge key={i} variant="outline" className="border-indigo-500/30 text-indigo-300 bg-indigo-500/10 px-3 py-1 text-sm font-normal pointer-events-none">
                                                {tag}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 h-fit space-y-6">
                                <h3 className="font-medium text-slate-200 border-b border-slate-800 pb-3">Company Details</h3>
                                <div className="space-y-4">
                                    <div className="flex items-center gap-3 text-sm text-slate-300">
                                        <Calendar size={16} className="text-slate-500 shrink-0" />
                                        <span className="text-slate-500 w-20">Founded</span>
                                        <span className="font-medium text-slate-200">{company.foundedYear}</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-sm text-slate-300">
                                        <Users size={16} className="text-slate-500 shrink-0" />
                                        <span className="text-slate-500 w-20">Headcount</span>
                                        <span className="font-medium text-slate-200">{company.headcount}</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-sm text-slate-300">
                                        <MapPin size={16} className="text-slate-500 shrink-0" />
                                        <span className="text-slate-500 w-20">Location</span>
                                        <span className="font-medium text-slate-200">{company.geography}</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-sm text-slate-300">
                                        <Building size={16} className="text-slate-500 shrink-0" />
                                        <span className="text-slate-500 w-20">Type</span>
                                        <span className="font-medium text-slate-200">{company.sector} startup</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {enrichData && (
                            <motion.div
                                initial={{ opacity: 0, y: 16, scale: 0.98 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                transition={{ type: "spring", stiffness: 100, damping: 15 }}
                                className="pt-4 border-t border-slate-800/50"
                            >
                                <h3 className="text-lg font-medium text-slate-200 mb-4 flex items-center gap-2">
                                    <Sparkles size={18} className="text-indigo-400" />
                                    AI Enriched Intelligence
                                </h3>
                                <EnrichmentCard
                                    data={enrichData}
                                    cachedAt={enrichCacheTime}
                                    onRefresh={() => handleEnrich()}
                                    isRefreshing={isEnriching}
                                />
                            </motion.div>
                        )}
                    </motion.div>
                </TabsContent>

                {/* SIGNALS TAB */}
                <TabsContent value="signals" className="mt-0 outline-none">
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
                        <SignalsTimeline
                            data={enrichData}
                            cachedAt={enrichCacheTime}
                            onEnrichClick={() => handleEnrich()}
                        />
                    </motion.div>
                </TabsContent>

                {/* NOTES TAB */}
                <TabsContent value="notes" className="mt-0 outline-none">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.3 }}
                        className="bg-slate-900 border border-slate-800 rounded-xl p-6"
                    >
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-medium text-slate-200">Analyst Notes</h3>
                            <div className="h-6 flex items-center min-w-[80px] justify-end">
                                {isSavingNote && <Loader2 size={14} className="animate-spin text-slate-500" />}
                                {showSavedFlash && (
                                    <span className="text-emerald-500 text-sm flex items-center gap-1 animate-in fade-in slide-in-from-bottom-1">
                                        <Check size={14} /> Saved
                                    </span>
                                )}
                            </div>
                        </div>
                        <Textarea
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            placeholder="Add your thoughts, meeting notes, and evaluation thesis here..."
                            className="min-h-[300px] bg-slate-950 border-slate-800 text-slate-200 focus-visible:ring-1 focus-visible:ring-indigo-500/50 resize-y p-4 text-base leading-relaxed"
                        />
                    </motion.div>
                </TabsContent>
            </Tabs>

            <SaveToListModal
                companyId={company.id}
                companyName={company.name}
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
            />
        </div>
    );
}
