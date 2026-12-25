import React, { useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { ProgressBar, RadioGroup, SelectField } from '../components/FormControls';
import { submitFacility } from '../services/api';
import type { FacilitySubmission } from '../types/research';

const INITIAL_STATE: FacilitySubmission = {
  facilityCode: '',
  facilityNameRestricted: '',
  assessmentDate: new Date().toISOString().slice(0, 10),
  researcherCode: '',
  waMunicipalityConfirmed: false,
  submittedAt: '',
  b1_ownership: '',
  b2_level: '',
  b2_other: '',
  b3_setting: '',
  b4_subMunicipalLocation: '',
  b4_other: '',
  b5_outpatient: '',
  b6_inpatient: '',
  b7_maternity: '',
  b8_laboratory: '',
  b9_emergency: '',
  b10_bedCapacity: '',
  b11_avgOutpatientAttendance: '',
  b11_referencePeriod: 'Monthly average',
  c1_wasteTreatment: '',
  c1_other: '',
  c2_collectionFrequency: '',
  c3_wasteGuidelineAvailable: '',
  c4_ipcProtocolAvailable: '',
  d1_ipcCommittee: '',
  d2_ipcCommitteeFunctional: '',
  d3_managementSupport: '',
  d4_monitoringConducted: '',
  d5_findingsCommunicated: '',
  notes: '',
};

const STEPS = [
  'Section A: Facility Identification',
  'Section B: Facility Characteristics',
  'Section C: Waste Management System',
  'Section D: Organisational Structures & Submit',
];

export const Form3Facility: React.FC = () => {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FacilitySubmission>(INITIAL_STATE);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedId, setSubmittedId] = useState('');

  const update = <K extends keyof FacilitySubmission>(key: K, val: FacilitySubmission[K]) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const handleSubmit = async () => {
    setError('');
    if (!form.waMunicipalityConfirmed) {
      setError('Only facilities within Wa Municipality may be included in this study.');
      return;
    }
    if (!form.researcherCode.trim() || !form.b1_ownership || !form.b2_level || !form.b3_setting) {
      setError('Please complete Researcher Code, Ownership, Level, and Geographical Setting.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await submitFacility(form);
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
        <h2 className="text-2xl font-bold text-slate-900">Facility Assessment Saved</h2>
        <p className="text-sm text-slate-600">
          Facility Code: <strong className="text-emerald-800 font-mono">{submittedId}</strong>
        </p>
        <button
          onClick={() => {
            setForm(INITIAL_STATE);
            setSubmittedId('');
            setStep(0);
          }}
          className="rounded-xl bg-slate-900 text-white px-5 py-2.5 text-sm font-semibold hover:bg-emerald-800"
        >
          Assess Another Facility
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
      <h1 className="text-xl font-bold text-slate-900 mb-1">Form 3: Facility Assessment</h1>
      <p className="text-xs text-slate-500 mb-6">
        Completed once per participating facility by the researcher
      </p>

      <ProgressBar currentStep={step} totalSteps={STEPS.length} stepTitle={STEPS[step]} />

      {step === 0 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-800 mb-1">
                Facility Code (leave blank to auto-generate e.g. F001)
              </label>
              <input
                type="text"
                placeholder="e.g. F001"
                value={form.facilityCode}
                onChange={(e) => update('facilityCode', e.target.value.toUpperCase())}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-800 mb-1">
                Facility Name (Restricted Researcher-Only Field)
              </label>
              <input
                type="text"
                placeholder="Restricted to researcher records"
                value={form.facilityNameRestricted}
                onChange={(e) => update('facilityNameRestricted', e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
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
          <label className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 cursor-pointer">
            <input
              type="checkbox"
              checked={form.waMunicipalityConfirmed}
              onChange={(e) => update('waMunicipalityConfirmed', e.target.checked)}
              className="h-4 w-4 text-emerald-700"
            />
            <span className="text-sm font-medium text-slate-800">
              I confirm this facility is located within Wa Municipality, Upper West Region, Ghana. *
            </span>
          </label>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <RadioGroup
              label="B1. Ownership"
              name="b1_ownership"
              value={form.b1_ownership}
              onChange={(v) => update('b1_ownership', v as FacilitySubmission['b1_ownership'])}
              options={['Public / Government', 'Private']}
              inline
              required
            />
            <SelectField
              label="B2. Level of healthcare"
              value={form.b2_level}
              onChange={(v) => update('b2_level', v as FacilitySubmission['b2_level'])}
              options={['Hospital', 'Health Centre', 'Clinic', 'CHPS Compound', 'Other']}
              required
            />
            <SelectField
              label="B3. Geographical setting"
              value={form.b3_setting}
              onChange={(v) => update('b3_setting', v as FacilitySubmission['b3_setting'])}
              options={['Urban', 'Peri-urban', 'Rural']}
              required
            />
            <SelectField
              label="B4. Sub-municipal / community location"
              value={form.b4_subMunicipalLocation}
              onChange={(v) => update('b4_subMunicipalLocation', v)}
              options={['Wa Central', 'Kambali', 'Bamahu', 'Charia', 'Busa', 'Kperisi', 'Boli', 'Other']}
            />
          </div>
          {form.b4_subMunicipalLocation === 'Other' && (
            <input
              type="text"
              placeholder="Specify sub-municipal / community location"
              value={form.b4_other}
              onChange={(e) => update('b4_other', e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          )}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <RadioGroup label="B5. Outpatient services?" name="b5" value={form.b5_outpatient} onChange={(v) => update('b5_outpatient', v as 'Yes' | 'No')} options={['Yes', 'No']} inline />
            <RadioGroup label="B6. Inpatient services?" name="b6" value={form.b6_inpatient} onChange={(v) => update('b6_inpatient', v as 'Yes' | 'No')} options={['Yes', 'No']} inline />
            <RadioGroup label="B7. Maternity unit?" name="b7" value={form.b7_maternity} onChange={(v) => update('b7_maternity', v as 'Yes' | 'No')} options={['Yes', 'No']} inline />
            <RadioGroup label="B8. Laboratory?" name="b8" value={form.b8_laboratory} onChange={(v) => update('b8_laboratory', v as 'Yes' | 'No')} options={['Yes', 'No']} inline />
            <RadioGroup label="B9. Emergency / treatment area?" name="b9" value={form.b9_emergency} onChange={(v) => update('b9_emergency', v as 'Yes' | 'No')} options={['Yes', 'No']} inline />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-800 mb-1">B10. Bed capacity (or Not applicable)</label>
              <input
                type="text"
                placeholder="e.g. 40 or Not applicable"
                value={form.b10_bedCapacity}
                onChange={(e) => update('b10_bedCapacity', e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-800 mb-1">B11. Avg outpatient attendance</label>
              <input
                type="text"
                placeholder="Numeric or Unknown"
                value={form.b11_avgOutpatientAttendance}
                onChange={(e) => update('b11_avgOutpatientAttendance', e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <SelectField
              label="Reference period"
              value={form.b11_referencePeriod}
              onChange={(v) => update('b11_referencePeriod', v)}
              options={['Daily average', 'Weekly average', 'Monthly average', 'Unknown']}
            />
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <SelectField
            label="C1. Main hazardous healthcare waste collection or treatment arrangement"
            value={form.c1_wasteTreatment}
            onChange={(v) => update('c1_wasteTreatment', v)}
            options={[
              'Centralised medical waste treatment provider',
              'On-site incineration',
              'Burial / pit',
              'Other',
              'Unknown',
            ]}
          />
          {form.c1_wasteTreatment === 'Other' && (
            <input
              type="text"
              placeholder="Specify arrangement"
              value={form.c1_other}
              onChange={(e) => update('c1_other', e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          )}
          <SelectField
            label="C2. Frequency of hazardous healthcare waste collection"
            value={form.c2_collectionFrequency}
            onChange={(v) => update('c2_collectionFrequency', v)}
            options={['Daily', 'Several times per week', 'Weekly', 'Fortnightly', 'Monthly', 'Irregularly', 'Not collected', 'Unknown']}
          />
          <RadioGroup
            label="C3. Written healthcare waste management guideline available at facility?"
            name="c3"
            value={form.c3_wasteGuidelineAvailable}
            onChange={(v) => update('c3_wasteGuidelineAvailable', v as FacilitySubmission['c3_wasteGuidelineAvailable'])}
            options={['Yes', 'No', 'Not verified']}
            inline
          />
          <RadioGroup
            label="C4. Written IPC protocol available at facility?"
            name="c4"
            value={form.c4_ipcProtocolAvailable}
            onChange={(v) => update('c4_ipcProtocolAvailable', v as FacilitySubmission['c4_ipcProtocolAvailable'])}
            options={['Yes', 'No', 'Not verified']}
            inline
          />
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <RadioGroup label="D1. Does the facility have an IPC committee?" name="d1" value={form.d1_ipcCommittee} onChange={(v) => update('d1_ipcCommittee', v as FacilitySubmission['d1_ipcCommittee'])} options={['Yes', 'No', 'Unknown']} inline />
          <RadioGroup label="D2. Is the IPC committee functional and active?" name="d2" value={form.d2_ipcCommitteeFunctional} onChange={(v) => update('d2_ipcCommitteeFunctional', v as FacilitySubmission['d2_ipcCommitteeFunctional'])} options={['Yes', 'No', 'Not verified', 'Not applicable']} inline />
          <RadioGroup label="D3. Does facility management provide support for waste management and IPC?" name="d3" value={form.d3_managementSupport} onChange={(v) => update('d3_managementSupport', v as FacilitySubmission['d3_managementSupport'])} options={['Yes', 'No', 'Not verified']} inline />
          <RadioGroup label="D4. Are waste management or IPC monitoring activities conducted?" name="d4" value={form.d4_monitoringConducted} onChange={(v) => update('d4_monitoringConducted', v as FacilitySubmission['d4_monitoringConducted'])} options={['Yes', 'No', 'Not verified']} inline />
          <RadioGroup label="D5. Are findings from monitoring communicated to relevant staff?" name="d5" value={form.d5_findingsCommunicated} onChange={(v) => update('d5_findingsCommunicated', v as FacilitySubmission['d5_findingsCommunicated'])} options={['Yes', 'No', 'Not verified']} inline />
          <div>
            <label className="block text-sm font-medium text-slate-800 mb-1">Factual Notes (Optional)</label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => update('notes', e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
      )}

      {error && (
        <div className="mt-4 rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-5">
        <button
          type="button"
          disabled={step === 0}
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
        >
          <ChevronLeft className="w-4 h-4" />
          Previous
        </button>

        {step < STEPS.length - 1 ? (
          <button
            type="button"
            onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            disabled={submitting}
            onClick={handleSubmit}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            Submit Facility Assessment
          </button>
        )}
      </div>
    </div>
  );
};
