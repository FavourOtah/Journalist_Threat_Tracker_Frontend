'use client';
import { useEffect, useState, useCallback } from 'react';
import { api } from '@/lib/api';
import { useRouter } from 'next/navigation';
import {
    Users,
    ShieldCheck,
    UserCog,
    ArrowLeft,
    Search,
    Mail,
    Calendar,
    Loader2,
    Fingerprint,
    ShieldAlert // ADDED THIS IMPORT
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function UserManagement() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const router = useRouter();

    const fetchUsers = useCallback(async () => {
        try {
            const res = await api.get('/users');
            const userData = res.data?.data || res.data || [];
            setUsers(userData);
        } catch (err: any) {
            console.error("Security Block:", err.response?.status);
            router.replace('/dashboard');
        } finally {
            setLoading(false);
        }
    }, [router]);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const filteredUsers = users.filter((user: any) => {
        const query = searchQuery.toLowerCase();
        return (
            user.email?.toLowerCase().includes(query) ||
            user.firstName?.toLowerCase().includes(query) ||
            user.lastName?.toLowerCase().includes(query)
        );
    });

    if (loading) return (
        <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center">
            <Loader2 className="animate-spin text-red-600 mb-4" size={32} />
            <p className="text-slate-500 font-mono text-[10px] uppercase tracking-[0.2em]">Authenticating Terminal...</p>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 p-8">
            <div className="max-w-6xl mx-auto">
                {/* Header Section */}
                <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => router.push('/dashboard')}
                            className="p-2 bg-slate-900 border border-slate-800 hover:border-red-600 rounded-xl transition-all"
                        >
                            <ArrowLeft size={20} />
                        </button>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tighter flex items-center gap-3">
                                <Users className="text-red-600" /> Personnel Directory
                            </h1>
                            <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mt-1">
                                Secure Intelligence Database
                            </p>
                        </div>
                    </div>

                    <div className="relative w-full md:w-80">
                        <Search className="absolute left-3 top-2.5 text-slate-500" size={18} />
                        <input
                            type="text"
                            placeholder="Search Dossiers..."
                            className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 outline-none focus:ring-1 focus:ring-red-600 transition-all text-sm"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </header>

                {/* User Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredUsers.map((user: any) => (
                        <motion.div
                            key={user.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl hover:border-red-900/40 transition-all group"
                        >
                            <div className="flex justify-between items-start mb-6">
                                <div className="p-3 bg-slate-800/50 rounded-2xl group-hover:bg-red-600/10 transition-colors">
                                    <UserCog size={20} className="text-slate-400 group-hover:text-red-500" />
                                </div>
                                <span className={`text-[9px] font-black px-2 py-1 rounded border uppercase ${user.role === 'ADMIN' ? 'border-red-900 text-red-500 bg-red-950/20' : 'border-blue-900 text-blue-400 bg-blue-950/20'
                                    }`}>
                                    {user.role}
                                </span>
                            </div>

                            <h3 className="text-lg font-bold text-white mb-1 truncate">
                                {user.firstName} {user.lastName}
                            </h3>
                            <p className="text-xs text-slate-500 mb-6 truncate">{user.email}</p>

                            <div className="pt-6 border-t border-slate-800/50 flex gap-2">
                                {/* ACTION 1: Individual Access/Delete */}
                                <button
                                    onClick={() => user.id && router.push(`/admin/users/${user.id}`)}
                                    title="Modify Access / Delete"
                                    className="p-3 bg-slate-800 hover:bg-red-600 rounded-2xl transition-all text-slate-400 hover:text-white"
                                >
                                    <Fingerprint size={18} />
                                </button>

                                {/* ACTION 2: Threat History */}
                                <button
                                    onClick={() => user.id && router.push(`/admin/threats/user/${user.id}`)}
                                    title="View Threat Intelligence Reports"
                                    className="flex-1 bg-slate-800 hover:bg-blue-900/40 border border-transparent hover:border-blue-500/30 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 text-blue-400"
                                >
                                    <ShieldAlert size={16} />
                                    History
                                </button>

                                {/* STATS: Report Count */}
                                <div className="px-3 py-2.5 bg-slate-800/30 rounded-2xl border border-slate-800 flex flex-col items-center justify-center min-w-[50px]">
                                    <span className="text-[7px] text-slate-500 font-bold uppercase">Logs</span>
                                    <span className="text-xs font-bold text-white mt-0.5">
                                        {user._count?.threats || 0}
                                    </span>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
}