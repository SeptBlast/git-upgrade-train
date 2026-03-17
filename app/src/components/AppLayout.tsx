/* eslint-disable @next/next/no-img-element */
"use client"
import React, { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';
import { 
    FiHome, FiGithub, FiGitlab, FiRefreshCw, 
    FiBookOpen, FiUser, FiSearch, FiMenu, FiLogOut 
} from 'react-icons/fi';
import { SiBitbucket } from 'react-icons/si';
import { FiAlertOctagon, FiClock } from 'react-icons/fi';

const menuItems = [
    { text: 'Overview', icon: <FiHome className="text-xl" />, path: '/dashboard' },
    { text: 'GitHub', icon: <FiGithub className="text-xl" />, path: '/github' },
    { text: 'Bitbucket', icon: <SiBitbucket className="text-xl" />, path: '/bitbucket' },
    { text: 'GitLab', icon: <FiGitlab className="text-xl" />, path: '/gitlab' },
    { text: 'Migrations', icon: <FiRefreshCw className="text-xl" />, path: '/migrations' },
    { text: 'Documentation', icon: <FiBookOpen className="text-xl" />, path: '/docs' },
];

function SidebarContent({ pathname, router, setMobileOpen }: { pathname: string, router: AppRouterInstance, setMobileOpen: (open: boolean) => void }) {
    return (
        <div className="flex flex-col h-full bg-slate-950 text-slate-300 border-r border-slate-800">
            {/* Logo Area */}
            <div className="h-20 flex items-center px-6 border-b border-slate-800/60">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-white font-bold shadow-lg shadow-emerald-500/20">
                        E
                    </div>
                    <span className="text-xl font-bold text-white tracking-tight">Enterprise</span>
                </div>
            </div>

            {/* User Profile Snippet */}
            <div className="px-4 py-6">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-900/50 border border-slate-800/50">
                    <img src="https://avatars.githubusercontent.com/u/10489708?v=4" alt="User" className="w-10 h-10 rounded-full ring-2 ring-slate-800" />
                    <div>
                        <p className="text-sm font-semibold text-white">Devesh Kumar</p>
                        <p className="text-xs text-slate-500">Administrator</p>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-4 space-y-1 overflow-y-auto custom-scrollbar">
                {menuItems.map((item) => {
                    const isActive = pathname.startsWith(item.path);
                    return (
                        <button
                            key={item.text}
                            onClick={() => {
                                router.push(item.path);
                                setMobileOpen(false);
                            }}
                            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 ${
                                isActive 
                                    ? 'bg-emerald-500/10 text-emerald-400 font-medium' 
                                    : 'hover:bg-slate-900 hover:text-white'
                            }`}
                        >
                            <span className={isActive ? 'text-emerald-400' : 'text-slate-400'}>
                                {item.icon}
                            </span>
                            <span className="text-sm">{item.text}</span>
                        </button>
                    );
                })}
            </nav>

            {/* Bottom Actions */}
            <div className="p-4 border-t border-slate-800">
                <button
                    onClick={() => router.push('/profile')}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-400 hover:bg-slate-900 hover:text-white transition-colors"
                >
                    <FiUser className="text-xl" />
                    <span className="text-sm">User Settings</span>
                </button>
            </div>
        </div>
    );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [systemConfigError, setSystemConfigError] = useState(false);

    // Global fetch interceptor for System Integrity check (402)
    React.useEffect(() => {
        const originalFetch = window.fetch;
        window.fetch = async (...args) => {
            const response = await originalFetch(...args);
            if (response.status === 402) {
                setSystemConfigError(true);
            }
            return response;
        };

        return () => {
            window.fetch = originalFetch;
        };
    }, []);

    // Skip layout for login screen
    if (pathname === '/login') {
        return <>{children}</>;
    }

    return (
        <div className="flex h-screen bg-slate-950 font-sans overflow-hidden">
            {/* Mobile Sidebar Overlay */}
            {mobileOpen && (
                <div 
                    className="fixed inset-0 z-40 bg-black/80 backdrop-blur-sm lg:hidden transition-opacity" 
                    onClick={() => setMobileOpen(false)}
                />
            )}

            {/* Sidebar (Mobile & Desktop) */}
            <aside 
                className={`fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:flex-shrink-0 ${
                    mobileOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                <SidebarContent pathname={pathname} router={router} setMobileOpen={setMobileOpen} />
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {/* Top Navbar */}
                <header className="h-20 flex-shrink-0 flex items-center justify-between px-4 sm:px-6 lg:px-8 border-b border-slate-800 bg-slate-950/80 backdrop-blur-md z-30">
                    <div className="flex items-center gap-4 flex-1">
                        <button
                            onClick={() => setMobileOpen(true)}
                            className="p-2 -ml-2 text-slate-400 hover:text-white lg:hidden"
                        >
                            <FiMenu className="text-2xl" />
                        </button>

                        {/* Search Bar */}
                        <div className="hidden sm:flex max-w-md w-full relative group">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500 group-focus-within:text-emerald-500 transition-colors">
                                <FiSearch />
                            </div>
                            <input 
                                type="text" 
                                placeholder="Search repositories, deployments, or settings..." 
                                className="block w-full pl-10 pr-3 py-2 border border-slate-800 rounded-xl leading-5 bg-slate-900/50 text-slate-300 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-slate-900 transition-all sm:text-sm"
                            />
                        </div>
                    </div>

                    {/* Right side actions */}
                    <div className="flex items-center gap-4 relative">
                        <button 
                            onClick={() => setUserMenuOpen(!userMenuOpen)}
                            className="flex items-center gap-2 focus:outline-none"
                        >
                            <img src="https://avatars.githubusercontent.com/u/10489708?v=4" alt="User" className="w-9 h-9 rounded-full ring-2 ring-transparent hover:ring-emerald-500 transition-all cursor-pointer object-cover" />
                        </button>

                        {/* Dropdown Menu */}
                        {userMenuOpen && (
                            <div className="absolute right-0 top-12 w-48 rounded-xl bg-slate-800 border border-slate-700 shadow-2xl py-1 z-50">
                                <button onClick={() => { setUserMenuOpen(false); router.push('/profile'); }} className="flex items-center gap-2 w-full px-4 py-2 text-sm text-slate-300 hover:bg-slate-700 hover:text-white">
                                    <FiUser /> Profile
                                </button>
                                <button onClick={() => { setUserMenuOpen(false); router.push('/login'); }} className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-400 hover:bg-slate-700 hover:text-red-300">
                                    <FiLogOut /> Sign out
                                </button>
                            </div>
                        )}
                    </div>
                </header>

                {/* Main scrollable area */}
                <main className="flex-1 overflow-y-auto bg-slate-950 p-4 sm:p-6 lg:p-8 custom-scrollbar">
                    {children}
                </main>
            </div>

            {/* System Integrity Guardrail Overlay */}
            {systemConfigError && (
                <div className="fixed inset-0 z-[100] bg-slate-950 flex items-center justify-center p-6 text-center animate-in fade-in duration-500">
                    <div className="max-w-md w-full space-y-8 p-10 bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl relative overflow-hidden text-slate-100">
                        {/* Background subtle pulse */}
                        <div className="absolute top-0 left-0 w-full h-1 bg-amber-500 animate-pulse"></div>
                        
                        <div className="flex flex-col items-center">
                            <div className="w-20 h-20 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500 mb-6 border border-amber-500/20">
                                <FiAlertOctagon className="text-4xl" />
                            </div>
                            
                            <h2 className="text-3xl font-bold mb-2">System Config Error</h2>
                            <p className="text-slate-400 mb-8 leading-relaxed">
                                Access to core enterprise features is currently restricted. The system has detected a missing <b>Environment Release Key (Phase II)</b>. Please contact your system provider to complete the configuration setup.
                            </p>

                            <div className="flex items-center gap-3 px-4 py-3 bg-slate-800/50 rounded-xl border border-slate-700 w-full justify-center mb-8">
                                <FiClock className="text-amber-500" />
                                <span className="text-sm font-medium text-slate-300">Awaiting provider validation</span>
                            </div>

                            <p className="text-xs text-slate-500 mb-6 italic">
                                Configuration status: <code className="bg-slate-800 px-1 rounded text-rose-400 font-bold uppercase tracking-widest">Incomplete</code>
                            </p>

                            <button 
                                onClick={() => window.location.reload()}
                                className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl transition-all shadow-lg shadow-emerald-600/20 active:scale-95"
                            >
                                Validate Configuration
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

