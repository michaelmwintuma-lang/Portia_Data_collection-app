import type {
  DepartmentScore,
  DepartmentSubmission,
  FrequencyOption,
  KnowledgeOption,
  ObservationScore,
  ObservationStatusOption,
  ObservationSubmission,
  ResourceAvailabilityOption,
  WorkerScore,
  WorkerSubmission,
} from '../types/research';

/**
 * Answer keys for Knowledge sections.
 * Stored separately and configurable; must be verified against
 * Ghana National Healthcare Waste Management Guidelines before fieldwork.
 */
export const WASTE_KNOWLEDGE_KEY: Record<'b1' | 'b2' | 'b3' | 'b4' | 'b5' | 'b6' | 'b7', 'True' | 'False'> = {
  b1: 'True',  // Separated at point of generation
  b2: 'False', // Used needles should NOT be recapped
  b3: 'True',  // Used sharps in puncture-resistant safety containers
  b4: 'False', // Blood-soaked dressings are infectious, NOT general waste
  b5: 'True',  // Generator is responsible for placing in appropriate container
  b6: 'False', // Infectious and general waste must NOT be mixed
  b7: 'True',  // Colour-coded containers per Ghana national guidelines
};

export const IPC_KNOWLEDGE_KEY: Record<'d1' | 'd2' | 'd3' | 'd4' | 'd5', 'True' | 'False'> = {
  d1: 'True',  // Standard precautions for all patients
  d2: 'False', // Wearing gloves does NOT remove need for hand hygiene
  d3: 'True',  // Hand hygiene before clean/aseptic procedure
  d4: 'True',  // Hand hygiene after contact with patient's surroundings
  d5: 'False', // Syringe must NEVER be reused even if needle is changed
};

const FREQUENCY_WEIGHTS: Record<Exclude<FrequencyOption, 'Not applicable'>, number> = {
  Never: 1,
  Rarely: 2,
  Sometimes: 3,
  Often: 4,
  Always: 5,
};

function scoreKnowledgeSection<K extends string>(
  answers: Record<K, KnowledgeOption | ''>,
  key: Record<K, 'True' | 'False'>
) {
  let correct = 0;
  let attempted = 0;
  let doNotKnow = 0;

  (Object.keys(key) as K[]).forEach((q) => {
    const ans = answers[q];
    if (!ans) return;
    attempted += 1;
    if (ans === 'Do not know') {
      doNotKnow += 1;
    } else if (ans === key[q]) {
      correct += 1;
    }
  });

  const pct = attempted > 0 ? Math.round((correct / attempted) * 1000) / 10 : null;
  return { correct, attempted, doNotKnow, pct };
}

function scorePracticeSection(items: (FrequencyOption | '')[]) {
  let earned = 0;
  let applicableCount = 0;

  items.forEach((ans) => {
    if (!ans || ans === 'Not applicable') return;
    applicableCount += 1;
    earned += FREQUENCY_WEIGHTS[ans];
  });

  const max = applicableCount * 5;
  const pct = max > 0 ? Math.round((earned / max) * 1000) / 10 : null;
  return { earned, max, applicableCount, pct };
}

export function calculateWorkerScore(w: WorkerSubmission): WorkerScore {
  const wasteK = scoreKnowledgeSection(
    { b1: w.b1, b2: w.b2, b3: w.b3, b4: w.b4, b5: w.b5, b6: w.b6, b7: w.b7 },
    WASTE_KNOWLEDGE_KEY
  );
  const ipcK = scoreKnowledgeSection(
    { d1: w.d1, d2: w.d2, d3: w.d3, d4: w.d4, d5: w.d5 },
    IPC_KNOWLEDGE_KEY
  );
  const wasteP = scorePracticeSection([w.c1, w.c2, w.c3, w.c4, w.c5, w.c6]);
  const ipcP = scorePracticeSection([w.e1, w.e2, w.e3, w.e4, w.e5, w.e6]);

  return {
    workerId: w.workerId,
    facilityCode: w.facilityCode,
    departmentCode: w.departmentCode,
    wasteKnowledgeCorrect: wasteK.correct,
    wasteKnowledgeAttempted: wasteK.attempted,
    wasteKnowledgeDoNotKnow: wasteK.doNotKnow,
    wasteKnowledgePct: wasteK.pct,
    ipcKnowledgeCorrect: ipcK.correct,
    ipcKnowledgeAttempted: ipcK.attempted,
    ipcKnowledgeDoNotKnow: ipcK.doNotKnow,
    ipcKnowledgePct: ipcK.pct,
    wastePracticeEarned: wasteP.earned,
    wastePracticeMax: wasteP.max,
    wastePracticeApplicableCount: wasteP.applicableCount,
    wastePracticePct: wasteP.pct,
    ipcPracticeEarned: ipcP.earned,
    ipcPracticeMax: ipcP.max,
    ipcPracticeApplicableCount: ipcP.applicableCount,
    ipcPracticePct: ipcP.pct,
    calculatedAt: new Date().toISOString(),
  };
}

function scoreObservationIndicators(items: (ObservationStatusOption | '')[]) {
  let compliant = 0;
  let applicable = 0;

  items.forEach((status) => {
    if (!status || status === 'Not applicable' || status === 'Not observed') return;
    applicable += 1;
    if (status === 'Compliant') compliant += 1;
  });

  const pct = applicable > 0 ? Math.round((compliant / applicable) * 1000) / 10 : null;
  return { compliant, applicable, pct };
}

export function calculateObservationScore(obs: ObservationSubmission): ObservationScore {
  const waste = scoreObservationIndicators([
    obs.b1_binsAvailable,
    obs.b2_correctColours,
    obs.b3_properlyLabelled,
    obs.b4_infectiousSeparated,
    obs.b5_sharpsInSafetyBox,
    obs.b6_notOverfilled,
    obs.b7_linersInUse,
    obs.b8_storageSecured,
  ]);

  const ipc = scoreObservationIndicators([
    obs.c1_handHygieneAccessible,
    obs.c2_handHygienePerformed,
    obs.c3_ppeAvailable,
    obs.c4_ppeCorrectlyUsed,
    obs.c5_safeInjection,
    obs.c6_cleaningFollowed,
  ]);

  const oppTotal = typeof obs.c2_opportunitiesTotal === 'number' ? obs.c2_opportunitiesTotal : 0;
  const oppComplied = typeof obs.c2_opportunitiesComplied === 'number' ? obs.c2_opportunitiesComplied : 0;
  const hhPct = oppTotal > 0 ? Math.round((oppComplied / oppTotal) * 1000) / 10 : null;

  return {
    observationId: obs.observationId,
    facilityCode: obs.facilityCode,
    departmentCode: obs.departmentCode,
    wasteCompliant: waste.compliant,
    wasteApplicable: waste.applicable,
    wasteCompliancePct: waste.pct,
    ipcCompliant: ipc.compliant,
    ipcApplicable: ipc.applicable,
    ipcCompliancePct: ipc.pct,
    handHygieneOpportunitiesComplied: oppComplied,
    handHygieneOpportunitiesTotal: oppTotal,
    handHygienePct: hhPct,
    calculatedAt: new Date().toISOString(),
  };
}

export function calculateDepartmentScore(dept: DepartmentSubmission): DepartmentScore {
  const items: (ResourceAvailabilityOption | '')[] = [
    dept.r1_colourCodedBins,
    dept.r2_wasteLiners,
    dept.r3_sharpsContainers,
    dept.r4_ppeAvailable,
    dept.r5_handwashingFacilities,
    dept.r6_alcoholHandRub,
    dept.r7_wasteGuidelines,
    dept.r8_ipcProtocols,
    dept.r9_cleaningDisinfectants,
    dept.r10_storageSecuredLabelled,
  ];

  let functionalCount = 0;
  let inadequateCount = 0;
  let notAvailableCount = 0;
  let applicableCount = 0;

  items.forEach((val) => {
    if (!val || val === 'Not applicable') return;
    applicableCount += 1;
    if (val === 'Available and functional') functionalCount += 1;
    else if (val === 'Available but not functional / inadequate') inadequateCount += 1;
    else if (val === 'Not available') notAvailableCount += 1;
  });

  const availabilityPct =
    applicableCount > 0 ? Math.round((functionalCount / applicableCount) * 1000) / 10 : null;

  return {
    assessmentId: dept.assessmentId,
    facilityCode: dept.facilityCode,
    departmentCode: dept.departmentCode,
    functionalCount,
    inadequateCount,
    notAvailableCount,
    applicableCount,
    availabilityPct,
    calculatedAt: new Date().toISOString(),
  };
}
