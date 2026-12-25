import React, { useState } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { RatingGrid, SelectField } from '../components/FormControls';
import { submitDepartment } from '../services/api';
import type { DepartmentSubmission } from '../types/research';

const INITIAL_STATE: DepartmentSubmission = {
  assessmentId: '',
  facilityCode: '',
  departmentCode: '',
  departmentArea: '',
  departmentOther: '',
  assessmentDate: new Date().toISOString().slice(0, 10),
  researcherCode: '',
  submittedAt: '',
  r1_colourCodedBins: '',
  r2_wasteLiners: '',
  r3_sharpsContainers: '',
  r4_ppeAvailable: '',
  r5_handwashingFacilities: '',
  r6_alcoholHandRub: '',
  r7_wasteGuidelines: '',
  r8_ipcProtocols: '',
  r9_cleaningDisinfectants: '',
  r10_storageSecuredLabelled: '',
  notes: '',
};

const RESOURCE_OPTS = [
  'Available and functional',
  'Available but not functional / inadequate',
  'Not available',
  'Not applicable',
];

export const Form4Department: React.FC = () => {
  const [form, setForm] = useState<DepartmentSubmission>(INITIAL_STATE);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedId, setSubmittedId] = useState('');

  const update = <K extends keyof DepartmentSubmission>(key: K, val: DepartmentSubmission[K]) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.facilityCode.trim() || !form.departmentCode.trim() || !form.departmentArea || !form.researcherCode.trim()) {
      setError('Please complete Facility Code, Department Code, Department Area, and Researcher Code.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await submitDepartment(form);
      if (res.ok && res.id) setSubmittedId(res.id);
      else setError(res.error || 'Submission failed.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedId) {
    return (
      <div className="max-w-2xl mx-auto rounded-2xl bg-white border border-emerald-200 p-8 text-center space-y-4 shadow-sm">
        <CheckCircle2 className="w-12 h-12 text-emerald-700 mx-auto" />
        <h2 className="text-2xl font-bold text-slate-900">Department Resource Checklist Saved</h2>
        <p className="text-sm text-slate-600">
          Department Assessment ID: <strong className="text-emerald-800 font-mono">{submittedId}</strong>
        </p>
        <button
          onClick={() => {
            setForm(INITIAL_STATE);
            setSubmittedId('');
          }}
          className="rounded-xl bg-slate-900 text-white px-5 py-2.5 text-sm font-semibold hover:bg-emerald-800"
        >
          Assess Another Department
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900 mb-1">Form 4: Department Resource Checklist</h1>
        <p className="text-xs text-slate-500">
          Completed by researcher through direct department inspection
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-800 mb-1">Facility Code *</label>
          <input
            type="text"
            placeholder="e.g. F001"
            value={form.facilityCode}
            onChange={(e) => update('facilityCode', e.target.value.toUpperCase())}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-800 mb-1">Department Code *</label>
          <input
            type="text"
            placeholder="e.g. F001-D01"
            value={form.departmentCode}
            onChange={(e) => update('departmentCode', e.target.value.toUpperCase())}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <SelectField
          label="Department / Service Area"
          value={form.departmentArea}
          onChange={(v) => update('departmentArea', v)}
          options={[
            'Outpatient Department',
            'Maternity',
            'Laboratory',
            'Emergency / Treatment Area',
            'Dressing / Injection Room',
            'Inpatient Ward',
            'Theatre',
            'Other',
          ]}
          required
        />
        <div>
          <label className="block text-sm font-medium text-slate-800 mb-1">Assessment Date *</label>
          <input
            type="date"
            value={form.assessmentDate}
            onChange={(e) => update('assessmentDate', e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-800 mb-1">Researcher Code *</label>
          <input
            type="text"
            placeholder="e.g. RES01"
            value={form.researcherCode}
            onChange={(e) => update('researcherCode', e.target.value.toUpperCase())}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
      </div>

      {form.departmentArea === 'Other' && (
        <input
          type="text"
          placeholder="Specify department / service area"
          value={form.departmentOther}
          onChange={(e) => update('departmentOther', e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      )}

      <div>
        <h2 className="text-sm font-bold text-slate-900 mb-3">Section B: Resource Availability</h2>
        <RatingGrid
          items={[
            { key: 'r1_colourCodedBins', text: '1. Colour-coded waste bins are available.' },
            { key: 'r2_wasteLiners', text: '2. Appropriate waste liners are available.' },
            { key: 'r3_sharpsContainers', text: '3. Puncture-resistant sharps containers are available.' },
            { key: 'r4_ppeAvailable', text: '4. Appropriate PPE is available.' },
            { key: 'r5_handwashingFacilities', text: '5. Functional handwashing facilities are available.' },
            { key: 'r6_alcoholHandRub', text: '6. Alcohol-based hand rub is available.' },
            { key: 'r7_wasteGuidelines', text: '7. Written healthcare waste management guidelines are available in the department.' },
            { key: 'r8_ipcProtocols', text: '8. Written IPC protocols are available in the department.' },
            { key: 'r9_cleaningDisinfectants', text: '9. Cleaning materials and disinfectants are available.' },
            { key: 'r10_storageSecuredLabelled', text: '10. The waste storage area is secured and labelled.' },
          ]}
          options={RESOURCE_OPTS}
          values={form as unknown as Record<string, string>}
          onChange={(k, v) => update(k as keyof DepartmentSubmission, v as never)}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-800 mb-1">Optional Factual Comment</label>
        <textarea
          rows={3}
          value={form.notes}
          onChange={(e) => update('notes', e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
        >
          {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
          Submit Department Checklist
        </button>
      </div>
    </form>
  );
};
