import React from 'react';
import { Download, FileSpreadsheet } from 'lucide-react';
import * as XLSX from 'xlsx';
import type { AppDataset } from '../types/research';

interface ExportDataProps {
  dataset: AppDataset;
}

export const ExportData: React.FC<ExportDataProps> = ({ dataset }) => {
  const buildLinkedAnalysisDataset = () => {
    return dataset.workers.map((w) => {
      const ws = dataset.workerScores.find((s) => s.workerId === w.workerId);
      const fac = dataset.facilities.find((f) => f.facilityCode === w.facilityCode);
      const dept = dataset.departments.find((d) => d.departmentCode === w.departmentCode);
      const ds = dept ? dataset.departmentScores.find((s) => s.assessmentId === dept.assessmentId) : undefined;
      return {
        workerId: w.workerId,
        facilityCode: w.facilityCode,
        departmentCode: w.departmentCode,
        facilityOwnership: fac?.b1_ownership || '',
        facilityLevel: fac?.b2_level || '',
        facilitySetting: fac?.b3_setting || '',
        professionalCategory: w.a3_professionalCategory,
        education: w.a4_education,
        experienceHealthcare: w.a5_experienceHealthcare,
        wasteTraining: w.g1_wasteTraining,
        ipcTraining2y: w.g2_ipcTraining2y,
        wasteKnowledgePct: ws?.wasteKnowledgePct ?? '',
        wastePracticePct: ws?.wastePracticePct ?? '',
        ipcKnowledgePct: ws?.ipcKnowledgePct ?? '',
        ipcPracticePct: ws?.ipcPracticePct ?? '',
        deptResourceAvailabilityPct: ds?.availabilityPct ?? '',
      };
    });
  };

  const exportSheet = (rows: unknown[], filename: string, format: 'csv' | 'xlsx') => {
    const ws = XLSX.utils.json_to_sheet(rows.length > 0 ? rows : [{ note: 'No records' }]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Data');
    XLSX.writeFile(wb, `${filename}.${format}`);
  };

  const exports = [
    { title: 'Worker-Level Raw Data', count: dataset.workers.length, rows: dataset.workers, name: 'wa_workers_raw' },
    { title: 'Worker-Level Calculated Scores', count: dataset.workerScores.length, rows: dataset.workerScores, name: 'wa_worker_scores' },
    { title: 'Observation-Level Raw Data', count: dataset.observations.length, rows: dataset.observations, name: 'wa_observations_raw' },
    { title: 'Observation-Level Calculated Scores', count: dataset.observationScores.length, rows: dataset.observationScores, name: 'wa_observation_scores' },
    { title: 'Facility-Level Data', count: dataset.facilities.length, rows: dataset.facilities, name: 'wa_facilities' },
    { title: 'Department-Level Resource Data', count: dataset.departments.length, rows: dataset.departments, name: 'wa_departments' },
    { title: 'Linked Analysis Dataset (Paired Identifiers)', count: dataset.workers.length, rows: buildLinkedAnalysisDataset(), name: 'wa_linked_analysis' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Export Analysis-Ready Data</h1>
        <p className="text-xs text-slate-500 mt-1">
          Export clean CSV or Excel datasets for SPSS, Stata, or R (5% significance level, 95% CI, cluster-robust analysis).
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {exports.map((ex) => (
          <div key={ex.name} className="rounded-2xl bg-white border border-slate-200 p-5 flex items-center justify-between gap-4 shadow-sm">
            <div>
              <h3 className="text-sm font-bold text-slate-900">{ex.title}</h3>
              <p className="text-xs text-slate-500 mt-0.5">{ex.count} records</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => exportSheet(ex.rows, ex.name, 'csv')}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Download className="w-3.5 h-3.5" />
                CSV
              </button>
              <button
                onClick={() => exportSheet(ex.rows, ex.name, 'xlsx')}
                className="inline-flex min-h-10 items-center gap-1 rounded-md bg-[#bd3b35] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#a3302b] active:scale-[0.98] transition-all cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                Excel
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
