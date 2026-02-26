"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { List } from "@/lib/types";
import { getLists, saveLists } from "@/lib/localStorage";
import { ListCard } from "@/components/ListCard";
import { Button } from "@/components/ui/button";
import { Plus, BookOpen } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function ListsPage() {
    const router = useRouter();
    const [lists, setLists] = useState<List[]>([]);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
        setLists(getLists());
    }, []);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (
                document.activeElement?.tagName === "INPUT" ||
                document.activeElement?.tagName === "TEXTAREA"
            ) return;

            if (e.key === 'n' || e.key === 'N') {
                e.preventDefault();
                handleCreateNew();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [lists]);

    const handleCreateNew = () => {
        const listName = window.prompt("Enter a name for your new list:", "New Investment List");
        if (!listName || !listName.trim()) return;

        const newList: List = {
            id: crypto.randomUUID(),
            name: listName.trim(),
            companyIds: [],
            createdAt: new Date().toISOString()
        };

        const updatedLists = [newList, ...lists]; // prepend
        setLists(updatedLists);
        saveLists(updatedLists);
    };

    const handleDelete = (id: string) => {
        const updatedLists = lists.filter(list => list.id !== id);
        setLists(updatedLists);
        saveLists(updatedLists);
    };

    const handleEdit = (id: string, newName: string) => {
        const updatedLists = lists.map(list =>
            list.id === id ? { ...list, name: newName } : list
        );
        setLists(updatedLists);
        saveLists(updatedLists);
    };

    const handleCardClick = (id: string) => {
        router.push(`/lists/${id}`);
    };

    if (!isMounted) return null; // Avoid hydration mismatch

    return (
        <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-6">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">My Lists</h1>
                    <p className="text-slate-400 mt-2">Organize your startup research into targeted watchlists.</p>
                </div>
                <Button
                    onClick={handleCreateNew}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-600/20 whitespace-nowrap"
                >
                    <Plus size={18} className="mr-2" /> New List
                </Button>
            </div>

            {/* Grid */}
            {lists.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-12 bg-slate-900 border border-slate-800 border-dashed rounded-xl h-64">
                    <div className="bg-slate-800/50 p-4 rounded-full mb-4">
                        <BookOpen className="text-slate-500" size={32} />
                    </div>
                    <h3 className="text-lg font-medium text-slate-300 mb-2">No lists created yet</h3>
                    <p className="text-slate-500 mb-6 text-center max-w-sm">
                        Create watchlists to track groups of companies you&apos;re currently researching or considering.
                    </p>
                    <Button onClick={handleCreateNew} variant="outline" className="border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800">
                        Create your first list
                    </Button>
                </div>
            ) : (
                <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <AnimatePresence mode="popLayout">
                        {lists.map((list, i) => (
                            <motion.div
                                key={list.id}
                                layout
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.5 }}
                                transition={{
                                    type: "spring", stiffness: 200, damping: 20,
                                    opacity: { duration: 0.2 },
                                    delay: isMounted ? 0 : i * 0.06
                                }}
                            >
                                <ListCard
                                    list={list}
                                    onDelete={handleDelete}
                                    onEdit={handleEdit}
                                    onClick={handleCardClick}
                                />
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </motion.div>
            )}
        </div>
    );
}
