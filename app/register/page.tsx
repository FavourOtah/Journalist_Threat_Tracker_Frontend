'use client';
import { useState } from 'react';
import { authApi } from '@/lib/api';
import { useRouter } from 'next/navigation';
import { UserPlus, ShieldCheck } from 'lucide-react';

export default function RegisterPage() {
    const [formData, setFormData] = useState({
        firstname: '',
        lastname: '',
        email: '',
        password: ''
    });
    const router = useRouter();

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            // Connects to your NestJS auth/signup endpoint
            await authApi.signup(formData);
            router.push('/login');
        } catch (err) {
            alert("Registration failed. Please try again.");
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4">
            <div className="w-full max-w-lg bg-slate-900 border border-slate-800 p-8 rounded-2xl">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold flex items-center justify-center gap-2">
                        <ShieldCheck className="text-red-600" /> Join the Network
                    </h1>
                </div>

                <form onSubmit={handleRegister} className="grid grid-cols-2 gap-4">
                    <input
                        className="bg-slate-800 p-3 rounded-lg border border-slate-700"
                        placeholder="First Name"
                        onChange={e => setFormData({ ...formData, firstname: e.target.value })}
                    />
                    <input
                        className="bg-slate-800 p-3 rounded-lg border border-slate-700"
                        placeholder="Last Name"
                        onChange={e => setFormData({ ...formData, lastname: e.target.value })}
                    />
                    <input
                        className="col-span-2 bg-slate-800 p-3 rounded-lg border border-slate-700"
                        placeholder="Email"
                        type="email"
                        onChange={e => setFormData({ ...formData, email: e.target.value })}
                    />
                    <input
                        className="col-span-2 bg-slate-800 p-3 rounded-lg border border-slate-700"
                        placeholder="Password (Min 6 chars)"
                        type="password"
                        onChange={e => setFormData({ ...formData, password: e.target.value })}
                    />
                    <button className="col-span-2 bg-red-600 py-3 rounded-lg font-bold mt-4 hover:bg-red-700">
                        Create Account
                    </button>
                </form>
            </div>
        </div>
    );
}