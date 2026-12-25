import React, { useState } from 'react';
import { Lock, Loader2 } from 'lucide-react';
import { fetchDataset } from '../services/api';
import type { AppDataset } from '../types/research';

interface ResearcherAuthGateProps {
  children: (dataset: AppDataset, refresh: () => void) => React.ReactNode;
}

export const ResearcherAuthGate: React.FC<ResearcherAuthGateProps> = ({ children }) => {
  const [password, setPassword] = useState('');
  const [dataset, setDataset] = useState<AppDataset | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadData = async (pwd: string) => {
    setError('');
    setLoading(true);
    try {
      const res = await fetchDataset(pwd);
      if (res.ok && res.data) {
        setDataset(res.data);
      } else {
        setError(res.error || 'Authentication failed.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to connect to backend.');
    } finally {
      setLoading(false);
    }
  };

  if (dataset) {
    return <>{children(dataset, () => loadData(password))}</>;
  }

  return (
    <div className="max-w-md mx-auto mt-10 rounded-2xl bg-white border border-slate-200 p-8 shadow-sm space-y-5">
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-slate-100">
          <Lock className="w-5 h-5 text-slate-800" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900">Researcher Access Required</h2>
          <p className="text-xs text-slate-500">
            Protected area for authorised research personnel only
          </p>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          loadData(password);
        }}
        className="space-y-4"
      >
        <div>
          <label className="block text-sm font-medium text-slate-800 mb-1">
            Researcher Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter researcher password"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            required
          />
        </div>

        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 p-2.5 text-xs text-red-800">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full min-h-11 inline-flex items-center justify-center gap-2 rounded-md bg-[#bd3b35] hover:bg-[#a3302b] active:scale-[0.98] text-white font-semibold text-sm py-2.5 transition-all cursor-pointer disabled:opacity-50"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          Unlock Research Data
        </button>
      </form>
    </div>
  );
};
