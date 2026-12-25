import React, { useState } from 'react';
import { CheckCircle2, Loader2, Trash2 } from 'lucide-react';
import {
  clearLocalTestDataset,
  getGasUrl,
  isLocalTestMode,
  pingGas,
  setGasUrl,
  setLocalTestMode,
} from '../services/api';

export const SettingsView: React.FC = () => {
  const [url, setUrl] = useState(getGasUrl());
  const [testMode, setTestMode] = useState(isLocalTestMode());
  const [status, setStatus] = useState('');
  const [testing, setTesting] = useState(false);

  const handleSave = () => {
    setGasUrl(url);
    setLocalTestMode(testMode);
    setStatus('Settings saved.');
  };

  const handlePing = async () => {
    setTesting(true);
    setStatus('');
    try {
      setGasUrl(url);
      const res = await pingGas();
      setStatus(res.ok ? `Connected: ${res.message}` : `Error: ${res.error}`);
    } catch (err) {
      setStatus(err instanceof Error ? `Connection failed: ${err.message}` : 'Connection failed.');
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Settings &amp; Researcher Access</h1>
        <p className="text-xs text-slate-500 mt-1">
          Configure the Google Apps Script Web App URL for Google Sheets storage.
        </p>
      </div>

      <div className="space-y-3">
        <label className="block text-sm font-medium text-slate-800">
          Google Apps Script Web App URL
        </label>
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://script.google.com/macros/s/.../exec"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleSave}
            className="min-h-10 rounded-md bg-[#bd3b35] text-white px-4 py-2 text-sm font-semibold hover:bg-[#a3302b] active:scale-[0.98] transition-all cursor-pointer"
          >
            Save Settings
          </button>
          <button
            type="button"
            onClick={handlePing}
            disabled={testing || !url}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            {testing && <Loader2 className="w-4 h-4 animate-spin" />}
            Test Connection
          </button>
        </div>
      </div>

      <div className="border-t border-slate-200 pt-5 space-y-3">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={testMode}
            onChange={(e) => {
              setTestMode(e.target.checked);
              setLocalTestMode(e.target.checked);
            }}
            className="mt-1 h-4 w-4 text-amber-600"
          />
          <div className="text-sm">
            <span className="font-semibold text-slate-900">Enable Local Test Mode (Development Only)</span>
            <p className="text-xs text-slate-500">
              Stores test submissions in browser localStorage instead of Google Sheets. Keep disabled during real fieldwork.
            </p>
          </div>
        </label>

        {testMode && (
          <button
            type="button"
            onClick={() => {
              clearLocalTestDataset();
              setStatus('Local test data cleared.');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Local Test Data
          </button>
        )}
      </div>

      {status && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-sm text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{status}</span>
        </div>
      )}
    </div>
  );
};
