import React, { useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { ProgressBar, RadioGroup, RatingGrid, SelectField } from '../components/FormControls';
import { submitObservation } from '../services/api';
import type { ObservationSubmission } from '../types/research';

const INITIAL_STATE: ObservationSubmission = {
  observationId: '',
  facilityCode: '',
  departmentCode: '',
  observerCode: '',
  observationDate: new Date().toISOString().slice(0, 10),
  shift: '',
  weekend: '',
  sessionNumber: '1',
  startTime: '',
  endTime: '',
  observationStatus: 'Completed',
  submittedAt: '',
  b1_binsAvailable: '',
  b2_correctColours: '',
  b3_properlyLabelled: '',
  b4_infectiousSeparated: '',
  b5_sharpsInSafetyBox: '',
  b6_notOverfilled: '',
  b7_linersInUse: '',
  b8_storageSecured: '',
  c1_handHygieneAccessible: '',
  c2_handHygienePerformed: '',
  c2_opportunitiesTotal: '',
  c2_opportunitiesComplied: '',
  c3_ppeAvailable: '',
  c4_ppeCorrectlyUsed: '',
  c5_safeInjection: '',
  c6_cleaningFollowed: '',
  notes: '',
};

const STEPS = [
  'Section A: Observation Details',
  'Section B: Observed Waste Segregation',
  'Section C: Observed IPC Compliance',
  'Section D: Observer Notes & Submit',
];

const OBS_OPTS = ['Compliant', 'Non-compliant', 'Not applicable', 'Not observed'];

export const Form2Observation: React.FC = () => {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<ObservationSubmission>(INITIAL_STATE);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedId, setSubmittedId] = useState('');

  const update = <K extends keyof ObservationSubmission>(key: K, val: ObservationSubmission[K]) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const handleSubmit = async () => {
    setError('');
    if (!form.facilityCode.trim() || !form.departmentCode.trim() || !form.observerCode.trim() || !form.shift) {
      setError('Please complete Facility Code, Department Code, Observer Code, and Shift.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await submitObservation(form);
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
        <h2 className="text-2xl font-bold text-slate-900">Observation Session Recorded</h2>
        <p className="text-sm text-slate-600">
          Observation Session ID: <strong className="text-emerald-800 font-mono">{submittedId}</strong>
        </p>
        <button
          onClick={() => {
            setForm(INITIAL_STATE);
            setSubmittedId('');
            setStep(0);
          }}
          className="rounded-xl bg-slate-900 text-white px-5 py-2.5 text-sm font-semibold hover:bg-emerald-800"
        >
          Record Another Session
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
      <h1 className="text-xl font-bold text-slate-900 mb-1">Form 2: Observation Checklist</h1>
      <p className="text-xs text-slate-500 mb-6">
        Completed by trained researcher / observer • Two sessions per department on different shifts
      </p>

      <ProgressBar currentStep={step} totalSteps={STEPS.length} stepTitle={STEPS[step]} />

      {step === 0 && (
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
          <div>
            <label className="block text-sm font-medium text-slate-800 mb-1">Observer Code *</label>
            <input
              type="text"
              placeholder="e.g. OBS01"
              value={form.observerCode}
              onChange={(e) => update('observerCode', e.target.value.toUpperCase())}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-800 mb-1">Observation Date *</label>
            <input
              type="date"
              value={form.observationDate}
              onChange={(e) => update('observationDate', e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <SelectField
            label="Observation Shift"
            value={form.shift}
            onChange={(v) => update('shift', v as ObservationSubmission['shift'])}
            options={['Morning', 'Afternoon', 'Night']}
            required
          />
          <RadioGroup
            label="Weekend?"
            name="weekend"
            value={form.weekend}
            onChange={(v) => update('weekend', v as 'Yes' | 'No')}
            options={['Yes', 'No']}
            inline
            required
          />
          <div>
            <label className="block text-sm font-medium text-slate-800 mb-1">Session Number</label>
            <input
              type="text"
              value={form.sessionNumber}
              onChange={(e) => update('sessionNumber', e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <SelectField
            label="Observation Status"
            value={form.observationStatus}
            onChange={(v) => update('observationStatus', v as ObservationSubmission['observationStatus'])}
            options={['Completed', 'Partial', 'Double-scored']}
            required
          />
          <div>
            <label className="block text-sm font-medium text-slate-800 mb-1">Start Time</label>
            <input
              type="time"
              value={form.startTime}
              onChange={(e) => update('startTime', e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-800 mb-1">End Time</label>
            <input
              type="time"
              value={form.endTime}
              onChange={(e) => update('endTime', e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
      )}

      {step === 1 && (
        <RatingGrid
          items={[
            { key: 'b1_binsAvailable', text: '1. Colour-coded waste containers are available at the point of waste generation.' },
            { key: 'b2_correctColours', text: '2. Containers have the correct colours according to the applicable Ghana national guideline.' },
            { key: 'b3_properlyLabelled', text: '3. Waste containers are properly labelled.' },
            { key: 'b4_infectiousSeparated', text: '4. Infectious waste is separated from general waste.' },
            { key: 'b5_sharpsInSafetyBox', text: '5. Used sharps are placed in puncture-resistant safety containers.' },
            { key: 'b6_notOverfilled', text: '6. Waste containers and sharps boxes are not overfilled.' },
            { key: 'b7_linersInUse', text: '7. Appropriate waste liners are present and in use.' },
            { key: 'b8_storageSecured', text: '8. Waste storage areas are secured and properly labelled.' },
          ]}
          options={OBS_OPTS}
          values={form as unknown as Record<string, string>}
          onChange={(k, v) => update(k as keyof ObservationSubmission, v as never)}
        />
      )}

      {step === 2 && (
        <div className="space-y-6">
          <RatingGrid
            items={[
              { key: 'c1_handHygieneAccessible', text: '1. Hand hygiene facilities are accessible.' },
              { key: 'c2_handHygienePerformed', text: '2. Hand hygiene is performed at appropriate moments.' },
              { key: 'c3_ppeAvailable', text: '3. Appropriate PPE is available for the task.' },
              { key: 'c4_ppeCorrectlyUsed', text: '4. Appropriate PPE is correctly used.' },
              { key: 'c5_safeInjection', text: '5. Safe injection practices are followed (new sterile equipment, no recapping).' },
              { key: 'c6_cleaningFollowed', text: '6. Required cleaning materials and disinfectants are available, and cleaning procedures are followed.' },
            ]}
            options={OBS_OPTS}
            values={form as unknown as Record<string, string>}
            onChange={(k, v) => update(k as keyof ObservationSubmission, v as never)}
          />

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Repeated Hand Hygiene Opportunities</h3>
            <p className="text-xs text-slate-600">
              Record the total number of applicable hand hygiene opportunities observed and how many were complied with.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Total Applicable Opportunities
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.c2_opportunitiesTotal}
                  onChange={(e) =>
                    update('c2_opportunitiesTotal', e.target.value === '' ? '' : Number(e.target.value))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Opportunities Complied With
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.c2_opportunitiesComplied}
                  onChange={(e) =>
                    update('c2_opportunitiesComplied', e.target.value === '' ? '' : Number(e.target.value))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <label className="block text-sm font-medium text-slate-800">
            Section D: Factual Observer Notes (Optional)
          </label>
          <p className="text-xs text-slate-500">
            Do not record patient names, medical record numbers, or other identifiable patient information.
          </p>
          <textarea
            rows={4}
            value={form.notes}
            onChange={(e) => update('notes', e.target.value)}
            placeholder="Enter factual observations only..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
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
            Submit Observation
          </button>
        )}
      </div>
    </div>
  );
};
