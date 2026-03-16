/* eslint-disable @next/next/no-img-element */
"use client"
import React, { useState } from 'react';
import { FiGithub, FiLink, FiLink2, FiRefreshCw, FiCheckCircle } from 'react-icons/fi';
import { SiGitlab, SiBitbucket } from 'react-icons/si';

interface ProviderState {
    id: string;
    name: string;
    connected: boolean;
    username?: string;
    icon: React.ReactNode;
    colorClass: string;
    bgColorClass: string;
}

export default function ProfileView() {
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState('');

    // Mock initial state for connected providers
    const [providers, setProviders] = useState<ProviderState[]>([
        {
            id: 'github',
            name: 'GitHub',
            connected: true,
            username: 'devesh-kumar',
            icon: <FiGithub className="text-4xl" />,
            colorClass: 'text-white',
            bgColorClass: 'bg-[#24292e] hover:bg-black'
        },
        {
            id: 'gitlab',
            name: 'GitLab',
            connected: false,
            icon: <SiGitlab className="text-4xl" />,
            colorClass: 'text-[#fc6d26]',
            bgColorClass: 'bg-[#fc6d26] hover:bg-[#e24d0e] text-white'
        },
        {
            id: 'bitbucket',
            name: 'Bitbucket',
            connected: false,
            icon: <SiBitbucket className="text-4xl" />,
            colorClass: 'text-[#0052cc]',
            bgColorClass: 'bg-[#0052cc] hover:bg-[#0047b3] text-white'
        }
    ]);

    const handleConnect = (id: string) => {
        // In a real application, this would redirect to the OAuth URL
        window.location.href = `http://localhost:4000/api/auth/${id}/login`;
    };

    const handleDisconnect = (id: string) => {
        setLoading(true);
        setSuccess('');
        // Simulate API call to disconnect
        setTimeout(() => {
            setProviders(providers.map(p => p.id === id ? { ...p, connected: false, username: undefined } : p));
            setSuccess(`Disconnected from ${id} successfully.`);
            setLoading(false);
        }, 1000);
    };

    const handleSyncAll = async () => {
        setLoading(true);
        setSuccess('');
        try {
            const res = await fetch('http://localhost:4000/api/repos/sync', {
                method: 'POST',
                credentials: 'include'
            });
            if (res.ok) {
                const data = await res.json();
                setSuccess(`Successfully synced ${data.synced_count} repositories across all connected platforms.`);
            } else {
                setSuccess('Failed to sync repositories.');
            }
        } catch (err) {
            console.error(err);
            setSuccess('An error occurred during sync.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto mt-4 fade-in font-sans text-slate-200 pb-12">
            <h1 className="text-3xl font-bold tracking-tight text-white mb-8">User Profile & Integrations</h1>

            {/* Profile Header */}
            <div className="bg-slate-900/50 backdrop-blur-md border border-slate-800 p-8 rounded-2xl shadow-xl flex items-center gap-6 mb-8 mt-4 relative overflow-hidden group hover:border-slate-700 transition-colors">
                <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl -mr-20 -mt-20 group-hover:bg-emerald-500/10 transition-colors"></div>
                
                <img
                    src="https://avatars.githubusercontent.com/u/10489708?v=4"
                    alt="User Avatar"
                    className="w-24 h-24 rounded-2xl ring-4 ring-slate-800 shadow-2xl relative z-10"
                />
                <div className="relative z-10">
                    <h2 className="text-2xl font-bold text-white mb-1">Devesh Kumar</h2>
                    <p className="text-slate-400 mb-3">Senior Administrator</p>
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        Enterprise Active
                    </span>
                </div>
            </div>

            {success && (
                <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 mb-8 flex items-start gap-3 fade-in relative">
                    <FiCheckCircle className="text-emerald-400 text-xl mt-0.5" />
                    <p className="text-emerald-300 font-medium">{success}</p>
                    <button 
                        onClick={() => setSuccess('')}
                        className="absolute right-4 top-4 text-emerald-500 hover:text-emerald-300 transition-colors"
                    >
                        ×
                    </button>
                </div>
            )}

            {/* Linked Accounts Section */}
            <div className="bg-slate-900/50 backdrop-blur-md border border-slate-800 p-8 rounded-2xl shadow-xl">
                <h3 className="text-xl font-bold text-white mb-2">Connected Platforms</h3>
                <p className="text-slate-400 mb-8 max-w-2xl">
                    Link your GitHub, GitLab, and Bitbucket accounts to list all repositories, manage syncing, and trigger migrations from one unified platform.
                </p>

                <div className="flex flex-col gap-6">
                    {providers.map((provider, index) => (
                        <div key={provider.id}>
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="flex items-center gap-5">
                                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-all ${
                                        provider.connected 
                                            ? 'bg-slate-800/50 shadow-inner' 
                                            : 'border border-dashed border-slate-700 opacity-60'
                                    } ${provider.colorClass}`}>
                                        {provider.icon}
                                    </div>
                                    <div>
                                        <h4 className="text-lg font-bold text-white">{provider.name}</h4>
                                        {provider.connected ? (
                                            <p className="text-sm text-slate-400">
                                                Connected as <strong className="text-white bg-slate-800 px-2 py-0.5 rounded ml-1">{provider.username}</strong>
                                            </p>
                                        ) : (
                                            <p className="text-sm text-slate-500">Not connected</p>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    {provider.connected ? (
                                        <button
                                            onClick={() => handleDisconnect(provider.id)}
                                            disabled={loading}
                                            className="flex items-center gap-2 px-4 py-2 rounded-xl text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 font-medium transition-colors w-full sm:w-auto justify-center disabled:opacity-50"
                                        >
                                            <FiLink className="rotate-45" /> Disconnect
                                        </button>
                                    ) : (
                                        <button
                                            onClick={() => handleConnect(provider.id)}
                                            disabled={loading}
                                            className={`flex items-center gap-2 px-5 py-2 rounded-xl font-medium transition-colors w-full sm:w-auto justify-center shadow-lg disabled:opacity-50 ${provider.bgColorClass}`}
                                        >
                                            <FiLink2 /> Connect
                                        </button>
                                    )}
                                </div>
                            </div>
                            
                            {index < providers.length - 1 && (
                                <div className="h-px w-full bg-slate-800 mt-6"></div>
                            )}
                        </div>
                    ))}
                </div>

                {/* Global Action */}
                <div className="mt-10 pt-8 border-t border-slate-800 flex justify-end">
                    <button
                        onClick={handleSyncAll}
                        disabled={loading}
                        className="flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-medium transition-colors border border-slate-700 disabled:opacity-50 blur-out"
                    >
                        <FiRefreshCw className={loading ? "animate-spin text-emerald-400" : "text-emerald-400"} />
                        {loading ? 'Syncing...' : 'Sync All Platforms Now'}
                    </button>
                </div>
            </div>
        </div>
    );
}

