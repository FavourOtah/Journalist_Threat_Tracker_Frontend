'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import {
    Loader2, Shield, Trash2, ArrowLeft,
    ShieldAlert, Clock, Globe, Fingerprint, ExternalLink
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function UserDetailPage() {
    const params = useParams();
    const id = params?.id;
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);

    useEffect(() => {
        if (!id || id === 'undefined') return;

        const fetchUser = async () => {
            try {
                // Correctly calls your Controller's @Get(':id') getUserById
                const res = await api.get(`/users/${id}`);
                // res.data now includes the 'threats' array due to our backend select
                setUser(res.data);
            } catch (err) {
                router.push('/admin/users');
            } finally {
                setLoading(false);
            }
        };
        fetchUser();
    }, [id, router]);

    const handleUpdate = async () => {
        const newRole = user.role === 'ADMIN' ? 'JOURNALIST' : 'ADMIN';
        setActionLoading(true);
        try {
            await api.patch(`/users/${id}`, { role: newRole });
            setUser({ ...user, role: newRole });
        } catch (err) {
            alert("Role update failed.");
        } finally {
            setActionLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm("CRITICAL: This will permanently delete this journalist and all their reported logs. Proceed?")) return;
        setActionLoading(true);
        try {
            await api.delete(`/users/${id}`);
            router.push('/admin/users');
        } catch (err) {
            alert("Failed to delete user. They may have active dependencies.");
        } finally {
            setActionLoading(false);
        }
    };

    if (loading || !user) return (
        <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-4">
            <Loader2 className="animate-spin text-red-600" size={40} />
            <p className="text-slate-500 font-mono text-xs animate-pulse">DECRYPTING DOSSIER...</p>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 p-8">
            <div className="max-w-4xl mx-auto">
                <button onClick={() => router.push('/admin/users')} className="flex items-center gap-2 mb-8 text-slate-500 hover:text-white transition-colors">
                    <ArrowLeft size={16} /> Back to Directory
                </button>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* LEFT COLUMN: Controls */}
                    <div className="lg:col-span-1 space-y-6">
                        <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 shadow-2xl text-center">
                            <div className="w-20 h-20 bg-red-600/10 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-red-900/20">
                                <Fingerprint size={40} className="text-red-500" />
                            </div>
                            <h2 className="text-2xl font-bold">{user.firstName} {user.lastName}</h2>
                            <p className="text-red-500 font-mono text-[10px] mt-1 uppercase tracking-[0.2em]">{user.role}</p>

                            <div className="mt-8 space-y-3">
                                <button
                                    onClick={handleUpdate}
                                    disabled={actionLoading}
                                    className="w-full bg-slate-100 text-slate-950 py-3 rounded-xl font-black text-[10px] uppercase hover:bg-white transition-all flex items-center justify-center gap-2"
                                >
                                    {actionLoading ? <Loader2 size={14} className="animate-spin" /> : <Shield size={14} />}
                                    SET AS {user.role === 'ADMIN' ? 'JOURNALIST' : 'ADMIN'}
                                </button>
                                <button
                                    onClick={handleDelete}
                                    disabled={actionLoading}
                                    className="w-full bg-red-600/10 text-red-500 border border-red-900/50 py-3 rounded-xl font-black text-[10px] uppercase hover:bg-red-600 hover:text-white transition-all flex items-center justify-center gap-2"
                                >
                                    <Trash2 size={14} /> DELETE RECORD
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: Threat History */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl">
                            <div className="flex justify-between items-center mb-8">
                                <h3 className="text-lg font-bold flex items-center gap-2">
                                    <ShieldAlert className="text-red-600" size={20} /> Intelligence Logs
                                </h3>
                                <span className="bg-slate-800 text-slate-400 px-3 py-1 rounded-full text-xs font-mono">
                                    {user.threats?.length || 0} Incident(s)
                                </span>
                            </div>

                            <div className="space-y-4">
                                {user.threats && user.threats.length > 0 ? (
                                    user.threats.map((threat: any) => (
                                        <motion.div
                                            initial={{ opacity: 0, x: 20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            key={threat.id}
                                            className="p-4 bg-slate-800/40 border border-slate-800 rounded-2xl flex justify-between items-center group hover:border-slate-700 transition-all"
                                        >
                                            <div className="flex gap-4 items-center">
                                                <div className={`w-2 h-2 rounded-full ${threat.severity === 'high' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' : 'bg-yellow-500'}`} />
                                                <div>
                                                    <p className="text-xs font-black uppercase text-white tracking-wider">{threat.type}</p>
                                                    <div className="flex items-center gap-3 mt-1 text-[10px] text-slate-500 font-mono">
                                                        <span className="flex items-center gap-1"><Clock size={10} /> {new Date(threat.detectedAt).toLocaleDateString()}</span>
                                                        <span className="flex items-center gap-1"><Globe size={10} /> {threat.ipAddress || 'Unknown IP'}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <button className="opacity-0 group-hover:opacity-100 p-2 text-slate-500 hover:text-white transition-all">
                                                <ExternalLink size={14} />
                                            </button>
                                        </motion.div>
                                    ))
                                ) : (
                                    <div className="text-center py-12 border-2 border-dashed border-slate-800 rounded-2xl">
                                        <p className="text-slate-500 text-sm">No security threats reported by this subject.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}