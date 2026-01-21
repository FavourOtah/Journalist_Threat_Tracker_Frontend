'use client';
import { useEffect, useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import {
    ShieldAlert, ArrowLeft, Loader2,
    Filter, CheckCircle, Clock, X, Edit3, MessageSquare
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function UserThreatHistory() {
    const { id } = useParams();
    const router = useRouter();
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    // Filter States
    const [statusFilter, setStatusFilter] = useState('all');
    const [severityFilter, setSeverityFilter] = useState('all');

    // Modal States
    const [selectedThreat, setSelectedThreat] = useState<any>(null);
    const [updating, setUpdating] = useState(false);

    const fetchHistory = async () => {
        try {
            const res = await api.get(`/users/${id}`);
            setData(res.data);
        } catch (err) {
            router.push('/admin/users');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHistory();
    }, [id]);

    // 1. PERFORMANCE & LOGIC FIX: Optimized Filtering + Descending Sort
    const filteredThreats = useMemo(() => {
        if (!data?.threats) return [];

        // Sort: Newest to Oldest (Descending)
        const sorted = [...data.threats].sort((a: any, b: any) => {
            const dateA = new Date(a.detectedAt || a.createdAt).getTime();
            const dateB = new Date(b.detectedAt || b.createdAt).getTime();
            return dateB - dateA;
        });

        // Filter: Case-insensitive and trimmed
        return sorted.filter((threat: any) => {
            const tStatus = (threat.status || 'new').toLowerCase().trim();
            const tSeverity = (threat.severity || 'low').toLowerCase().trim();

            const matchesStatus = statusFilter === 'all' || tStatus === statusFilter.toLowerCase();
            const matchesSeverity = severityFilter === 'all' || tSeverity === severityFilter.toLowerCase();

            return matchesStatus && matchesSeverity;
        });
    }, [data, statusFilter, severityFilter]);

    // 2. LOGIC FIX: Instant UI Update for "Resolved" status
    const handleUpdateStatus = async (threatId: string, newStatus: string) => {
        setUpdating(true);
        try {
            // PATCH to backend
            await api.patch(`/threats/${threatId}/status`, { status: newStatus.toLowerCase() });

            // Sync local state immediately so filtering works without full refresh
            setData((prev: any) => ({
                ...prev,
                threats: prev.threats.map((t: any) =>
                    t.id === threatId ? { ...t, status: newStatus.toLowerCase() } : t
                )
            }));

            setSelectedThreat(null);
        } catch (err) {
            alert("Lifecycle update failed. Ensure backend route /threats/:id/status exists.");
        } finally {
            setUpdating(false);
        }
    };

    if (loading || !data) return (
        <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center">
            <Loader2 className="animate-spin text-red-600 mb-4" size={32} />
            <p className="text-slate-500 font-mono text-[10px] uppercase tracking-widest text-center">
                Accessing Intelligence Dossier...<br />Subject: {id}
            </p>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 p-8">
            <div className="max-w-5xl mx-auto">
                <header className="mb-10">
                    <button onClick={() => router.back()} className="flex items-center gap-2 text-slate-500 hover:text-white mb-6 text-xs font-bold uppercase tracking-widest transition-colors">
                        <ArrowLeft size={16} /> Personnel Directory
                    </button>
                    <h1 className="text-4xl font-black tracking-tighter">INCIDENT LOGS</h1>
                    <p className="text-red-600 font-mono text-xs mt-1 uppercase tracking-[0.3em]">
                        Subject: {data.firstName} {data.lastName}
                    </p>
                </header>

                {/* FILTER TOOLBAR */}
                <div className="flex flex-wrap gap-4 mb-8 bg-slate-900/50 p-4 rounded-2xl border border-slate-800 items-center shadow-xl">
                    <div className="flex items-center gap-2 mr-2">
                        <Filter size={14} className="text-slate-500" />
                        <span className="text-[10px] font-black uppercase text-slate-500">Filters</span>
                    </div>

                    {/* Status Toggle Group */}
                    <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 gap-1">
                        {['all', 'new', 'investigating', 'resolved'].map((s) => (
                            <button
                                key={s}
                                onClick={() => setStatusFilter(s)}
                                className={`px-3 py-1.5 rounded-lg text-[9px] font-bold uppercase transition-all ${statusFilter === s ? 'bg-red-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-900'
                                    }`}
                            >
                                {s}
                            </button>
                        ))}
                    </div>

                    {/* Severity Toggle Group */}
                    <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 gap-1">
                        {['all', 'high', 'medium', 'low'].map((l) => (
                            <button
                                key={l}
                                onClick={() => setSeverityFilter(l)}
                                className={`px-3 py-1.5 rounded-lg text-[9px] font-bold uppercase transition-all ${severityFilter === l ? 'bg-slate-700 text-white' : 'text-slate-500 hover:bg-slate-900'
                                    }`}
                            >
                                {l}
                            </button>
                        ))}
                    </div>
                </div>

                {/* THREAT LIST WITH LIGHTWEIGHT ANIMATIONS */}
                <div className="space-y-3">
                    <AnimatePresence mode="popLayout">
                        {filteredThreats.length > 0 ? (
                            filteredThreats.map((threat: any) => (
                                <motion.div
                                    key={threat.id}
                                    layout="position"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    transition={{ duration: 0.2 }}
                                    onClick={() => setSelectedThreat(threat)}
                                    className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex justify-between items-center group hover:border-red-600/40 cursor-pointer transition-all shadow-lg"
                                >
                                    <div className="flex gap-4 items-center">
                                        <div className={`p-3 rounded-xl ${threat.severity?.toLowerCase() === 'high'
                                                ? 'bg-red-900/20 text-red-500 border border-red-900/20'
                                                : 'bg-slate-800 text-slate-500'
                                            }`}>
                                            <ShieldAlert size={20} />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-white uppercase text-xs tracking-widest flex items-center gap-2">
                                                {threat.type}
                                                {threat.status?.toLowerCase() === 'resolved' && (
                                                    <CheckCircle size={12} className="text-emerald-500" />
                                                )}
                                            </h3>
                                            <p className="text-slate-500 text-[9px] font-mono mt-1 uppercase">
                                                Status: <span className={threat.status?.toLowerCase() === 'new' ? 'text-red-500 font-bold' : 'text-blue-400'}>
                                                    {threat.status}
                                                </span>
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right font-mono text-[9px] text-slate-500">
                                        <div className="flex items-center gap-2 justify-end mb-1">
                                            <Clock size={10} />
                                            {new Date(threat.detectedAt || threat.createdAt).toLocaleString([], {
                                                month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                                            })}
                                        </div>
                                        <p className="bg-slate-950 px-2 py-0.5 rounded border border-slate-800 inline-block">
                                            {threat.ipAddress || 'Internal Source'}
                                        </p>
                                    </div>
                                </motion.div>
                            ))
                        ) : (
                            <motion.div
                                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                className="py-20 text-center border-2 border-dashed border-slate-800 rounded-3xl"
                            >
                                <p className="text-slate-600 font-mono text-[10px] uppercase tracking-widest">
                                    No dossiers match this intelligence filter
                                </p>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* MANAGEMENT MODAL */}
                <AnimatePresence>
                    {selectedThreat && (
                        <div className="fixed inset-0 bg-slate-950/90 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                                className="bg-slate-900 border border-slate-800 p-8 rounded-[2rem] max-w-md w-full shadow-2xl"
                            >
                                <div className="flex justify-between items-center mb-6">
                                    <h2 className="text-lg font-bold text-white uppercase tracking-tighter flex items-center gap-2">
                                        <Edit3 size={18} className="text-red-600" /> Update Incident
                                    </h2>
                                    <button onClick={() => setSelectedThreat(null)} className="text-slate-500 hover:text-white transition-colors">
                                        <X size={20} />
                                    </button>
                                </div>

                                <div className="space-y-4">
                                    <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-2">Change Lifecycle Status</p>
                                    <div className="grid grid-cols-2 gap-2 mb-6">
                                        {['investigating', 'resolved', 'false_positive', 'ignored'].map((s) => (
                                            <button
                                                key={s}
                                                onClick={() => handleUpdateStatus(selectedThreat.id, s)}
                                                disabled={updating}
                                                className="bg-slate-800 border border-slate-700 hover:bg-red-600 hover:text-white p-3 rounded-xl text-[9px] font-black uppercase transition-all disabled:opacity-50"
                                            >
                                                {s.replace('_', ' ')}
                                            </button>
                                        ))}
                                    </div>
                                    <div className="p-4 bg-slate-950 rounded-xl border border-slate-800">
                                        <p className="text-[8px] text-slate-600 font-mono text-center uppercase tracking-widest mb-1">Incident Reference</p>
                                        <p className="text-[10px] text-slate-400 font-mono text-center truncate">{selectedThreat.id}</p>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}