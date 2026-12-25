import React, { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { RefreshCw, Settings } from 'lucide-react';
import { SettingsView } from './SettingsView';
import type { AppDataset } from '../types/research';

interface DashboardProps {
  dataset: AppDataset;
  onRefresh: () => void;
}

function avg(nums: (number | null | undefined)[]): number | null {
  const valid = nums.filter((n): n is number => typeof n === 'number' && !isNaN(n));
  if (valid.length === 0) return null;
  return Math.round((valid.reduce((a, b) => a + b, 0) / valid.length) * 10) / 10;
}

export const Dashboard: React.FC<DashboardProps> = ({ dataset, onRefresh }) => {
  const [ownershipFilter, setOwnershipFilter] = useState('All');
  const [levelFilter, setLevelFilter] = useState('All');
  const [settingFilter, setSettingFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');
  const [profFilter, setProfFilter] = useState('All');
  const [showSettings, setShowSettings] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    onRefresh();
    setTimeout(() => setRefreshing(false), 600);
  };

  const facilityMap = useMemo(() => {
    const m = new Map<string, (typeof dataset.facilities)[number]>();
    dataset.facilities.forEach((f) => m.set(f.facilityCode, f));
    return m;
  }, [dataset.facilities]);

  const filteredWorkers = useMemo(() => {
    return dataset.workers.filter((w) => {
      const fac = facilityMap.get(w.facilityCode);
      if (ownershipFilter !== 'All' && fac?.b1_ownership !== ownershipFilter) return false;
      if (levelFilter !== 'All' && fac?.b2_level !== levelFilter) return false;
      if (settingFilter !== 'All' && fac?.b3_setting !== settingFilter) return false;
      if (deptFilter !== 'All' && w.a7_departmentArea !== deptFilter) return false;
      if (profFilter !== 'All' && w.a3_professionalCategory !== profFilter) return false;
      return true;
    });
  }, [dataset.workers, facilityMap, ownershipFilter, levelFilter, settingFilter, deptFilter, profFilter]);

  const filteredWorkerIds = useMemo(() => new Set(filteredWorkers.map((w) => w.workerId)), [filteredWorkers]);

  const filteredWorkerScores = useMemo(
    () => dataset.workerScores.filter((s) => filteredWorkerIds.has(s.workerId)),
    [dataset.workerScores, filteredWorkerIds]
  );

  const filteredObsScores = useMemo(() => {
    return dataset.observationScores.filter((os) => {
      const fac = facilityMap.get(os.facilityCode);
      if (ownershipFilter !== 'All' && fac?.b1_ownership !== ownershipFilter) return false;
      if (levelFilter !== 'All' && fac?.b2_level !== levelFilter) return false;
      if (settingFilter !== 'All' && fac?.b3_setting !== settingFilter) return false;
      return true;
    });
  }, [dataset.observationScores, facilityMap, ownershipFilter, levelFilter, settingFilter]);

  const wasteKnowAvg = avg(filteredWorkerScores.map((s) => s.wasteKnowledgePct));
  const wastePracAvg = avg(filteredWorkerScores.map((s) => s.wastePracticePct));
  const wasteObsAvg = avg(filteredObsScores.map((s) => s.wasteCompliancePct));

  const ipcKnowAvg = avg(filteredWorkerScores.map((s) => s.ipcKnowledgePct));
  const ipcPracAvg = avg(filteredWorkerScores.map((s) => s.ipcPracticePct));
  const ipcObsAvg = avg(filteredObsScores.map((s) => s.ipcCompliancePct));
  const hhObsAvg = avg(filteredObsScores.map((s) => s.handHygienePct));

  const chartData = [
    {
      domain: 'Waste Segregation',
      Knowledge: wasteKnowAvg ?? 0,
      'Self-Reported Practice': wastePracAvg ?? 0,
      'Observed Compliance': wasteObsAvg ?? 0,
    },
    {
      domain: 'IPC Compliance',
      Knowledge: ipcKnowAvg ?? 0,
      'Self-Reported Practice': ipcPracAvg ?? 0,
      'Observed Compliance': ipcObsAvg ?? 0,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Research Dashboard</h1>
          <p className="text-xs text-slate-500">
            Descriptive summaries across Objectives 1–4 (separate self-reported &amp; observed outcomes)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSettings((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5" />
            {showSettings ? 'Back to Dashboard' : 'Settings'}
          </button>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-[#bd3b35]' : ''}`} />
            {refreshing ? 'Refreshing...' : 'Refresh Data'}
          </button>
        </div>
      </div>

      {showSettings ? (
        <SettingsView />
      ) : (
        <>

      {/* Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Facilities Assessed', value: dataset.facilities.length },
          { label: 'Departments Assessed', value: dataset.departments.length },
          { label: 'Worker Questionnaires', value: filteredWorkers.length },
          { label: 'Observation Sessions', value: filteredObsScores.length },
        ].map((card) => (
          <div key={card.label} className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
            <p className="text-xs font-medium text-slate-500">{card.label}</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{card.value}</p>
          </div>
        ))}
      </div>

      {/* Objective 4 Filters */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
        <p className="text-xs font-bold text-slate-700 mb-3">Objective 4: Comparison Filters</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <select value={ownershipFilter} onChange={(e) => setOwnershipFilter(e.target.value)} className="rounded-lg border border-slate-300 px-2.5 py-2 text-xs">
            <option value="All">All Ownerships</option>
            <option value="Public / Government">Public / Government</option>
            <option value="Private">Private</option>
          </select>
          <select value={levelFilter} onChange={(e) => setLevelFilter(e.target.value)} className="rounded-lg border border-slate-300 px-2.5 py-2 text-xs">
            <option value="All">All Facility Levels</option>
            <option value="Hospital">Hospital</option>
            <option value="Health Centre">Health Centre</option>
            <option value="Clinic">Clinic</option>
            <option value="CHPS Compound">CHPS Compound</option>
          </select>
          <select value={settingFilter} onChange={(e) => setSettingFilter(e.target.value)} className="rounded-lg border border-slate-300 px-2.5 py-2 text-xs">
            <option value="All">All Settings</option>
            <option value="Urban">Urban</option>
            <option value="Peri-urban">Peri-urban</option>
            <option value="Rural">Rural</option>
          </select>
          <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="rounded-lg border border-slate-300 px-2.5 py-2 text-xs">
            <option value="All">All Departments</option>
            <option value="Outpatient Department">Outpatient Department</option>
            <option value="Maternity">Maternity</option>
            <option value="Laboratory">Laboratory</option>
            <option value="Emergency / Treatment Area">Emergency / Treatment Area</option>
            <option value="Dressing / Injection Room">Dressing / Injection Room</option>
            <option value="Inpatient Ward">Inpatient Ward</option>
            <option value="Theatre">Theatre</option>
          </select>
          <select value={profFilter} onChange={(e) => setProfFilter(e.target.value)} className="rounded-lg border border-slate-300 px-2.5 py-2 text-xs">
            <option value="All">All Categories</option>
            <option value="Doctor / Medical Officer">Doctor / Medical Officer</option>
            <option value="Nurse / Midwife">Nurse / Midwife</option>
            <option value="Physician Assistant">Physician Assistant</option>
            <option value="Laboratory Staff">Laboratory Staff</option>
            <option value="Cleaner / Orderly / Sanitation Staff">Cleaner / Orderly</option>
          </select>
        </div>
      </div>

      {/* Objectives 1 & 2 Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-3">
          <h2 className="text-sm font-bold text-slate-900">Objective 1: Waste Segregation</h2>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-xs text-slate-500">Knowledge</p>
              <p className="text-lg font-bold text-slate-900">{wasteKnowAvg !== null ? `${wasteKnowAvg}%` : '—'}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-xs text-slate-500">Self-Reported</p>
              <p className="text-lg font-bold text-slate-900">{wastePracAvg !== null ? `${wastePracAvg}%` : '—'}</p>
            </div>
            <div className="rounded-xl bg-emerald-50 p-3">
              <p className="text-xs text-emerald-800">Observed</p>
              <p className="text-lg font-bold text-emerald-900">{wasteObsAvg !== null ? `${wasteObsAvg}%` : '—'}</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-3">
          <h2 className="text-sm font-bold text-slate-900">Objective 2: IPC Compliance</h2>
          <div className="grid grid-cols-4 gap-2 text-center">
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-xs text-slate-500">Knowledge</p>
              <p className="text-lg font-bold text-slate-900">{ipcKnowAvg !== null ? `${ipcKnowAvg}%` : '—'}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-xs text-slate-500">Self-Reported</p>
              <p className="text-lg font-bold text-slate-900">{ipcPracAvg !== null ? `${ipcPracAvg}%` : '—'}</p>
            </div>
            <div className="rounded-xl bg-emerald-50 p-3">
              <p className="text-xs text-emerald-800">Observed</p>
              <p className="text-lg font-bold text-emerald-900">{ipcObsAvg !== null ? `${ipcObsAvg}%` : '—'}</p>
            </div>
            <div className="rounded-xl bg-emerald-50 p-3">
              <p className="text-xs text-emerald-800">HH Opp.</p>
              <p className="text-lg font-bold text-emerald-900">{hhObsAvg !== null ? `${hhObsAvg}%` : '—'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
        <h2 className="text-sm font-bold text-slate-900 mb-4">
          Waste Segregation vs. IPC Compliance (Mean Percentages)
        </h2>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="domain" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Legend />
              <Bar dataKey="Knowledge" fill="#334155" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Self-Reported Practice" fill="#0f766e" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Observed Compliance" fill="#047857" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
        </>
      )}
    </div>
  );
};
