"use client"
import React, { useState, useEffect } from 'react';
import { 
    FiRefreshCw, FiShield, FiKey, FiBox, 
    FiActivity, FiCheckCircle 
} from 'react-icons/fi';

export default function Dashboard() {
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ repos: 0, rules: 0, secrets: 0, jobs: 0 });
    const [syncing, setSyncing] = useState(false);

    const fetchStats = React.useCallback(async () => {
        try {
            const res = await fetch('http://localhost:4000/api/repos', {
                credentials: 'include'
            });
            if (res.ok) {
                const data = await res.json();
                // Mocking other stats for demonstration
                setStats({ repos: data.length, rules: 12, secrets: 8, jobs: 3 });
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchStats();
    }, [fetchStats]);

    const handleGlobalSync = async () => {
        setSyncing(true);
        try {
            await fetch('http://localhost:4000/api/repos/sync', {
                method: 'POST',
                credentials: 'include'
            });
            await fetchStats();
        } catch (err) {
            console.error(err);
        } finally {
            setSyncing(false);
        }
    };

    const statCards = [
        { title: 'Total Repositories', value: stats.repos, icon: <FiRefreshCw className="text-3xl text-emerald-500" /> },
        { title: 'Active Branch Rules', value: stats.rules, icon: <FiShield className="text-3xl text-emerald-400" /> },
        { title: 'Injected Secrets', value: stats.secrets, icon: <FiKey className="text-3xl text-emerald-300" /> },
        { title: 'Migration Jobs', value: stats.jobs, icon: <FiBox className="text-3xl text-emerald-600" /> }
    ];

    if (loading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto text-slate-200 fade-in">
            {/* Header Section */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-white mb-1">Overview</h1>
                    <p className="text-slate-400">Organizational metrics and recent system activity.</p>
                </div>
                <button
                    onClick={handleGlobalSync}
                    disabled={syncing}
                    className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-xl font-medium transition-colors shadow-lg shadow-emerald-600/20 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                    <FiRefreshCw className={syncing ? 'animate-spin' : ''} />
                    {syncing ? 'Syncing...' : 'Force Global Sync'}
                </button>
            </div>

            {/* Bento Grid Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                {statCards.map((stat, i) => (
                    <div 
                        key={i} 
                        className="bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-2xl p-6 transition-all hover:border-slate-700 hover:bg-slate-900/80"
                    >
                        <div className="flex justify-between items-start mb-4">
                            <h3 className="text-sm font-medium text-slate-400 uppercase tracking-wider">{stat.title}</h3>
                            <div className="p-2 bg-slate-950 rounded-lg">{stat.icon}</div>
                        </div>
                        <div className="text-4xl font-bold text-white tracking-tight">{stat.value}</div>
                    </div>
                ))}
            </div>

            {/* Recent Activity */}
            <div className="mb-8">
                <div className="flex items-center gap-3 mb-6">
                    <FiActivity className="text-xl text-slate-400" />
                    <h2 className="text-xl font-bold text-white">Recent Activity Feed</h2>
                </div>
                <div className="bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-2xl overflow-hidden divide-y divide-slate-800/50">
                    
                    {/* Activity Item 1 */}
                    <div className="px-6 py-5 flex flex-col sm:flex-row justify-between sm:items-center gap-2 transition-colors hover:bg-slate-900/80">
                        <div className="flex items-center gap-4">
                            <div className="p-2 rounded-full bg-emerald-500/10 text-emerald-400">
                                <FiShield />
                            </div>
                            <div>
                                <p className="text-slate-300">
                                    Rule <span className="inline-flex mx-1 px-2 py-0.5 rounded-md text-xs font-medium bg-slate-800 text-emerald-400">main</span> enforced on <strong className="text-white font-medium">frontend-v2</strong>
                                </p>
                            </div>
                        </div>
                        <span className="text-sm text-slate-500 sm:ml-auto">10 minutes ago</span>
                    </div>

                    {/* Activity Item 2 */}
                    <div className="px-6 py-5 flex flex-col sm:flex-row justify-between sm:items-center gap-2 transition-colors hover:bg-slate-900/80">
                        <div className="flex items-center gap-4">
                            <div className="p-2 rounded-full bg-blue-500/10 text-blue-400">
                                <FiCheckCircle />
                            </div>
                            <div>
                                <p className="text-slate-300">
                                    Successfully synced 20 new repositories from GitHub
                                </p>
                            </div>
                        </div>
                        <span className="text-sm text-slate-500 sm:ml-auto">1 hour ago</span>
                    </div>

                    {/* Activity Item 3 */}
                    <div className="px-6 py-5 flex flex-col sm:flex-row justify-between sm:items-center gap-2 transition-colors hover:bg-slate-900/80">
                        <div className="flex items-center gap-4">
                            <div className="p-2 rounded-full bg-amber-500/10 text-amber-400">
                                <FiKey />
                            </div>
                            <div>
                                <p className="text-slate-300">
                                    Secret <span className="inline-flex mx-1 px-2 py-0.5 rounded-md text-xs font-medium bg-slate-800 text-amber-400">AWS_KEY</span> updated on <strong className="text-white font-medium">backend-api</strong>
                                </p>
                            </div>
                        </div>
                        <span className="text-sm text-slate-500 sm:ml-auto">3 hours ago</span>
                    </div>

                </div>
            </div>
        </div>
    );
}

