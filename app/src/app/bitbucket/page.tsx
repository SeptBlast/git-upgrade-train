"use client"
import React, { useState, useEffect } from 'react';
import { 
    FiRefreshCw, FiMoreVertical, FiSettings, FiExternalLink, 
    FiLock, FiUnlock, FiShield, FiKey, FiTag, FiUsers, FiX,
    FiSearch 
} from 'react-icons/fi';
import { SiBitbucket } from 'react-icons/si';

interface Repository {
    ID: string;
    id: string;
    FullName: string;
    owner: string;
    name: string;
    Platform: string;
    URL: string;
    IsPrivate: boolean;
}

export default function BitbucketPlatformView() {
    const [loading, setLoading] = useState(true);
    const [syncing, setSyncing] = useState(false);
    const [rows, setRows] = useState<Repository[]>([]);
    const [hasAttemptedSync, setHasAttemptedSync] = useState(false);
    const [isConnected, setIsConnected] = useState(true); // Assume connected initially
    const [totalCount, setTotalCount] = useState(0);

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [searchQuery, setSearchQuery] = useState('');

    // Dialog state
    const [openDialog, setOpenDialog] = useState(false);
    const [selectedRepo, setSelectedRepo] = useState<Repository | null>(null);
    const [tabValue, setTabValue] = useState(0);

    // Menu state
    const [menuOpenId, setMenuOpenId] = useState<string | null>(null);

    const fetchRepos = React.useCallback(async () => {
        setLoading(true);
        try {
            const queryParams = new URLSearchParams({
                platform: 'bitbucket',
                search: searchQuery,
                page: currentPage.toString(),
                page_size: pageSize.toString()
            });

            const res = await fetch(`http://localhost:4000/api/repos?${queryParams}`, {
                credentials: 'include'
            });
            if (res.ok) {
                const result = await res.json();
                const bitbucketRepos = result.data;
                setTotalCount(result.metadata.total);

                if (bitbucketRepos.length === 0 && searchQuery === '' && currentPage === 1 && !hasAttemptedSync) {
                    setHasAttemptedSync(true);
                    await handleSync(true);
                    return;
                }

                if (bitbucketRepos.length > 0) {
                    setIsConnected(true);
                }

                const mapped = bitbucketRepos.map((r: Repository) => ({
                    ...r,
                    id: r.ID,
                    owner: r.FullName.split('/')[0],
                    name: r.FullName.split('/')[1]
                }));
                setRows(mapped);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [hasAttemptedSync, searchQuery, currentPage, pageSize]);

    useEffect(() => {
        fetchRepos();
    }, [fetchRepos]);

    const handleSync = async (isAuto = false) => {
        if (!isAuto) setSyncing(true);
        try {
            const syncRes = await fetch('http://localhost:4000/api/repos/sync', {
                method: 'POST',
                credentials: 'include'
            });

            if (syncRes.status === 400) {
                // Likely no platform connected
                setIsConnected(false);
                return;
            }
            
            setIsConnected(true);
            const res = await fetch('http://localhost:4000/api/repos', {
                credentials: 'include'
            });
            if (res.ok) {
                const data = await res.json();
                const bitbucketRepos = data.filter((r: Repository) => r.Platform === 'bitbucket');
                const mapped = bitbucketRepos.map((r: Repository) => ({
                    ...r,
                    id: r.ID,
                    owner: r.FullName.split('/')[0],
                    name: r.FullName.split('/')[1]
                }));
                mapped.sort((a: Repository, b: Repository) => a.owner.localeCompare(b.owner));
                setRows(mapped);
            }
        } catch (err) {
            console.error("Sync failed", err);
        } finally {
            if (!isAuto) setSyncing(false);
            setLoading(false);
        }
    };

    const toggleMenu = (id: string) => {
        setMenuOpenId(menuOpenId === id ? null : id);
    };

    const openRepoDetails = (repo: Repository) => {
        setSelectedRepo(repo);
        setTabValue(0);
        setOpenDialog(true);
        setMenuOpenId(null);
    };

    // Close menu when clicking outside
    const handleTableClick = () => {
        if (menuOpenId) setMenuOpenId(null);
    };

    // Pagination calculations
    const totalPages = Math.ceil(totalCount / pageSize);
    const paginatedRows = rows; // Already paginated by API

    const handlePageChange = (newPage: number) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setCurrentPage(newPage);
        }
    };

    return (
        <div className="max-w-7xl mx-auto h-full flex flex-col fade-in font-sans text-slate-200" onClick={handleTableClick}>
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                <div>
                    <div className="flex items-center gap-2 text-sm text-slate-400 mb-2">
                        <span className="hover:text-white cursor-pointer transition-colors">Platforms</span>
                        <span>/</span>
                        <span className="text-white font-medium flex items-center gap-2"><SiBitbucket className="text-[#0052CC]" /> Bitbucket</span>
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight text-white mb-1">Bitbucket Repositories</h1>
                </div>
                <button
                    onClick={() => handleSync(false)}
                    disabled={syncing || loading}
                    className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-xl font-medium transition-colors shadow-lg shadow-emerald-600/20 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                    <FiRefreshCw className={syncing || loading ? "animate-spin" : ""} />
                    {syncing ? 'Syncing...' : 'Sync Bitbucket'}
                </button>
            </div>

            {/* Search and Filters Strip */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="relative flex-1 group">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500 group-focus-within:text-emerald-500 transition-colors">
                        <FiSearch />
                    </div>
                    <input 
                        type="text" 
                        placeholder="Search by name, owner, or URL..." 
                        value={searchQuery}
                        onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                        className="block w-full pl-10 pr-3 py-2.5 border border-slate-800 rounded-xl leading-5 bg-slate-900/50 text-slate-300 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all sm:text-sm"
                    />
                    {searchQuery && (
                        <button 
                            onClick={() => setSearchQuery('')}
                            className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-white transition-colors"
                        >
                            <FiX />
                        </button>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500 uppercase font-bold tracking-wider">Show:</span>
                    <select className="bg-slate-900 border border-slate-800 text-slate-300 text-sm rounded-xl px-4 py-2 focus:outline-none focus:ring-1 focus:ring-emerald-500">
                        <option>All Repositories</option>
                        <option>Private Only</option>
                        <option>Public Only</option>
                    </select>
                </div>
            </div>

            {/* Data Table */}
            <div className="bg-slate-900/50 backdrop-blur-md flex-1 rounded-2xl border border-slate-800 overflow-hidden flex flex-col shadow-xl">
                {loading && rows.length === 0 ? (
                    <div className="flex-1 flex items-center justify-center">
                        <div className="w-10 h-10 border-4 border-[#0052CC] border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : (
                    <div className="overflow-x-auto flex-1 custom-scrollbar">
                        <table className="w-full text-left border-collapse">
                            <thead className="sticky top-0 z-20 bg-slate-800 shadow-sm">
                                <tr className="text-slate-300 text-sm tracking-wider uppercase border-b border-slate-700/50">
                                    <th className="px-6 py-4 font-semibold">Organization / Owner</th>
                                    <th className="px-6 py-4 font-semibold">Repository Name</th>
                                    <th className="px-6 py-4 font-semibold">Visibility</th>
                                    <th className="px-6 py-4 font-semibold">Remote URL</th>
                                    <th className="px-6 py-4 font-semibold text-center rounded-tr-2xl w-24">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/50">
                                {paginatedRows.map((row) => (
                                    <tr key={row.id} className="hover:bg-slate-800/30 transition-colors group">
                                        <td className="px-6 py-4 text-sm text-slate-300">
                                            {row.owner}
                                        </td>
                                        <td className="px-6 py-4 font-bold text-[#0052CC] cursor-pointer hover:underline" onClick={() => openRepoDetails(row)}>
                                            {row.name}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                {row.IsPrivate ? (
                                                    <><FiLock className="text-rose-400" /> <span className="text-sm text-slate-300">Private</span></>
                                                ) : (
                                                    <><FiUnlock className="text-[#0052CC]" /> <span className="text-sm text-slate-300">Public</span></>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm font-mono text-slate-400 truncate max-w-[250px]">
                                            {row.URL}
                                        </td>
                                        <td className="px-6 py-4 text-center relative">
                                            <button 
                                                className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-700 transition-colors"
                                                onClick={(e) => { e.stopPropagation(); toggleMenu(row.id); }}
                                            >
                                                <FiMoreVertical />
                                            </button>
                                            
                                            {menuOpenId === row.id && (
                                                <div className="absolute right-8 top-10 w-48 bg-slate-800 border border-slate-700 shadow-2xl rounded-xl z-10 py-1 text-left">
                                                    <button 
                                                        className="w-full px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-700 hover:text-white flex items-center gap-3 transition-colors"
                                                        onClick={(e) => { e.stopPropagation(); openRepoDetails(row); }}
                                                    >
                                                        <FiSettings className="text-slate-400" /> Manage Settings
                                                    </button>
                                                    <button 
                                                        className="w-full px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-700 hover:text-white flex items-center gap-3 transition-colors"
                                                        onClick={(e) => { e.stopPropagation(); setMenuOpenId(null); window.open(row.URL); }}
                                                    >
                                                        <FiExternalLink className="text-slate-400" /> Open in Bitbucket
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                {rows.length === 0 && !loading && (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                                            {isConnected ? (
                                                "No repositories found. Try syncing."
                                            ) : (
                                                <div className="flex flex-col items-center gap-4 py-8">
                                                    <SiBitbucket className="text-6xl text-slate-700 mb-2" />
                                                    <div className="text-xl font-medium text-slate-300">Bitbucket Not Connected</div>
                                                    <p className="max-w-md text-sm text-slate-500 mb-2 text-center">
                                                        Connect your Bitbucket account to manage and migrate your repositories.
                                                    </p>
                                                    <a 
                                                        href="http://localhost:4000/api/auth/bitbucket/login"
                                                        className="bg-[#0052CC] hover:bg-[#0047b3] text-white px-6 py-3 rounded-xl font-bold transition-all shadow-lg shadow-blue-600/20 active:scale-95"
                                                    >
                                                        Login with Bitbucket
                                                    </a>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
                
                {/* Pagination Controls */}
                {!loading && totalCount > 0 && (
                    <div className="px-6 py-4 bg-slate-900/80 border-t border-slate-800 flex items-center justify-between">
                        <div className="text-sm text-slate-400">
                            Showing <span className="text-white font-medium">{(currentPage - 1) * pageSize + 1}</span> to <span className="text-white font-medium">{Math.min(currentPage * pageSize, totalCount)}</span> of <span className="text-white font-medium">{totalCount}</span> repositories
                        </div>
                        <div className="flex items-center gap-2">
                            <select 
                                value={pageSize}
                                onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}
                                className="bg-slate-800 border border-slate-700 text-slate-300 text-xs rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-emerald-500 mr-4"
                            >
                                <option value={5}>5 per page</option>
                                <option value={10}>10 per page</option>
                                <option value={20}>20 per page</option>
                                <option value={50}>50 per page</option>
                            </select>
                            
                            <button 
                                onClick={() => handlePageChange(currentPage - 1)}
                                disabled={currentPage === 1}
                                className="p-2 rounded-lg border border-slate-700 text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path></svg>
                            </button>
                            
                            <div className="flex items-center gap-1">
                                {[...Array(totalPages)].map((_, i) => {
                                    const page = i + 1;
                                    // Only show first, last, and pages around current
                                    if (page === 1 || page === totalPages || (page >= currentPage - 1 && page <= currentPage + 1)) {
                                        return (
                                            <button 
                                                key={page}
                                                onClick={() => handlePageChange(page)}
                                                className={`w-8 h-8 rounded-lg text-sm font-medium transition-all ${
                                                    currentPage === page 
                                                        ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' 
                                                        : 'text-slate-400 hover:text-white hover:bg-slate-800'
                                                }`}
                                            >
                                                {page}
                                            </button>
                                        );
                                    } else if (page === currentPage - 2 || page === currentPage + 2) {
                                        return <span key={page} className="text-slate-600 px-1">...</span>;
                                    }
                                    return null;
                                })}
                            </div>

                            <button 
                                onClick={() => handlePageChange(currentPage + 1)}
                                disabled={currentPage === totalPages}
                                className="p-2 rounded-lg border border-slate-700 text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Advanced Repository Dialog Modal */}
            {openDialog && selectedRepo && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 fade-in">
                    <div className="bg-slate-900 border border-slate-800 w-full max-w-4xl rounded-2xl shadow-2xl flex flex-col overflow-hidden max-h-[90vh]">
                        {/* Modal Header */}
                        <div className="p-6 border-b border-slate-800 flex justify-between items-start bg-slate-950/50">
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-1">
                                    {selectedRepo.owner} / <span className="text-[#0052CC]">{selectedRepo.name}</span>
                                </h2>
                                <p className="text-sm text-slate-400">Manage organizational controls and external sync settings</p>
                            </div>
                            <button 
                                onClick={() => setOpenDialog(false)}
                                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                            >
                                <FiX className="text-xl" />
                            </button>
                        </div>

                        {/* Tabs */}
                        <div className="flex border-b border-slate-800 bg-slate-950/50 px-2 overflow-x-auto custom-scrollbar">
                            {[
                                { id: 0, label: 'Access Control', icon: <FiUsers /> },
                                { id: 1, label: 'Branch Rules', icon: <FiShield /> },
                                { id: 2, label: 'Central Secrets', icon: <FiKey /> },
                                { id: 3, label: 'Releases/Tags', icon: <FiTag /> }
                            ].map(tab => (
                                <button
                                    key={tab.id}
                                    onClick={() => setTabValue(tab.id)}
                                    className={`flex items-center gap-2 px-6 py-4 text-sm font-medium transition-colors border-b-2 whitespace-nowrap ${
                                        tabValue === tab.id 
                                            ? 'border-[#0052CC] text-[#0052CC]' 
                                            : 'border-transparent text-slate-400 hover:text-slate-300 hover:bg-slate-800/50'
                                    }`}
                                >
                                    {tab.icon} {tab.label}
                                </button>
                            ))}
                        </div>

                        {/* Tab Content */}
                        <div className="p-6 overflow-y-auto custom-scrollbar bg-slate-900 flex-1 min-h-[400px]">
                            {tabValue === 0 && (
                                <div className="fade-in">
                                    <h3 className="text-lg font-bold text-white mb-4">Role-Based Access Control</h3>
                                    <div className="border border-dashed border-slate-700 bg-slate-900/50 rounded-xl p-8 text-center">
                                        <p className="text-slate-400 mb-4">Map Workspace Groups to Bitbucket repository permissions here.</p>
                                        <button className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-medium transition-colors border border-slate-700">
                                            Add Group Binding
                                        </button>
                                    </div>
                                </div>
                            )}

                            {tabValue === 1 && (
                                <div className="fade-in">
                                    <h3 className="text-lg font-bold text-white mb-4">Enforced Branch Protections</h3>
                                    <div className="border border-slate-800 bg-slate-900/50 rounded-xl p-8 text-center text-slate-400">
                                        Loading central rules from backend API...
                                    </div>
                                </div>
                            )}

                            {tabValue === 2 && (
                                <div className="fade-in">
                                    <h3 className="text-lg font-bold text-white mb-4">Injected Secrets</h3>
                                    <div className="border border-slate-800 bg-slate-900/50 rounded-xl p-8 text-center">
                                        <p className="text-slate-400 mb-6">These secrets are encrypted in the central DB and injected dynamically during workflows.</p>
                                        <button className="flex items-center gap-2 mx-auto px-5 py-2.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl font-medium transition-colors shadow-lg shadow-amber-600/20">
                                            <FiKey /> Add New Secret
                                        </button>
                                    </div>
                                </div>
                            )}

                            {tabValue === 3 && (
                                <div className="fade-in">
                                    <h3 className="text-lg font-bold text-white mb-4">Discovered Tags</h3>
                                    <div className="border border-slate-800 bg-slate-900/50 rounded-xl p-8 text-center text-slate-400">
                                        Sync in progress. No tags loaded.
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

