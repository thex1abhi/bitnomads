

import React from "react";
import { useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { getUser, logout } from "../features/auth";
import { useRef } from "react";
import { useEffect } from "react";
import { toast } from "react-toastify";
import { FiMenu, FiX } from "react-icons/fi";


function AuthButton({ user, onLogout }) {
    const [open, setOpen] = useState(false);
    const navigate = useNavigate();
    const ref = useRef(null);

    useEffect(() => {
        const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
        document.addEventListener('mousedown', close);
        return () => document.removeEventListener('mousedown', close);
    }, []);

    if (!user) {
        return (
            <Link to="/login" className="rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110">
                Login
            </Link>
        );
    }

    return (
        <div ref={ref} className="relative">
            <button
                type="button"
                onClick={() => setOpen(!open)}
                className="flex items-center gap-2 rounded-full border border-line bg-white py-1 pl-1 pr-3 text-sm font-semibold"
            >
                <span className="grid h-8 w-8 place-items-center rounded-full bg-accent font-bold text-white">
                    {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="hidden cursor-pointer max-w-32 truncate sm:block">{user.name}</span>
            </button>



            {open && (
                <div className="absolute cursor-pointer right-0 top-full z-20 mt-2 flex w-64 flex-col rounded-xl border border-line bg-white p-4 shadow-lg">
                    <div className="flex flex-col border-b border-line pb-3">
                        <strong className="text-base font-semibold text-gray-900">{user.name}</strong>
                        <span className="break-all text-sm text-muted">{user.email}</span>
                    </div>

                    <div className="py-2">
                        {user.isProfileComplete ? (
                            <div
                                onClick={() => navigate("/update-profile")}
                                className="cursor-pointer rounded-lg px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100">
                                View Profile
                            </div>
                        ) : (
                            <button
                                onClick={() => navigate("/update-profile")}
                                className="cursor-pointer rounded-lg bg-amber-50 px-3 py-2 text-sm font-medium text-amber-700 transition hover:bg-amber-100">
                                Complete your profile
                            </button>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={onLogout}
                        className="rounded-lg cursor-pointer bg-red-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-600"
                    >
                        Logout
                    </button>
                </div>
            )}
        </div>
    );
}

function Navbar() {
    const [user, setUser] = useState(getUser);
    const [mobileOpen, setMobileOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const navLinkClass = ({ isActive }) =>
        `rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
            isActive
                ? "bg-accent text-white"
                : "text-muted hover:bg-white hover:text-ink"
        }`;

    useEffect(() => {
        setUser(getUser());
        setMobileOpen(false);
    }, [location.pathname]);

    const handleLogout = () => {
        logout();
        toast.success("Logout Success")
        navigate("/")
        setUser(null);
    };
    return (
        <header className="relative sticky top-0 z-10 h-[72px] border-b border-line bg-paper/95 backdrop-blur">
            <div className="mx-auto flex h-full w-full max-w-7xl items-center justify-between px-4 sm:px-10 lg:px-12">
                <Link to="/" className="font-display text-xl font-extrabold tracking-tight sm:text-2xl">
                    SkillScape
                </Link>
                <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
                    <NavLink to="/" end className={navLinkClass}>Home</NavLink>
                    <NavLink to="/chat" className={navLinkClass}>Chat</NavLink>
                    <NavLink to="/dashboard" className={navLinkClass}>Dashboard</NavLink>
                </nav>
                <div className="flex items-center gap-2">
                    <AuthButton className="cursor-pointer" user={user} onLogout={handleLogout} />
                    <button
                        type="button"
                        onClick={() => setMobileOpen((open) => !open)}
                        className="grid h-10 w-10 place-items-center rounded-lg border border-line bg-white text-ink md:hidden"
                        aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
                        aria-expanded={mobileOpen}
                        aria-controls="mobile-navigation"
                    >
                        {mobileOpen ? <FiX size={20} /> : <FiMenu size={20} />}
                    </button>
                </div>
            </div>
            {mobileOpen && (
                <nav
                    id="mobile-navigation"
                    className="absolute left-4 right-4 top-[64px] z-20 flex flex-col gap-1 rounded-xl border border-line bg-white p-2 shadow-lg md:hidden"
                    aria-label="Mobile navigation"
                >
                    <NavLink to="/" end className={navLinkClass}>Home</NavLink>
                    <NavLink to="/chat" className={navLinkClass}>Chat</NavLink>
                    <NavLink to="/dashboard" className={navLinkClass}>Dashboard</NavLink>
                </nav>
            )}
        </header>
    )
}

export default Navbar;
