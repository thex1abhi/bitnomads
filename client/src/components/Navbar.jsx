

import React from "react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { getUser, logout } from "../features/auth";
import { useRef } from "react";
import { useEffect } from "react";
import { toast } from "react-toastify";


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
    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        setUser(getUser());
    }, [location.pathname]);

    const handleLogout = () => {
        logout();
        toast.success("Logout Success")
        navigate("/")
        setUser(null);
    };
    return (
        <header className="sticky top-0 z-10 flex h-[72px] items-center justify-between border-b border-line bg-paper px-4 sm:px-10 lg:px-16">
            <Link to="/" className="font-display text-2xl font-extrabold tracking-tight">SkillScape</Link>
            <nav className="hidden gap-7 font-medium text-muted md:flex">
                <button 
                onClick={()=>navigate("/chat")}
                className="cursor-pointer hover:text-ink ">
           Chat
                </button>
              <button 
                onClick={()=>navigate("/dashboard")}
                className="cursor-pointer hover:text-ink ">
           Dashboard
                </button>
                <a href="#trendingjobs" className="hover:text-ink">Trending Jobs </a>
            </nav>
            <AuthButton className="cursor-pointer" user={user} onLogout={handleLogout} />
        </header>
    )
}

export default Navbar;
