import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { ProgressBar, RadioGroup, RatingGrid, SelectField } from '../components/FormControls';
import { submitWorker } from '../services/api';
import type { WorkerSubmission } from '../types/research';

const INITIAL_STATE: WorkerSubmission = {
  workerId: '',
  facilityCode: '',
  departmentCode: '',
  questionnaireDate: new Date().toISOString().slice(0, 10),
  consentConfirmed: false,
  submittedAt: '',
  a1_sex: '',
  a2_ageGroup: '',
  a3_professionalCategory: '',
  a3_other: '',
  a4_education: '',
  a5_experienceHealthcare: '',
  a6_tenureFacility: '',
  a7_departmentArea: '',
  a7_other: '',
  b1: '', b2: '', b3: '', b4: '', b5: '', b6: '', b7: '',
  c1: '', c2: '', c3: '', c4: '', c5: '', c6: '',
  d1: '', d2: '', d3: '', d4: '', d5: '',
  e1: '', e2: '', e3: '', e4: '', e5: '', e6: '',
  f1_sharpsInjury12m: '',
  f2_reportedInjury: '',
  g1_wasteTraining: '',
  g2_ipcTraining2y: '',
  g3_wasteGuidelineDept: '',
  g4_ipcProtocolDept: '',
  g5_supervisorCheck3m: '',
  g6_workloadAffectsIpc: '',
  h1: '', h2: '', h3: '', h4: '', h5: '', h6: '', h7: '', h8: '', h9: '',
};

const STEPS = [
  'Introduction & Consent',
  'Section A: Socio-Demographic & Professional',
  'Section B: Knowledge of Waste Segregation',
  'Section C: Self-Reported Waste Practices',
  'Section D: Knowledge of IPC',
  'Section E: Self-Reported IPC Practices',
  'Section F: Sharps Injury',
  'Section G: Training & Working Conditions',
  'Section H: Attitudes, Norms & Control',
  'Review & Submit',
];

const KNOWLEDGE_OPTS = ['True', 'False', 'Do not know'];
const FREQ_OPTS = ['Never', 'Rarely', 'Sometimes', 'Often', 'Always', 'Not applicable'];
const LIKERT_OPTS = ['Strongly disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly agree'];
const YES_NO_DK = ['Yes', 'No', 'Do not know'];

export const Form1Worker: React.FC = () => {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<WorkerSubmission>(INITIAL_STATE);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedId, setSubmittedId] = useState('');

  const update = <K extends keyof WorkerSubmission>(key: K, val: WorkerSubmission[K]) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const isIneligible = form.a6_tenureFacility === 'Less than 6 months';

  const getUnanswered = (): string[] => {
    const missing: string[] = [];
    if (!form.facilityCode.trim()) missing.push('Facility Code');
    if (!form.departmentCode.trim()) missing.push('Department Code');
    if (!form.consentConfirmed) missing.push('Participant Consent');
    if (!form.a1_sex) missing.push('A1. Sex');
    if (!form.a2_ageGroup) missing.push('A2. Age group');
    if (!form.a3_professionalCategory) missing.push('A3. Professional category');
    if (!form.a4_education) missing.push('A4. Educational qualification');
    if (!form.a5_experienceHealthcare) missing.push('A5. Years of experience');
    if (!form.a6_tenureFacility) missing.push('A6. Tenure at this facility');
    if (!form.a7_departmentArea) missing.push('A7. Current department');
    (['b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7'] as const).forEach((k) => {
      if (!form[k]) missing.push(k.toUpperCase());
    });
    (['c1', 'c2', 'c3', 'c4', 'c5', 'c6'] as const).forEach((k) => {
      if (!form[k]) missing.push(k.toUpperCase());
    });
    (['d1', 'd2', 'd3', 'd4', 'd5'] as const).forEach((k) => {
      if (!form[k]) missing.push(k.toUpperCase());
    });
    (['e1', 'e2', 'e3', 'e4', 'e5', 'e6'] as const).forEach((k) => {
      if (!form[k]) missing.push(k.toUpperCase());
    });
    if (!form.f1_sharpsInjury12m) missing.push('F1. Sharps injury');
    if (form.f1_sharpsInjury12m === 'Yes' && !form.f2_reportedInjury) missing.push('F2. Reported injury');
    if (!form.g1_wasteTraining) missing.push('G1');
    if (!form.g2_ipcTraining2y) missing.push('G2');
    if (!form.g3_wasteGuidelineDept) missing.push('G3');
    if (!form.g4_ipcProtocolDept) missing.push('G4');
    if (!form.g5_supervisorCheck3m) missing.push('G5');
    if (!form.g6_workloadAffectsIpc) missing.push('G6');
    (['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'h7', 'h8', 'h9'] as const).forEach((k) => {
      if (!form[k]) missing.push(k.toUpperCase());
    });
    return missing;
  };

  const handleSubmit = async () => {
    setError('');
    if (isIneligible) {
      setError('Participant is ineligible (worked at this facility for less than 6 months).');
      return;
    }
    const missing = getUnanswered();
    if (missing.length > 0) {
      setError(`Please complete all required fields before submitting: ${missing.slice(0, 8).join(', ')}${missing.length > 8 ? ` (+${missing.length - 8} more)` : ''}`);
      return;
    }
    setSubmitting(true);
    try {
      const res = await submitWorker(form);
      if (res.ok && res.id) {
        setSubmittedId(res.id);
      } else {
        setError(res.error || 'Submission failed.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error during submission.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedId) {
    return (
      <div className="max-w-2xl mx-auto rounded-2xl bg-white border border-emerald-200 p-8 text-center space-y-4 shadow-sm">
        <CheckCircle2 className="w-12 h-12 text-emerald-700 mx-auto" />
        <h2 className="text-2xl font-bold text-slate-900">Questionnaire Submitted</h2>
        <p className="text-sm text-slate-600">
          Anonymous Worker Study ID: <strong className="text-emerald-800 font-mono">{submittedId}</strong>
        </p>
        <p className="text-xs text-slate-500">
          Responses and calculated scores have been recorded. No personal identifiers were stored.
        </p>
        <button
          onClick={() => {
            setForm(INITIAL_STATE);
            setSubmittedId('');
            setStep(0);
          }}
          className="rounded-xl bg-slate-900 text-white px-5 py-2.5 text-sm font-semibold hover:bg-emerald-800"
        >
          Start New Questionnaire
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
      <h1 className="text-xl font-bold text-slate-900 mb-1">
        Form 1: Healthcare Worker Questionnaire
      </h1>
      <p className="text-xs text-slate-500 mb-6">
        Expected completion: ~10–15 minutes • Anonymous &amp; Confidential
      </p>

      <ProgressBar currentStep={step} totalSteps={STEPS.length} stepTitle={STEPS[step]} />

      {step === 0 && (
        <div className="space-y-5">
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-5 space-y-3 text-sm text-slate-700">
            <h2 className="font-bold text-slate-900">Participant Information &amp; Consent</h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>Purpose:</strong> Academic research on healthcare waste segregation practices and infection prevention and control (IPC) compliance in Wa Municipality.
              </li>
              <li>
                <strong>Voluntary:</strong> Participation is completely voluntary. You may decline any question or stop at any time.
              </li>
              <li>
                <strong>Confidential &amp; Anonymous:</strong> Do not enter your name, phone number, or email. Responses are used strictly for academic research.
              </li>
              <li>
                <strong>Consent Procedure:</strong> This form does not replace the approved participant information sheet or written informed-consent procedure.
              </li>
            </ul>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
              <label className="block text-sm font-medium text-slate-800 mb-1">Questionnaire Date *</label>
              <input
                type="date"
                value={form.questionnaireDate}
                onChange={(e) => update('questionnaireDate', e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <label className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 cursor-pointer">
            <input
              type="checkbox"
              checked={form.consentConfirmed}
              onChange={(e) => update('consentConfirmed', e.target.checked)}
              className="mt-0.5 h-4 w-4 text-emerald-700"
            />
            <span className="text-sm text-slate-800">
              <strong>Participant Consent:</strong> I have read and understood the study information above, and I voluntarily consent to participate in this anonymous research.
            </span>
          </label>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-5">
          <RadioGroup
            label="A1. Sex"
            name="a1_sex"
            value={form.a1_sex}
            onChange={(v) => update('a1_sex', v as WorkerSubmission['a1_sex'])}
            options={['Male', 'Female', 'Prefer not to say']}
            inline
            required
          />
          <SelectField
            label="A2. Age group"
            value={form.a2_ageGroup}
            onChange={(v) => update('a2_ageGroup', v as WorkerSubmission['a2_ageGroup'])}
            options={['18–24 years', '25–34 years', '35–44 years', '45–54 years', '55 years and above']}
            required
          />
          <SelectField
            label="A3. Professional category"
            value={form.a3_professionalCategory}
            onChange={(v) => update('a3_professionalCategory', v)}
            options={[
              'Doctor / Medical Officer',
              'Nurse / Midwife',
              'Physician Assistant',
              'Community Health Nurse',
              'Laboratory Staff',
              'Theatre Staff',
              'Cleaner / Orderly / Sanitation Staff',
              'Waste Handler',
              'Disease Control / Public Health Personnel',
              'Other',
            ]}
            required
          />
          {form.a3_professionalCategory === 'Other' && (
            <input
              type="text"
              placeholder="Specify professional category"
              value={form.a3_other}
              onChange={(e) => update('a3_other', e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          )}
          <SelectField
            label="A4. Highest educational qualification"
            value={form.a4_education}
            onChange={(v) => update('a4_education', v)}
            options={['Certificate', 'Diploma', "Bachelor's Degree", 'Postgraduate Degree', 'Other']}
            required
          />
          <SelectField
            label="A5. Years of experience in healthcare"
            value={form.a5_experienceHealthcare}
            onChange={(v) => update('a5_experienceHealthcare', v)}
            options={['Less than 2 years', '2–5 years', '6–10 years', 'More than 10 years']}
            required
          />
          <SelectField
            label="A6. How long have you worked at this facility?"
            value={form.a6_tenureFacility}
            onChange={(v) => update('a6_tenureFacility', v as WorkerSubmission['a6_tenureFacility'])}
            options={['Less than 6 months', '6 months–2 years', 'More than 2–5 years', 'More than 5 years']}
            required
          />
          {isIneligible && (
            <div className="rounded-xl border border-red-300 bg-red-50 p-4 flex items-start gap-3 text-sm text-red-900">
              <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <strong>Ineligible Participant:</strong> Healthcare workers who have worked at this facility for less than 6 months are not eligible to complete this study questionnaire.
              </div>
            </div>
          )}
          <SelectField
            label="A7. Current department / service area"
            value={form.a7_departmentArea}
            onChange={(v) => update('a7_departmentArea', v)}
            options={[
              'Outpatient Department',
              'Maternity',
              'Laboratory',
              'Emergency / Treatment Area',
              'Dressing / Injection Room',
              'Inpatient Ward',
              'Theatre',
              'Other applicable service area',
            ]}
            required
          />
          {form.a7_departmentArea === 'Other applicable service area' && (
            <input
              type="text"
              placeholder="Specify department / service area"
              value={form.a7_other}
              onChange={(e) => update('a7_other', e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          )}
        </div>
      )}

      {step === 2 && (
        <RatingGrid
          items={[
            { key: 'b1', text: 'B1. Healthcare waste should be separated at the point where it is generated.' },
            { key: 'b2', text: 'B2. Used needles should be recapped before disposal to prevent injury.' },
            { key: 'b3', text: 'B3. Used sharps should be placed in puncture-resistant safety containers.' },
            { key: 'b4', text: 'B4. Blood-soaked dressings may be disposed of in general waste containers.' },
            { key: 'b5', text: 'B5. The person who generates healthcare waste is responsible for placing it in the appropriate container.' },
            { key: 'b6', text: 'B6. Infectious and general waste may be mixed in one container to save disposal bags.' },
            { key: 'b7', text: "B7. Colour-coded containers should be used according to Ghana's national healthcare waste management guidelines." },
          ]}
          options={KNOWLEDGE_OPTS}
          values={form as unknown as Record<string, string>}
          onChange={(k, v) => update(k as keyof WorkerSubmission, v as never)}
        />
      )}

      {step === 3 && (
        <RatingGrid
          items={[
            { key: 'c1', text: 'C1. I separate infectious and general waste at the point where it is generated.' },
            { key: 'c2', text: 'C2. I place used sharps immediately into puncture-resistant safety containers.' },
            { key: 'c3', text: 'C3. I use the correct colour-coded container for each category of waste.' },
            { key: 'c4', text: 'C4. I check that waste containers are properly labelled before disposing of waste.' },
            { key: 'c5', text: 'C5. I ensure that full or overfilled waste containers are reported or replaced promptly.' },
            { key: 'c6', text: 'C6. I avoid mixing hazardous and non-hazardous healthcare waste.' },
          ]}
          options={FREQ_OPTS}
          values={form as unknown as Record<string, string>}
          onChange={(k, v) => update(k as keyof WorkerSubmission, v as never)}
        />
      )}

      {step === 4 && (
        <RatingGrid
          items={[
            { key: 'd1', text: 'D1. Standard precautions should be applied to all patients, regardless of their known infection status.' },
            { key: 'd2', text: 'D2. Wearing gloves removes the need to perform hand hygiene.' },
            { key: 'd3', text: 'D3. Hand hygiene should be performed before a clean or aseptic procedure.' },
            { key: 'd4', text: "D4. Hand hygiene should be performed after contact with a patient's surroundings." },
            { key: 'd5', text: 'D5. A syringe may be reused on the same patient if the needle is changed.' },
          ]}
          options={KNOWLEDGE_OPTS}
          values={form as unknown as Record<string, string>}
          onChange={(k, v) => update(k as keyof WorkerSubmission, v as never)}
        />
      )}

      {step === 5 && (
        <RatingGrid
          items={[
            { key: 'e1', text: 'E1. I perform hand hygiene before touching a patient and before clean or aseptic procedures.' },
            { key: 'e2', text: "E2. I perform hand hygiene after touching a patient, after body-fluid exposure and after contact with the patient's surroundings." },
            { key: 'e3', text: 'E3. I use appropriate personal protective equipment (PPE) for the task I perform.' },
            { key: 'e4', text: 'E4. I use a new sterile needle and syringe for every injection.' },
            { key: 'e5', text: 'E5. I handle needles safely without recapping, bending or breaking them.' },
            { key: 'e6', text: 'E6. I clean and disinfect surfaces or equipment as required after patients or procedures.' },
          ]}
          options={FREQ_OPTS}
          values={form as unknown as Record<string, string>}
          onChange={(k, v) => update(k as keyof WorkerSubmission, v as never)}
        />
      )}

      {step === 6 && (
        <div className="space-y-5">
          <RadioGroup
            label="F1. Have you experienced a needle-stick or other sharps injury within the past 12 months?"
            name="f1"
            value={form.f1_sharpsInjury12m}
            onChange={(v) => update('f1_sharpsInjury12m', v as 'Yes' | 'No')}
            options={['Yes', 'No']}
            inline
            required
          />
          {form.f1_sharpsInjury12m === 'Yes' && (
            <RadioGroup
              label="F2. Did you report the injury through the appropriate facility reporting procedure?"
              name="f2"
              value={form.f2_reportedInjury}
              onChange={(v) => update('f2_reportedInjury', v as 'Yes' | 'No' | 'Not sure')}
              options={['Yes', 'No', 'Not sure']}
              inline
              required
            />
          )}
        </div>
      )}

      {step === 7 && (
        <div className="space-y-5">
          <RadioGroup
            label="G1. Have you received formal healthcare waste management training?"
            name="g1"
            value={form.g1_wasteTraining}
            onChange={(v) => update('g1_wasteTraining', v as WorkerSubmission['g1_wasteTraining'])}
            options={YES_NO_DK}
            inline
            required
          />
          <RadioGroup
            label="G2. Have you received IPC training within the past two years?"
            name="g2"
            value={form.g2_ipcTraining2y}
            onChange={(v) => update('g2_ipcTraining2y', v as WorkerSubmission['g2_ipcTraining2y'])}
            options={YES_NO_DK}
            inline
            required
          />
          <RadioGroup
            label="G3. Is a written healthcare waste management guideline available in your department?"
            name="g3"
            value={form.g3_wasteGuidelineDept}
            onChange={(v) => update('g3_wasteGuidelineDept', v as WorkerSubmission['g3_wasteGuidelineDept'])}
            options={YES_NO_DK}
            inline
            required
          />
          <RadioGroup
            label="G4. Is a written IPC protocol available in your department?"
            name="g4"
            value={form.g4_ipcProtocolDept}
            onChange={(v) => update('g4_ipcProtocolDept', v as WorkerSubmission['g4_ipcProtocolDept'])}
            options={YES_NO_DK}
            inline
            required
          />
          <RadioGroup
            label="G5. Has your supervisor checked waste handling or IPC practices in your department within the past three months?"
            name="g5"
            value={form.g5_supervisorCheck3m}
            onChange={(v) => update('g5_supervisorCheck3m', v as WorkerSubmission['g5_supervisorCheck3m'])}
            options={YES_NO_DK}
            inline
            required
          />
          <RadioGroup
            label="G6. My workload or time pressure affects my ability to follow IPC guidelines."
            name="g6"
            value={form.g6_workloadAffectsIpc}
            onChange={(v) => update('g6_workloadAffectsIpc', v as WorkerSubmission['g6_workloadAffectsIpc'])}
            options={LIKERT_OPTS}
            inline
            required
          />
        </div>
      )}

      {step === 8 && (
        <RatingGrid
          items={[
            { key: 'h1', text: 'H1. Correct waste segregation protects me and my colleagues from harm.' },
            { key: 'h2', text: 'H2. Following IPC guidelines is worth the extra effort required.' },
            { key: 'h3', text: 'H3. Unsafe handling of healthcare waste can cause serious harm.' },
            { key: 'h4', text: 'H4. My supervisor expects me to segregate healthcare waste correctly.' },
            { key: 'h5', text: 'H5. My colleagues generally segregate waste correctly and follow IPC guidelines.' },
            { key: 'h6', text: 'H6. People important to me at work think I should always follow IPC guidelines.' },
            { key: 'h7', text: 'H7. I am confident that I can segregate waste correctly even when I am busy.' },
            { key: 'h8', text: 'H8. I have the materials and facilities needed to comply with IPC guidelines.' },
            { key: 'h9', text: 'H9. It is easy to comply with waste segregation and IPC procedures in my department.' },
          ]}
          options={LIKERT_OPTS}
          values={form as unknown as Record<string, string>}
          onChange={(k, v) => update(k as keyof WorkerSubmission, v as never)}
        />
      )}

      {step === 9 && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Review Before Submission</h2>
          {getUnanswered().length === 0 ? (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-900">
              All required questions have been answered. You may submit the questionnaire now.
            </div>
          ) : (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-900">
              <strong>Unanswered required items ({getUnanswered().length}):</strong>{' '}
              {getUnanswered().join(', ')}
            </div>
          )}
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
            disabled={isIneligible}
            onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-40"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            disabled={submitting || isIneligible}
            onClick={handleSubmit}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            Submit Questionnaire
          </button>
        )}
      </div>
    </div>
  );
};
