'use client';
import { useState } from 'react';
import { threatApi } from '@/lib/api';
import { useRouter } from 'next/navigation';
import { ShieldAlert, Send, ArrowLeft, Loader2, ShieldCheck, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ReportPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [error, setError] = useState('');

    // State initialized to match your DTO requirements
    const [formData, setFormData] = useState({
        type: 'PHISHING',
        severity: 'low',
        description: '',
        encryptedInfo: 'N/A', // Required by your DTO
        metadata: ''
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (loading) return; // Prevent double submission

        setLoading(true);
        setError('');

        try {
            // Prepare payload to match CreateThreatDto exactly
            const payload = {
                ...formData,
                severity: formData.severity.toLowerCase(), // Ensure 'low', 'medium', or 'high'
                metadata: JSON.stringify({
                    reportedVia: 'Web-Dashboard',
                    browser: navigator.userAgent
                })
            };

            await threatApi.create(payload);

            // Trigger Success Modal
            setShowSuccess(true);
        } catch (err: any) {
            console.error("Submission Error:", err.response?.data);
            setError(err.response?.data?.message || 'Transmission failed. Check backend DTO validation.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 p-6 md:p-12 text-white flex items-center justify-center relative">

            {/* SUCCESS POP-UP MODAL */}
            <AnimatePresence>
                {showSuccess && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            className="bg-slate-900 border border-emerald-500/20 p-8 rounded-3xl max-w-sm w-full text-center shadow-2xl"
                        >
                            <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                                <ShieldCheck size={40} className="text-emerald-500" />
                            </div>
                            <h3 className="text-2xl font-bold mb-2">Submission Successful</h3>
                            <p className="text-slate-400 text-sm mb-8">
                                Intelligence received. The threat will be reviewed by the security team.
                            </p>
                            <button
                                onClick={() => router.push('/dashboard')}
                                className="w-full bg-emerald-600 hover:bg-emerald-700 py-3 rounded-xl font-bold transition-all active:scale-95"
                            >
                                Return to Dashboard
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* MAIN FORM */}
            <motion.div
                animate={{ opacity: showSuccess ? 0.2 : 1 }}
                className="w-full max-w-xl"
            >
                <form onSubmit={handleSubmit} className="space-y-6 bg-slate-900 p-8 rounded-2xl border border-slate-800 shadow-2xl">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-2xl font-bold text-red-500 flex items-center gap-2">
                            <ShieldAlert size={24} /> Secure Report
                        </h2>
                        <button type="button" onClick={() => router.back()} className="text-slate-500 hover:text-white transition-colors">
                            <ArrowLeft size={20} />
                        </button>
                    </div>

                    {error && (
                        <div className="bg-red-900/20 border border-red-900/50 p-4 rounded-xl flex items-center gap-3 text-red-400 text-sm">
                            <AlertCircle size={18} /> {error}
                        </div>
                    )}

                    <div>
                        <label className="block text-xs font-black uppercase text-slate-500 mb-2">Threat Category</label>
                        <select
                            className="w-full bg-slate-800 p-3 rounded-lg border border-slate-700 outline-none focus:ring-2 focus:ring-red-600"
                            value={formData.type}
                            onChange={e => setFormData({ ...formData, type: e.target.value })}
                            disabled={loading}
                        >
                            <option value="PHISHING">Phishing / Social Engineering</option>
                            <option value="MALWARE">Malware / Virus</option>
                            <option value="PHYSICAL_THREAT">Physical Threat / Harassment</option>
                            <option value="SURVEILLANCE">Digital Surveillance</option>
                            <option value="DDOS">DDoS / Network Attack</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-black uppercase text-slate-500 mb-2">Severity Level</label>
                        <select
                            className="w-full bg-slate-800 p-3 rounded-lg border border-slate-700"
                            value={formData.severity}
                            onChange={e => setFormData({ ...formData, severity: e.target.value })}
                            disabled={loading}
                        >
                            <option value="low">Low Priority</option>
                            <option value="medium">Medium Priority</option>
                            <option value="high">High Priority</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-black uppercase text-slate-500 mb-2">Description</label>
                        <textarea
                            className="w-full bg-slate-800 p-3 rounded-lg border border-slate-700 h-32 focus:ring-2 focus:ring-red-600 outline-none"
                            placeholder="Describe the incident..."
                            value={formData.description}
                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                            required
                            disabled={loading}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-red-600 hover:bg-red-700 py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 active:scale-95 disabled:bg-slate-800"
                    >
                        {loading ? <Loader2 className="animate-spin" /> : <><Send size={20} /> Transmit Intelligence</>}
                    </button>
                </form>
            </motion.div>
        </div>
    );
}