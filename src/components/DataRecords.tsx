import React, { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import type { AppDataset } from '../types/research';

interface DataRecordsProps {
  dataset: AppDataset;
  onRefresh: () => void;
}

export const DataRecords: React.FC<DataRecordsProps> = ({ dataset, onRefresh }) => {
  const [tab, setTab] = useState<'workers' | 'observations' | 'facilities' | 'departments' | 'audit'>('workers');
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    onRefresh();
    setTimeout(() => setRefreshing(false), 600);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Data Records</h1>
          <p className="text-xs text-slate-500">
            Raw submissions and calculated scores from Google Sheets
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-[#bd3b35]' : ''}`} />
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {[
          { id: 'workers', label: `Workers (${dataset.workers.length})` },
          { id: 'observations', label: `Observations (${dataset.observations.length})` },
          { id: 'facilities', label: `Facilities (${dataset.facilities.length})` },
          { id: 'departments', label: `Departments (${dataset.departments.length})` },
          { id: 'audit', label: `Audit Log (${dataset.auditLog.length})` },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as typeof tab)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
              tab === t.id ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 overflow-x-auto shadow-sm">
        {tab === 'workers' && (
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-100 border-b border-slate-200">
              <tr>
                <th className="p-3">Worker ID</th>
                <th className="p-3">Facility</th>
                <th className="p-3">Department</th>
                <th className="p-3">Category</th>
                <th className="p-3">Waste Know %</th>
                <th className="p-3">Waste Prac %</th>
                <th className="p-3">IPC Know %</th>
                <th className="p-3">IPC Prac %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {dataset.workers.length === 0 ? (
                <tr><td colSpan={8} className="p-6 text-center text-slate-500">No worker records yet.</td></tr>
              ) : (
                dataset.workers.map((w) => {
                  const sc = dataset.workerScores.find((s) => s.workerId === w.workerId);
                  return (
                    <tr key={w.workerId} className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-semibold">{w.workerId}</td>
                      <td className="p-3">{w.facilityCode}</td>
                      <td className="p-3">{w.departmentCode}</td>
                      <td className="p-3">{w.a3_professionalCategory}</td>
                      <td className="p-3">{sc?.wasteKnowledgePct ?? '—'}%</td>
                      <td className="p-3">{sc?.wastePracticePct ?? '—'}%</td>
                      <td className="p-3">{sc?.ipcKnowledgePct ?? '—'}%</td>
                      <td className="p-3">{sc?.ipcPracticePct ?? '—'}%</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        )}

        {tab === 'observations' && (
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-100 border-b border-slate-200">
              <tr>
                <th className="p-3">Obs ID</th>
                <th className="p-3">Facility</th>
                <th className="p-3">Department</th>
                <th className="p-3">Shift</th>
                <th className="p-3">Waste Obs %</th>
                <th className="p-3">IPC Obs %</th>
                <th className="p-3">HH Opp %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {dataset.observations.length === 0 ? (
                <tr><td colSpan={7} className="p-6 text-center text-slate-500">No observation records yet.</td></tr>
              ) : (
                dataset.observations.map((o) => {
                  const sc = dataset.observationScores.find((s) => s.observationId === o.observationId);
                  return (
                    <tr key={o.observationId} className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-semibold">{o.observationId}</td>
                      <td className="p-3">{o.facilityCode}</td>
                      <td className="p-3">{o.departmentCode}</td>
                      <td className="p-3">{o.shift}</td>
                      <td className="p-3">{sc?.wasteCompliancePct ?? '—'}%</td>
                      <td className="p-3">{sc?.ipcCompliancePct ?? '—'}%</td>
                      <td className="p-3">{sc?.handHygienePct ?? '—'}%</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        )}

        {tab === 'facilities' && (
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-100 border-b border-slate-200">
              <tr>
                <th className="p-3">Facility Code</th>
                <th className="p-3">Ownership</th>
                <th className="p-3">Level</th>
                <th className="p-3">Setting</th>
                <th className="p-3">IPC Committee</th>
                <th className="p-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {dataset.facilities.length === 0 ? (
                <tr><td colSpan={6} className="p-6 text-center text-slate-500">No facility records yet.</td></tr>
              ) : (
                dataset.facilities.map((f) => (
                  <tr key={f.facilityCode} className="hover:bg-slate-50">
                    <td className="p-3 font-mono font-semibold">{f.facilityCode}</td>
                    <td className="p-3">{f.b1_ownership}</td>
                    <td className="p-3">{f.b2_level}</td>
                    <td className="p-3">{f.b3_setting}</td>
                    <td className="p-3">{f.d1_ipcCommittee}</td>
                    <td className="p-3">{f.assessmentDate}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}

        {tab === 'departments' && (
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-100 border-b border-slate-200">
              <tr>
                <th className="p-3">Assessment ID</th>
                <th className="p-3">Facility</th>
                <th className="p-3">Department</th>
                <th className="p-3">Area</th>
                <th className="p-3">Functional</th>
                <th className="p-3">Inadequate</th>
                <th className="p-3">Availability %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {dataset.departments.length === 0 ? (
                <tr><td colSpan={7} className="p-6 text-center text-slate-500">No department assessments yet.</td></tr>
              ) : (
                dataset.departments.map((d) => {
                  const sc = dataset.departmentScores.find((s) => s.assessmentId === d.assessmentId);
                  return (
                    <tr key={d.assessmentId} className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-semibold">{d.assessmentId}</td>
                      <td className="p-3">{d.facilityCode}</td>
                      <td className="p-3">{d.departmentCode}</td>
                      <td className="p-3">{d.departmentArea}</td>
                      <td className="p-3">{sc?.functionalCount ?? '—'}</td>
                      <td className="p-3">{sc?.inadequateCount ?? '—'}</td>
                      <td className="p-3">{sc?.availabilityPct ?? '—'}%</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        )}

        {tab === 'audit' && (
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-100 border-b border-slate-200">
              <tr>
                <th className="p-3">Timestamp</th>
                <th className="p-3">Action</th>
                <th className="p-3">Entity</th>
                <th className="p-3">ID</th>
                <th className="p-3">Actor</th>
                <th className="p-3">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {dataset.auditLog.length === 0 ? (
                <tr><td colSpan={6} className="p-6 text-center text-slate-500">No audit log entries yet.</td></tr>
              ) : (
                dataset.auditLog.map((a, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="p-3">{a.timestamp}</td>
                    <td className="p-3 font-semibold">{a.action}</td>
                    <td className="p-3">{a.entityType}</td>
                    <td className="p-3 font-mono">{a.entityId}</td>
                    <td className="p-3">{a.actorCode}</td>
                    <td className="p-3">{a.details}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
