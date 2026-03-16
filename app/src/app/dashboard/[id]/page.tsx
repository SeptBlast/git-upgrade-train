"use client"
import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { FaShieldAlt, FaKey, FaChevronLeft } from 'react-icons/fa';

interface Rule {
    ID: string;
    BranchPattern: string;
    RequireApprovals: number;
}

interface Secret {
    ID: string;
    Key: string;
    Value?: string;
}

export default function RepoSettings() {
    const params = useParams();
    const router = useRouter();
    const repoId = params.id;

    const [activeTab, setActiveTab] = useState('rules');
    const [rules, setRules] = useState<Rule[]>([]);
    const [secrets, setSecrets] = useState<Secret[]>([]);
    const [loading, setLoading] = useState(true);

    // Form states
    const [newRule, setNewRule] = useState({ pattern: '', approvals: 0 });
    const [newSecret, setNewSecret] = useState({ key: '', value: '' });

    const fetchData = React.useCallback(async () => {
        setLoading(true);
        try {
            const ep = activeTab === 'rules' ? 'rules' : 'secrets';
            const res = await fetch(`http://localhost:4000/api/repos/${repoId}/${ep}`, {
                credentials: 'include'
            });
            if (res.ok) {
                const data = await res.json();
                if (activeTab === 'rules') setRules(data);
                else setSecrets(data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [activeTab, repoId]);

    useEffect(() => {
        if (repoId) {
            fetchData();
        }
    }, [repoId, activeTab, fetchData]);

    const addRule = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch(`http://localhost:4000/api/repos/${repoId}/rules`, {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                    /* Authorization handled by cookies */
                },
                body: JSON.stringify({ branch_pattern: newRule.pattern, require_approvals: Number(newRule.approvals) })
            });
            if (res.ok) {
                setNewRule({ pattern: '', approvals: 0 });
                fetchData();
            }
        } catch (err) {
            console.error(err);
        }
    };

    const addSecret = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch(`http://localhost:4000/api/repos/${repoId}/secrets`, {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                    /* Authorization handled by cookies */
                },
                body: JSON.stringify({ key: newSecret.key, value: newSecret.value })
            });
            if (res.ok) {
                setNewSecret({ key: '', value: '' });
                fetchData();
            }
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 font-sans p-8">
            <div className="max-w-4xl mx-auto">

                {/* Header */}
                <div className="mb-8">
                    <button
                        onClick={() => router.back()}
                        className="flex items-center space-x-2 text-slate-400 hover:text-white transition-colors mb-4"
                    >
                        <FaChevronLeft className="text-sm" />
                        <span className="text-sm font-medium">Back to Dashboard</span>
                    </button>
                    <h1 className="text-3xl font-bold text-white mb-2">Repository Settings</h1>
                    <p className="text-slate-400">Manage centralized controls for Repo ID: {repoId}</p>
                </div>

                <div className="flex space-x-6 mb-8 border-b border-slate-800">
                    <button
                        onClick={() => setActiveTab('rules')}
                        className={`flex items-center space-x-2 px-4 py-3 font-medium transition-all border-b-2 ${activeTab === 'rules' ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-400 hover:text-slate-300'
                            }`}
                    >
                        <FaShieldAlt />
                        <span>Branch Rules</span>
                    </button>
                    <button
                        onClick={() => setActiveTab('secrets')}
                        className={`flex items-center space-x-2 px-4 py-3 font-medium transition-all border-b-2 ${activeTab === 'secrets' ? 'border-amber-500 text-amber-400' : 'border-transparent text-slate-400 hover:text-slate-300'
                            }`}
                    >
                        <FaKey />
                        <span>Secrets Storage</span>
                    </button>
                </div>

                {/* Content */}
                <div className="bg-slate-900 rounded-xl border border-slate-800 p-6">
                    {loading ? (
                        <div className="flex justify-center py-12">
                            <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                        </div>
                    ) : activeTab === 'rules' ? (
                        <div>
                            <h2 className="text-xl font-semibold mb-6">Branch Protection Rules</h2>
                            <form onSubmit={addRule} className="flex gap-4 mb-8">
                                <input
                                    type="text"
                                    placeholder="Branch pattern (e.g. main)"
                                    value={newRule.pattern}
                                    onChange={(e) => setNewRule({ ...newRule, pattern: e.target.value })}
                                    className="bg-slate-950 border border-slate-700 rounded-lg px-4 py-2 flex-grow focus:outline-none focus:border-blue-500"
                                    required
                                />
                                <input
                                    type="number"
                                    placeholder="Approvals needed"
                                    value={newRule.approvals}
                                    onChange={(e) => setNewRule({ ...newRule, approvals: Number(e.target.value) })}
                                    className="bg-slate-950 border border-slate-700 rounded-lg px-4 py-2 w-48 focus:outline-none focus:border-blue-500"
                                    min="0"
                                />
                                <button type="submit" className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg font-medium">Add Rule</button>
                            </form>

                            {rules.length === 0 ? (
                                <p className="text-slate-500 text-sm">No branch rules configured yet.</p>
                            ) : (
                                <div className="space-y-3">
                                    {rules.map(r => (
                                        <div key={r.ID} className="flex justify-between items-center p-4 bg-slate-950 border border-slate-800 rounded-lg">
                                            <div className="flex items-center space-x-3">
                                                <FaShieldAlt className="text-blue-500" />
                                                <span className="font-mono font-medium text-slate-200">{r.BranchPattern}</span>
                                            </div>
                                            <span className="text-sm text-slate-400">Requires {r.RequireApprovals} approvals</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    ) : (
                        <div>
                            <h2 className="text-xl font-semibold mb-6">Repository Secrets</h2>
                            <form onSubmit={addSecret} className="flex gap-4 mb-8">
                                <input
                                    type="text"
                                    placeholder="SECRET_KEY"
                                    value={newSecret.key}
                                    onChange={(e) => setNewSecret({ ...newSecret, key: e.target.value.toUpperCase().replace(/\s+/g, '_') })}
                                    className="bg-slate-950 border border-slate-700 rounded-lg px-4 py-2 w-1/3 focus:outline-none focus:border-amber-500 font-mono text-sm uppercase"
                                    required
                                />
                                <input
                                    type="password"
                                    placeholder="Secret Value"
                                    value={newSecret.value}
                                    onChange={(e) => setNewSecret({ ...newSecret, value: e.target.value })}
                                    className="bg-slate-950 border border-slate-700 rounded-lg px-4 py-2 flex-grow focus:outline-none focus:border-amber-500"
                                    required
                                />
                                <button type="submit" className="bg-amber-500 hover:bg-amber-600 text-slate-900 px-6 py-2 rounded-lg font-bold shadow-lg shadow-amber-500/20">Save Secret</button>
                            </form>

                            {secrets.length === 0 ? (
                                <p className="text-slate-500 text-sm">No secrets stored for this repository.</p>
                            ) : (
                                <div className="space-y-3">
                                    {secrets.map(s => (
                                        <div key={s.ID} className="flex justify-between items-center p-4 bg-slate-950 border border-slate-800 rounded-lg">
                                            <div className="flex items-center space-x-3">
                                                <FaKey className="text-amber-500" />
                                                <span className="font-mono font-bold text-slate-200">{s.Key}</span>
                                            </div>
                                            <span className="text-xs bg-slate-800 text-slate-400 px-2 py-1 rounded font-mono">ENCRYPTED</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
}
