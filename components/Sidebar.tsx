"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, ListTodo, Bookmark } from "lucide-react";
import { motion } from "framer-motion";

export function Sidebar() {
    const pathname = usePathname();

    const navItems = [
        { href: "/companies", icon: Building2, label: "Companies" },
        { href: "/lists", icon: ListTodo, label: "Lists" },
        { href: "/saved", icon: Bookmark, label: "Saved Searches" },
    ];

    return (
        <aside className="fixed bottom-0 w-full h-16 md:relative md:w-60 md:h-screen bg-slate-900 border-t md:border-t-0 md:border-r border-slate-800 flex md:flex-col justify-between z-50 overflow-hidden">
            <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-indigo-500/10 to-transparent pointer-events-none" />
            <div className="hidden md:block p-6">
                <h1 className="text-2xl font-bold tracking-tight text-white mb-8">ScoutAI</h1>
                <nav className="space-y-2 relative">
                    {navItems.map((item) => {
                        const isActive = pathname.startsWith(item.href);
                        return (
                            <Link key={item.href} href={item.href} className="relative flex items-center gap-3 px-3 py-2 rounded-md hover:bg-slate-800 transition-colors text-slate-300 hover:text-white font-medium group text-sm">
                                {isActive && (
                                    <motion.div
                                        layoutId="desktop-active-nav-indicator"
                                        className="absolute left-0 top-1 bottom-1 w-1 bg-indigo-500 rounded-r-md"
                                        initial={false}
                                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                    />
                                )}
                                <div className={`flex items-center gap-3 ${isActive ? 'text-white' : ''} ml-1`}>
                                    <item.icon size={18} className={isActive ? 'text-indigo-400' : ''} />
                                    {item.label}
                                </div>
                            </Link>
                        );
                    })}
                </nav>
            </div>

            {/* Mobile Navigation */}
            <nav className="md:hidden flex w-full h-full justify-around items-center px-2">
                {navItems.map((item) => {
                    const isActive = pathname.startsWith(item.href);
                    return (
                        <Link key={item.href} href={item.href} className={`relative flex flex-col items-center justify-center p-2 text-slate-400 hover:text-white ${isActive ? 'text-white' : ''}`}>
                            {isActive && (
                                <motion.div
                                    layoutId="mobile-active-nav-indicator"
                                    className="absolute top-0 left-1/2 -translate-x-1/2 h-1 w-8 bg-indigo-500 rounded-b-md"
                                    initial={false}
                                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                />
                            )}
                            <item.icon size={24} className={isActive ? 'text-indigo-400' : ''} />
                            <span className="text-[10px] mt-1">{item.label}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="hidden md:block p-6 text-sm text-slate-500">
                v0.1.0
            </div>
        </aside>
    );
}
