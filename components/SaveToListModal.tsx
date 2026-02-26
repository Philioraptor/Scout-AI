"use client";

import { useState, useEffect, useMemo } from "react";
import { getLists, saveLists } from "@/lib/localStorage";
import { List } from "@/lib/types";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { FolderPlus, Plus, Bookmark } from "lucide-react";

interface SaveToListModalProps {
    companyId?: string;
    companyIds?: string[];
    companyName?: string;
    isOpen: boolean;
    onClose: () => void;
}

export function SaveToListModal({ companyId, companyIds, companyName, isOpen, onClose }: SaveToListModalProps) {
    const idsToSave = useMemo(() => companyIds || (companyId ? [companyId] : []), [companyId, companyIds]);
    const displayName = companyName || (idsToSave.length === 1 ? "1 company" : `${idsToSave.length} companies`);
    const { toast } = useToast();
    const [lists, setLists] = useState<List[]>([]);
    const [selectedListIds, setSelectedListIds] = useState<Set<string>>(new Set());
    const [newListName, setNewListName] = useState("");
    const [isCreating, setIsCreating] = useState(false);

    useEffect(() => {
        if (isOpen) {
            const loadedLists = getLists();
            setLists(loadedLists);

            // Pre-select lists that already contain ALL these companies
            const initialSelected = new Set<string>();
            loadedLists.forEach(list => {
                const hasAll = idsToSave.length > 0 && idsToSave.every(id => list.companyIds.includes(id));
                if (hasAll) {
                    initialSelected.add(list.id);
                }
            });
            setSelectedListIds(initialSelected);
            setNewListName("");
            setIsCreating(false);
        }
    }, [isOpen, companyId, companyIds, idsToSave]);

    const handleToggleList = (listId: string, checked: boolean) => {
        const newSelected = new Set(selectedListIds);
        if (checked) {
            newSelected.add(listId);
        } else {
            newSelected.delete(listId);
        }
        setSelectedListIds(newSelected);
    };

    const handleCreateList = () => {
        if (!newListName.trim()) return;

        const newList: List = {
            id: crypto.randomUUID(),
            name: newListName.trim(),
            companyIds: [],
            createdAt: new Date().toISOString(),
        };

        const updatedLists = [...lists, newList];
        setLists(updatedLists);
        saveLists(updatedLists);

        // Auto-select the newly created list
        handleToggleList(newList.id, true);
        setNewListName("");
        setIsCreating(false);
    };

    const handleSave = () => {
        const updatedLists = lists.map(list => {
            const isSelected = selectedListIds.has(list.id);
            if (isSelected) {
                const newIds = idsToSave.filter(id => !list.companyIds.includes(id));
                return { ...list, companyIds: [...list.companyIds, ...newIds] };
            } else {
                const remainingIds = list.companyIds.filter(id => !idsToSave.includes(id));
                return { ...list, companyIds: remainingIds };
            }
        });

        saveLists(updatedLists);

        toast({
            title: "Saved to lists",
            description: `${displayName} has been saved to your selected lists.`,
            className: "bg-emerald-950 border-emerald-800 text-emerald-50",
        });

        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-md bg-slate-950 border-slate-800 text-slate-50">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-xl">
                        <Bookmark size={20} className="text-indigo-400" />
                        Save to List
                    </DialogTitle>
                    <DialogDescription className="text-slate-400">
                        Select lists to save <span className="text-slate-200 font-semibold">{displayName}</span> to, or create a new one.
                    </DialogDescription>
                </DialogHeader>

                <div className="py-4 space-y-4 max-h-[40vh] overflow-y-auto pr-2">
                    {lists.length === 0 && !isCreating ? (
                        <div className="text-center py-8 text-slate-500 flex flex-col items-center">
                            <FolderPlus size={32} className="mb-2 opacity-50" />
                            <p>You don&apos;t have any lists yet.</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {lists.map((list) => (
                                <div key={list.id} className="flex items-start space-x-3 p-2 hover:bg-slate-900 rounded-md transition-colors cursor-pointer" onClick={() => handleToggleList(list.id, !selectedListIds.has(list.id))}>
                                    <Checkbox
                                        id={list.id}
                                        checked={selectedListIds.has(list.id)}
                                        onCheckedChange={(checked) => handleToggleList(list.id, !!checked)}
                                        className="border-slate-600 data-[state=checked]:bg-indigo-600 data-[state=checked]:border-indigo-600 mt-0.5"
                                    />
                                    <div className="grid gap-1.5 leading-none cursor-pointer flex-1">
                                        <label htmlFor={list.id} className="text-sm font-medium leading-none cursor-pointer">
                                            {list.name}
                                        </label>
                                        <p className="text-xs text-slate-500">
                                            {list.companyIds.length} companies
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {isCreating ? (
                        <div className="flex items-center gap-2 mt-4 bg-slate-900 p-2 rounded-md border border-slate-800">
                            <Input
                                autoFocus
                                value={newListName}
                                onChange={(e) => setNewListName(e.target.value)}
                                placeholder="New list name..."
                                className="bg-slate-950 border-slate-700 h-8"
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') handleCreateList();
                                    if (e.key === 'Escape') setIsCreating(false);
                                }}
                            />
                            <Button size="sm" onClick={handleCreateList} disabled={!newListName.trim()} className="h-8 bg-indigo-600 hover:bg-indigo-700">Add</Button>
                            <Button size="sm" variant="ghost" onClick={() => setIsCreating(false)} className="h-8">Cancel</Button>
                        </div>
                    ) : (
                        <Button
                            variant="outline"
                            className="w-full mt-4 border-dashed border-slate-700 text-slate-400 bg-transparent hover:bg-slate-900 hover:text-slate-300"
                            onClick={() => setIsCreating(true)}
                        >
                            <Plus size={16} className="mr-2" />
                            Create new list
                        </Button>
                    )}
                </div>

                <DialogFooter className="sm:justify-between border-t border-slate-800 pt-4 mt-2">
                    <Button type="button" variant="ghost" onClick={onClose} className="text-slate-400">
                        Cancel
                    </Button>
                    <Button type="button" onClick={handleSave} className="bg-white text-slate-950 hover:bg-slate-200 font-semibold px-6">
                        Save
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
