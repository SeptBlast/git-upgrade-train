"use client"
import React from 'react';
import { FiGithub } from 'react-icons/fi';
import { SiGitlab, SiBitbucket } from 'react-icons/si';

export default function Login() {
    const handleLogin = (provider: string) => {
        if (provider === 'github') {
            window.location.href = 'http://localhost:4000/api/auth/github/login';
        } else {
            alert(`${provider} login not yet configured in backend`);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 selection:bg-emerald-500/30 font-sans">
            <div className="w-full max-w-md">
                <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 sm:p-10 shadow-2xl relative overflow-hidden group">
                    {/* Decorative glow */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -mr-20 -mt-20 group-hover:bg-emerald-500/20 transition-colors duration-500"></div>
                    
                    <div className="relative z-10">
                        <div className="text-center mb-10">
                            <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Platform UI</h1>
                            <p className="text-slate-400">
                                Sign in to access your enterprise repositories, branch rules, and manage migrations.
                            </p>
                        </div>

                        <div className="space-y-4">
                            <button
                                onClick={() => handleLogin('github')}
                                className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-[#24292e] hover:bg-black text-white rounded-xl font-medium transition-all shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-95 border border-slate-700/50"
                            >
                                <FiGithub className="text-xl" /> Continue with GitHub
                            </button>

                            <button
                                onClick={() => handleLogin('bitbucket')}
                                className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-[#0052CC] hover:bg-[#0047b3] text-white rounded-xl font-medium transition-all shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-95 border border-[#0052cc]"
                            >
                                <SiBitbucket className="text-xl" /> Continue with Bitbucket
                            </button>

                            <button
                                onClick={() => handleLogin('gitlab')}
                                className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-[#fc6d26] hover:bg-[#e24d0e] text-white rounded-xl font-medium transition-all shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-95 border border-[#fc6d26]"
                            >
                                <SiGitlab className="text-xl" /> Continue with GitLab
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

