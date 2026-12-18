import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { getUser, login, register } from '../features/auth.js';
import { FaArrowRight } from "react-icons/fa";
import { toast } from 'react-toastify';


const inputClass =
    'w-full rounded-lg border border-line bg-paper px-3 py-2.5 text-base outline-none focus:border-accent focus:ring-2 focus:ring-accent/30';

export default function Login() {
    const navigate = useNavigate();
    const [mode, setMode] = useState('login');
    const [form, setForm] = useState({ name: '', email: '', password: '' });
    const [error, setError] = useState('');

    if (getUser()) return <Navigate to="/" replace />;

    const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const onSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            await (mode === 'login' ? login(form) : register(form));
            toast.success("Success")
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || err.message);
        }
    };

    const switchMode = (next) => {
        setMode(next);
        setError('');
    };

    return (
        <div className="flex h-auto  flex-col items-center justify-center gap-6 px-4">
            <Link to="/" className="font-display text-2xl font-extrabold tracking-tight">

            </Link>

            <div className="w-full max-w-sm rounded-2xl border border-line bg-white p-6">
                <div className="mb-5 grid grid-cols-2 border-b border-line">
                    {['login', 'register'].map((m) => (
                        <button
                            key={m}
                            onClick={() => switchMode(m)}
                            className={`border-b-4 py-3 font-semibold capitalize ${mode === m ? 'border-accent text-ink' : 'border-transparent text-muted'
                                }`}
                        >
                            {m}
                        </button>
                    ))}
                </div>

                <form onSubmit={onSubmit} className="grid gap-4">
                    {mode === 'register' && (
                        <label className="grid gap-1.5 text-sm font-medium">
                            Full name
                            <input name="name" type="text" required value={form.name} onChange={onChange} className={inputClass} />
                        </label>
                    )}
                    <label className="grid gap-1.5 text-sm font-medium">
                        Email
                        <input name="email" type="email" required value={form.email} onChange={onChange} className={inputClass} />
                    </label>
                    <label className="grid gap-1.5 text-sm font-medium">
                        Password
                        <input
                            name="password"
                            type="password"
                            required
                            minLength={6}
                            value={form.password}
                            onChange={onChange}
                            className={inputClass}
                        />
                    </label>


                    <p className="min-h-5 text-sm text-red-600">{error}</p>

                    <button type="submit" className="rounded-lg bg-accent px-5 py-2.5 font-semibold text-white hover:brightness-110">
                        {mode === 'login' ? 'Login' : 'Create account'}
                    </button>
                    {mode === 'register' && (
                        <div
                            onClick={() => setMode("login")}
                            className="flex items-center gap-3  text-sm font-medium">
                            Already have an account ? Login <FaArrowRight size={14} className='text-blue-500' />
                        </div>
                    )}
                </form>
            </div>
        </div>
    );
}