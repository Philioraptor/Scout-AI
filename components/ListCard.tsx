import { List } from "@/lib/types";
import { formatDistanceToNow } from "date-fns";
import { MoreVertical, Trash2, Edit2, Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

interface ListCardProps {
    list: List;
    onDelete: (id: string) => void;
    onEdit: (id: string, newName: string) => void;
    onClick: (id: string) => void;
}

export function ListCard({ list, onDelete, onEdit, onClick }: ListCardProps) {
    return (
        <div
            className="bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-xl p-5 md:p-6 transition-all group flex flex-col h-full relative cursor-pointer group hover:shadow-lg hover:shadow-indigo-500/5"
            onClick={() => onClick(list.id)}
        >
            <div className="flex justify-between items-start mb-4">
                <div className="bg-indigo-500/10 p-3 rounded-lg ring-1 ring-indigo-500/20 group-hover:bg-indigo-500/20 group-hover:ring-indigo-500/40 transition-colors">
                    <Bookmark size={24} className="text-indigo-400 group-hover:scale-110 transition-transform" />
                </div>

                <div onClick={(e) => e.stopPropagation()}>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-white hover:bg-slate-800">
                                <MoreVertical size={16} />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-slate-900 border-slate-800 text-slate-200 w-40">
                            <DropdownMenuItem
                                onClick={(e) => {
                                    e.stopPropagation();
                                    const newName = window.prompt("Enter new list name:", list.name);
                                    if (newName && newName.trim()) {
                                        onEdit(list.id, newName.trim());
                                    }
                                }}
                                className="hover:bg-slate-800 hover:text-white cursor-pointer focus:bg-slate-800 focus:text-white"
                            >
                                <Edit2 size={14} className="mr-2 text-slate-400" /> Edit Name
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={(e) => {
                                    e.stopPropagation();
                                    if (window.confirm(`Are you sure you want to delete "${list.name}"? This action cannot be undone.`)) {
                                        onDelete(list.id);
                                    }
                                }}
                                className="text-red-400 focus:bg-red-500/10 focus:text-red-400 cursor-pointer"
                            >
                                <Trash2 size={14} className="mr-2" /> Delete List
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>

            <div className="space-y-1 mb-6 flex-1">
                <h3 className="text-xl font-bold text-slate-200 group-hover:text-indigo-400 transition-colors line-clamp-1">
                    {list.name}
                </h3>
                <p className="text-sm text-slate-500">
                    Created {formatDistanceToNow(new Date(list.createdAt))} ago
                </p>
            </div>

            <div className="flex items-center gap-2 pt-4 border-t border-slate-800/60 mt-auto">
                <span className="inline-flex items-center justify-center bg-slate-800 text-slate-300 text-xs px-2.5 py-1 rounded-full border border-slate-700 font-medium">
                    {list.companyIds.length} {list.companyIds.length === 1 ? 'company' : 'companies'}
                </span>
            </div>
        </div>
    );
}
