"use client"
import React, { useState } from 'react';
import { FiArrowRight, FiRefreshCw, FiCheckCircle } from 'react-icons/fi';
import { SiGithub, SiGitlab, SiBitbucket } from 'react-icons/si';

export default function MigrationsView() {
    const [sourcePlatform, setSourcePlatform] = useState('github');
    const [targetPlatform, setTargetPlatform] = useState('gitlab');
    const [sourceRepo, setSourceRepo] = useState('');
    const [targetRepo, setTargetRepo] = useState('');

    const [options, setOptions] = useState({
        branches: true,
        tags: true,
        commits: true,
        rules: false
    });

    const [migrating, setMigrating] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleMigrate = () => {
        setMigrating(true);
        setSuccess(false);
        // Simulate API call to trigger async migration worker
        setTimeout(() => {
            setMigrating(false);
            setSuccess(true);
        }, 2000);
    };

    const getPlatformIcon = (platform: string) => {
        switch (platform) {
            case 'github': return <SiGithub className="text-[#24292e] dark:text-white" />;
            case 'gitlab': return <SiGitlab className="text-[#fc6d26]" />;
            case 'bitbucket': return <SiBitbucket className="text-[#0052cc]" />;
            default: return null;
        }
    };

    return (
        <div className="max-w-7xl mx-auto h-full flex flex-col fade-in font-sans text-slate-200 pb-12">
            
            {/* Header */}
            <div className="mb-8">
                <div className="flex items-center gap-2 text-sm text-slate-400 mb-2">
                    <span className="hover:text-white cursor-pointer transition-colors">Platform</span>
                    <span>/</span>
                    <span className="text-white font-medium">Migrations</span>
                </div>
                <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Cross-Platform Migration</h1>
                <p className="text-slate-400 max-w-2xl">
                    Seamlessly mirror repositories, histories, and organizational policies between platforms.
                </p>
            </div>

            {success && (
                <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 mb-8 flex items-start gap-3 fade-in relative shadow-lg">
                    <FiCheckCircle className="text-emerald-400 text-xl mt-0.5" />
                    <div>
                        <h4 className="text-emerald-300 font-bold mb-1">Migration Queued</h4>
                        <p className="text-emerald-400/80 text-sm">Migration job successfully queued! Check the dashboard activity feed for real-time progress.</p>
                    </div>
                    <button 
                        onClick={() => setSuccess(false)}
                        className="absolute right-4 top-4 text-emerald-500 hover:text-emerald-300 transition-colors"
                    >
                        ×
                    </button>
                </div>
            )}

            <div className="bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-3xl p-8 shadow-xl">
                
                {/* Configuration Panes */}
                <div className="flex flex-col md:flex-row gap-8 items-start relative">
                    
                    {/* LEFT PANE: Source */}
                    <div className="flex-1 w-full bg-slate-950/50 border border-slate-800 p-6 rounded-2xl">
                        <h3 className="text-lg font-bold text-emerald-400 mb-6 flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-emerald-400/20 text-emerald-400 flex items-center justify-center text-xs">1</span> 
                            Source Configuration
                        </h3>

                        <div className="space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-2">Source Platform</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-lg">
                                        {getPlatformIcon(sourcePlatform)}
                                    </div>
                                    <select
                                        value={sourcePlatform}
                                        onChange={(e) => setSourcePlatform(e.target.value)}
                                        className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 appearance-none transition-colors"
                                    >
                                        <option value="github">GitHub Workspace</option>
                                        <option value="gitlab">GitLab Group</option>
                                        <option value="bitbucket">Bitbucket Project</option>
                                    </select>
                                    <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-slate-500">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-2">Source Repository Name</label>
                                <input
                                    type="text"
                                    value={sourceRepo}
                                    onChange={(e) => setSourceRepo(e.target.value)}
                                    placeholder="e.g. org/repo"
                                    className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 placeholder-slate-600 transition-colors"
                                />
                            </div>
                        </div>
                    </div>

                    {/* MIDDLE PANE: Arrow */}
                    <div className="hidden md:flex flex-col items-center justify-center self-stretch w-16">
                        <div className="w-px h-full bg-slate-800 absolute left-1/2 -ml-px -z-10"></div>
                        <div className="w-14 h-14 rounded-full bg-slate-900 border-4 border-slate-950 flex items-center justify-center text-slate-400 shadow-xl z-10">
                            <FiArrowRight className="text-2xl" />
                        </div>
                    </div>

                    {/* Mobile Arrow */}
                    <div className="flex justify-center w-full md:hidden my-2">
                        <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center text-slate-400">
                            <FiArrowRight className="text-xl rotate-90" />
                        </div>
                    </div>

                    {/* RIGHT PANE: Destination */}
                    <div className="flex-1 w-full bg-slate-950/50 border border-slate-800 p-6 rounded-2xl">
                        <h3 className="text-lg font-bold text-indigo-400 mb-6 flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-indigo-400/20 text-indigo-400 flex items-center justify-center text-xs">2</span>
                            Destination Configuration
                        </h3>

                        <div className="space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-2">Target Platform</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-lg">
                                        {getPlatformIcon(targetPlatform)}
                                    </div>
                                    <select
                                        value={targetPlatform}
                                        onChange={(e) => setTargetPlatform(e.target.value)}
                                        className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 appearance-none transition-colors"
                                    >
                                        <option value="github">GitHub Workspace</option>
                                        <option value="gitlab">GitLab Group</option>
                                        <option value="bitbucket">Bitbucket Project</option>
                                    </select>
                                    <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-slate-500">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-2">Target Repository Name</label>
                                <input
                                    type="text"
                                    value={targetRepo}
                                    onChange={(e) => setTargetRepo(e.target.value)}
                                    placeholder="e.g. new-org/mirrored-repo"
                                    className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 placeholder-slate-600 transition-colors"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="h-px bg-slate-800 w-full my-10"></div>

                {/* METADATA SELECTION */}
                <div>
                    <h3 className="text-lg font-bold text-white mb-2">Migration Options</h3>
                    <p className="text-slate-400 mb-6 text-sm">
                        Select the specific metadata and Git history objects to include in this migration.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {[
                            { id: 'branches', label: 'Migrate all Branches (Mirror)' },
                            { id: 'tags', label: 'Include all Release Tags' },
                            { id: 'commits', label: 'Preserve Commit History' },
                        ].map((opt) => (
                            <label key={opt.id} className="flex items-center gap-3 p-4 rounded-xl border border-slate-700 bg-slate-800/50 hover:bg-slate-800 cursor-pointer transition-colors group">
                                <div className="relative flex items-center justify-center">
                                    <input 
                                        type="checkbox" 
                                        className="peer appearance-none w-5 h-5 border-2 border-slate-500 rounded text-emerald-500 checked:bg-emerald-500 checked:border-emerald-500 focus:ring-0 focus:outline-none transition-all cursor-pointer"
                                        checked={options[opt.id as keyof typeof options]}
                                        onChange={(e) => setOptions({...options, [opt.id]: e.target.checked})}
                                    />
                                    <FiCheckCircle className="absolute inset-0 text-white opacity-0 peer-checked:opacity-100 pointer-events-none scale-0 peer-checked:scale-100 transition-all duration-200" />
                                </div>
                                <span className="text-slate-300 font-medium group-hover:text-white transition-colors">{opt.label}</span>
                            </label>
                        ))}
                        
                        <label className="flex items-center gap-3 p-4 rounded-xl border border-slate-700 bg-slate-800/50 hover:bg-slate-800 cursor-pointer transition-colors group">
                            <div className="relative flex items-center justify-center">
                                <input 
                                    type="checkbox" 
                                    className="peer appearance-none w-5 h-5 border-2 border-slate-500 rounded text-amber-500 checked:bg-amber-500 checked:border-amber-500 focus:ring-0 focus:outline-none transition-all cursor-pointer"
                                    checked={options.rules}
                                    onChange={(e) => setOptions({...options, rules: e.target.checked})}
                                />
                                <FiCheckCircle className="absolute inset-0 text-white opacity-0 peer-checked:opacity-100 pointer-events-none scale-0 peer-checked:scale-100 transition-all duration-200" />
                            </div>
                            <span className="text-slate-300 font-medium group-hover:text-white flex items-center gap-2">
                                Migrate Branch Rules 
                                <span className="text-[10px] uppercase tracking-wider font-bold bg-amber-500/20 text-amber-500 px-2 py-0.5 rounded-full border border-amber-500/20">Beta</span>
                            </span>
                        </label>
                    </div>
                </div>

                <div className="mt-10 flex justify-end">
                    <button
                        onClick={handleMigrate}
                        disabled={migrating || !sourceRepo || !targetRepo}
                        className="flex items-center gap-3 px-8 py-4 bg-emerald-500 hover:bg-emerald-400 text-slate-900 rounded-xl font-bold transition-all shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed transform"
                    >
                        <FiRefreshCw className={migrating ? "animate-spin text-xl" : "text-xl"} />
                        {migrating ? 'Initializing Migration...' : 'Start Migration'}
                    </button>
                </div>
            </div>
        </div>
    );
}

