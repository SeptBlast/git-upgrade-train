"use client"
import { useState, useEffect } from 'react';

export default function Home() {
  const [step, setStep] = useState(1);
  const [source, setSource] = useState({ platform: 'github', url: '', token: '' });
  const [target, setTarget] = useState({ platform: 'gitlab', url: '', token: '' });
  const [jobId, setJobId] = useState<number | null>(null);
  const [jobStatus, setJobStatus] = useState('pending');

  useEffect(() => {
    if (step === 3 && jobId) {
      const ws = new WebSocket(`ws://localhost:4000/api/ws/jobs/${jobId}`);
      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.Status) {
          setJobStatus(data.Status);
        }
      };
      return () => ws.close();
    }
  }, [step, jobId]);

  const startMigration = async () => {
    try {
      const res = await fetch('http://localhost:4000/api/migrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source_platform: source.platform,
          source_repo: source.url,
          source_token: source.token,
          target_platform: target.platform,
          target_repo: target.url,
          target_token: target.token
        })
      });
      const data = await res.json();
      if (res.ok) {
        setJobId(data.job_id);
        setStep(3); // Tracking view
      } else {
        alert('Error: ' + data.error);
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        alert('Failed to connect to backend: ' + err.message);
      } else {
        alert('Failed to connect to backend.');
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-950 text-slate-100 font-sans">
      <div className="max-w-3xl w-full bg-slate-800 rounded-xl shadow-2xl overflow-hidden border border-slate-700">

        {/* Header */}
        <div className="bg-slate-900/50 p-6 border-b border-slate-700">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
            RepoMigrate Pro
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Seamlessly migrate repositories, tags, rules, and secrets.
          </p>
        </div>

        {/* Body */}
        <div className="p-8">
          {step === 1 && (
            <div className="space-y-6 animate-fade-in-up">
              <h2 className="text-xl font-semibold mb-4">Step 1: Source Repository</h2>

              <div className="grid grid-cols-3 gap-4 mb-4">
                {['github', 'gitlab', 'bitbucket'].map(p => (
                  <button
                    key={p}
                    onClick={() => setSource({ ...source, platform: p })}
                    className={`py-3 rounded-lg border uppercase tracking-wider text-xs font-bold transition-all ${source.platform === p
                        ? 'border-blue-500 bg-blue-500/10 text-blue-400'
                        : 'border-slate-700 hover:border-slate-500 text-slate-400'
                      }`}
                  >
                    {p}
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2">Repository URL</label>
                <input
                  type="text"
                  value={source.url}
                  onChange={e => setSource({ ...source, url: e.target.value })}
                  placeholder="https://github.com/user/repo"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500 text-slate-200"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2">Access Token</label>
                <input
                  type="password"
                  value={source.token}
                  onChange={e => setSource({ ...source, token: e.target.value })}
                  placeholder="Personal Access Token"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500 text-slate-200"
                />
              </div>

              <div className="flex justify-end pt-4">
                <button
                  onClick={() => setStep(2)}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                >
                  Continue
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6 animate-fade-in-up">
              <h2 className="text-xl font-semibold mb-4">Step 2: Target Repository</h2>

              <div className="grid grid-cols-3 gap-4 mb-4">
                {['github', 'gitlab', 'bitbucket'].map(p => (
                  <button
                    key={p}
                    onClick={() => setTarget({ ...target, platform: p })}
                    className={`py-3 rounded-lg border uppercase tracking-wider text-xs font-bold transition-all ${target.platform === p
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400'
                        : 'border-slate-700 hover:border-slate-500 text-slate-400'
                      }`}
                  >
                    {p}
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2">Empty Target URL</label>
                <input
                  type="text"
                  value={target.url}
                  onChange={e => setTarget({ ...target, url: e.target.value })}
                  placeholder="https://gitlab.com/user/new-repo"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 focus:outline-none focus:border-emerald-500 text-slate-200"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2">Access Token</label>
                <input
                  type="password"
                  value={target.token}
                  onChange={e => setTarget({ ...target, token: e.target.value })}
                  placeholder="Personal Access Token"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 focus:outline-none focus:border-emerald-500 text-slate-200"
                />
              </div>

              <div className="flex justify-between pt-4">
                <button
                  onClick={() => setStep(1)}
                  className="text-slate-400 hover:text-white px-4 py-2 font-medium transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={startMigration}
                  className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-2 rounded-lg font-medium transition-colors shadow-lg shadow-emerald-500/20"
                >
                  Start Migration
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="text-center py-12 animate-fade-in-up">
              <div className="inline-block p-4 rounded-full bg-blue-500/10 mb-6 border border-blue-500/20">
                <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
              </div>
              <h2 className="text-2xl font-bold mb-2">Migration in Progress</h2>
              <p className="text-slate-400 mb-8">
                Job ID: {jobId} | Status: <span className="text-emerald-400 font-semibold uppercase">{jobStatus}</span>
              </p>

              <div className="max-w-md mx-auto bg-slate-900 rounded-lg overflow-hidden border border-slate-700 p-1">
                <div className="bg-slate-800 rounded px-4 py-3 text-left">
                  <div className="flex items-center space-x-3 text-sm text-slate-300">
                    <span className="text-blue-400">❯</span>
                    <span>Cloning bare repository from {source.platform}...</span>
                  </div>
                  <div className="flex items-center space-x-3 text-sm text-slate-500 mt-2">
                    {jobStatus === 'completed' ? (
                      <>
                        <span className="text-emerald-400">✔</span>
                        <span className="text-emerald-400">Migration completed successfully.</span>
                      </>
                    ) : jobStatus === 'failed' ? (
                      <>
                        <span className="text-red-400">✖</span>
                        <span className="text-red-400">Migration failed. Check logs.</span>
                      </>
                    ) : (
                      <>
                        <span>⏳</span>
                        <span>Waiting for clone completion...</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
