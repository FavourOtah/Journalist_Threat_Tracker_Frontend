'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import {
    ShieldAlert, Activity, Globe, AlertTriangle,
    BarChart3, PlusCircle, LogOut, ChevronLeft, ChevronRight, User
} from 'lucide-react';

export default function Dashboard() {
    // 1. YOUR ORIGINAL STATE SETUP
    const [threats, setThreats] = useState([]);
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [userRole, setUserRole] = useState<string | null>(null);
    const [userName, setUserName] = useState<string>(''); // Added for personalization
    const router = useRouter();
    const itemsPerPage = 15;

    useEffect(() => {
        const fetchData = async () => {
            try {
                // 1. GET IDENTITY (Source of Truth)
                const userRes = await api.get('/users/me');

                // NestJS sometimes wraps the response in a 'data' object
                const userData = userRes.data?.id ? userRes.data : userRes.data?.data;

                if (!userData) throw new Error("Could not resolve user data");

                const role = userData.role ? userData.role.toUpperCase() : null;
                setUserRole(role);
                setUserName(userData.firstName || 'Journalist');

                console.log("Verified session role:", role);

                // 2. FETCH DATA BASED ON ROLE
                // We wrap stats in a separate try/catch or use a conditional to prevent the 403 error
                const threatReq = role === 'ADMIN' ? api.get('/threats/all') : api.get('/threats/me');

                const [threatRes, statsRes] = await Promise.all([
                    threatReq,
                    // If not ADMIN, don't call stats to avoid the 403 freeze
                    role === 'ADMIN' ? api.get('/threats/stats') : Promise.resolve({ data: null })
                ]);

                // 3. SAFE DATA MAPPING
                // We check every possible path (res.data.data OR res.data)
                const threatList = threatRes.data?.data || threatRes.data || [];
                setThreats(threatList);

                const backendStats = statsRes.data?.data || statsRes.data || { totalThreats: threatList.length };
                setStats(backendStats);

                console.log("DATA LOADED: Total in DB is", backendStats.totalThreats || threatList.length);
            } catch (err: any) {
                console.error("Dashboard Sync Error:", err);
                if (err.response?.status === 401) router.push('/login');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [router]);
    // 5. YOUR ORIGINAL PAGINATION LOGIC
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentThreats = threats.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(threats.length / itemsPerPage);

    if (loading) return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white font-mono">SYSTEM INITIALIZING...</div>;

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 p-8">
            <header className="flex justify-between items-center mb-12">
                <div>
                    <h1 className="text-4xl font-extrabold text-white flex items-center gap-3">
                        <ShieldAlert className="text-red-600" size={36} /> Intelligence Feed
                    </h1>
                    <p className="text-slate-400 mt-1 uppercase tracking-widest text-xs font-bold border-l-2 border-red-600 pl-3">
                        {userRole === 'ADMIN' ? `🛡️ ADMIN TERMINAL: ${userName}` : `👤 JOURNALIST ACCESS: ${userName}`}
                    </p>
                </div>

                <div className="flex items-center gap-4">
                    <button onClick={() => router.push('/report')} className="flex items-center gap-2 bg-red-600 hover:bg-red-700 px-6 py-3 rounded-xl font-bold transition-all shadow-lg active:scale-95">
                        <PlusCircle size={20} /> Report Incident
                    </button>

                    {userRole === 'ADMIN' && (
                        <button
                            onClick={() => router.push('/admin/users')}
                            title="Personnel Directory"
                            className="bg-slate-800 p-3 rounded-xl border border-slate-700 hover:bg-blue-900/20 transition-all group"
                        >
                            <User size={20} className="text-blue-400 group-hover:text-blue-300" />
                        </button>
                    )}


                    <button onClick={async () => {
                        // Clean logout: call backend THEN clear and redirect
                        try { await api.post('/auth/logout'); } catch (e) { }
                        localStorage.clear();
                        router.push('/login');
                    }} className="bg-slate-800 p-3 rounded-xl border border-slate-700 hover:bg-red-900/20 transition-all">
                        <LogOut size={20} className="text-red-500" />
                    </button>
                </div>
            </header>

            {/* YOUR ORIGINAL ANALYTICS CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
                <StatCard
                    title={userRole === 'ADMIN' ? "Total Global Threats" : "My Personal Reports"}
                    value={userRole === 'ADMIN' ? (stats?.totalThreats ?? threats.length) : threats.length}
                    icon={<Activity className="text-blue-500" />}
                />
                <StatCard
                    title="Critical Risks"
                    value={threats.filter((t: any) => t.severity?.toLowerCase() === 'high').length}
                    icon={<AlertTriangle className="text-red-500" />}
                />
                <StatCard
                    title="System Alerts"
                    value={stats?.threatsDetectedBySystem ?? 0}
                    icon={<Globe className="text-emerald-500" />}
                />
                <StatCard
                    title="Human Reports"
                    value={stats?.threatsReportedBYuser ?? 0}
                    icon={<User className="text-amber-500" />}
                />
            </div>

            {/* YOUR ORIGINAL DATA TABLE */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
                <div className="p-6 border-b border-slate-800 bg-slate-900/80">
                    <h2 className="text-xl font-semibold">
                        {userRole === 'ADMIN' ? 'Global Database' : 'My Submission Log'} ({threats.length})
                    </h2>
                </div>
                <table className="w-full text-left">
                    <thead className="bg-slate-800/30 text-slate-400 text-xs uppercase font-bold">
                        <tr>
                            <th className="px-6 py-4">Threat Type</th>
                            <th className="px-6 py-4">Severity</th>
                            <th className="px-6 py-4">Source</th>
                            <th className="px-6 py-4 text-right">Date</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                        {currentThreats.map((threat: any) => (
                            <tr key={threat.id} className="hover:bg-slate-800/20 transition-colors">
                                <td className="px-6 py-4">
                                    <div className="font-semibold text-white uppercase text-xs">{threat.type}</div>
                                    <div className="text-[10px] text-slate-500 truncate w-64">{threat.description}</div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded-full text-[10px] font-black uppercase ${threat.severity?.toLowerCase() === 'high' ? 'bg-red-900/30 text-red-400' : 'bg-yellow-900/30 text-yellow-400'}`}>
                                        {threat.severity}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-xs font-mono">
                                    {threat.detectedBy === 'SYSTEM' ? <span className="text-blue-400 font-bold">📡 SYSTEM</span> : <span className="text-purple-400 font-bold">👤 {threat.reporter?.firstName || 'Journalist'}</span>}
                                </td>
                                <td className="px-6 py-4 text-right text-xs text-slate-500 font-mono">
                                    {new Date(threat.detectedAt || threat.createdAt).toLocaleDateString('en-GB')}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {/* YOUR ORIGINAL PAGINATION UI */}
                <div className="p-4 border-t border-slate-800 flex justify-between bg-slate-900/30 items-center">
                    <span className="text-xs text-slate-500 font-mono uppercase">Log View {currentPage} / {totalPages}</span>
                    <div className="flex gap-2">
                        <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-2 bg-slate-800 rounded-lg border border-slate-700 disabled:opacity-20"><ChevronLeft size={16} /></button>
                        <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="p-2 bg-slate-800 rounded-lg border border-slate-700 disabled:opacity-20"><ChevronRight size={16} /></button>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Keep your StatCard component exactly as it was
function StatCard({ title, value, icon }: any) {
    return (
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-lg border-t-2 border-t-transparent hover:border-t-red-600 transition-all duration-300">
            <div className="mb-4 bg-slate-800/50 w-fit p-2 rounded-lg border border-slate-700">{icon}</div>
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">{title}</p>
            <h3 className="text-3xl font-bold text-white mt-1 tabular-nums">{value}</h3>
        </div>
    );
}