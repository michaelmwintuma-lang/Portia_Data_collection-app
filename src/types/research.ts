export type RouteView =
  | 'home'
  | 'form1'
  | 'form2'
  | 'form3'
  | 'form4'
  | 'dashboard'
  | 'records'
  | 'export'
  | 'settings';

export type KnowledgeOption = 'True' | 'False' | 'Do not know';
export type FrequencyOption = 'Never' | 'Rarely' | 'Sometimes' | 'Often' | 'Always' | 'Not applicable';
export type LikertOption = 'Strongly disagree' | 'Disagree' | 'Neutral' | 'Agree' | 'Strongly agree';
export type YesNoUnknown = 'Yes' | 'No' | 'Do not know';
export type ObservationStatusOption = 'Compliant' | 'Non-compliant' | 'Not applicable' | 'Not observed';
export type ResourceAvailabilityOption =
  | 'Available and functional'
  | 'Available but not functional / inadequate'
  | 'Not available'
  | 'Not applicable';

export interface WorkerSubmission {
  workerId: string;
  facilityCode: string;
  departmentCode: string;
  questionnaireDate: string;
  consentConfirmed: boolean;
  submittedAt: string;

  // Section A
  a1_sex: 'Male' | 'Female' | 'Prefer not to say' | '';
  a2_ageGroup: '18–24 years' | '25–34 years' | '35–44 years' | '45–54 years' | '55 years and above' | '';
  a3_professionalCategory: string;
  a3_other: string;
  a4_education: string;
  a5_experienceHealthcare: string;
  a6_tenureFacility: 'Less than 6 months' | '6 months–2 years' | 'More than 2–5 years' | 'More than 5 years' | '';
  a7_departmentArea: string;
  a7_other: string;

  // Section B: Knowledge of Waste Segregation
  b1: KnowledgeOption | '';
  b2: KnowledgeOption | '';
  b3: KnowledgeOption | '';
  b4: KnowledgeOption | '';
  b5: KnowledgeOption | '';
  b6: KnowledgeOption | '';
  b7: KnowledgeOption | '';

  // Section C: Self-Reported Waste Segregation Practices
  c1: FrequencyOption | '';
  c2: FrequencyOption | '';
  c3: FrequencyOption | '';
  c4: FrequencyOption | '';
  c5: FrequencyOption | '';
  c6: FrequencyOption | '';

  // Section D: Knowledge of IPC
  d1: KnowledgeOption | '';
  d2: KnowledgeOption | '';
  d3: KnowledgeOption | '';
  d4: KnowledgeOption | '';
  d5: KnowledgeOption | '';

  // Section E: Self-Reported IPC Practices
  e1: FrequencyOption | '';
  e2: FrequencyOption | '';
  e3: FrequencyOption | '';
  e4: FrequencyOption | '';
  e5: FrequencyOption | '';
  e6: FrequencyOption | '';

  // Section F: Sharps Injury
  f1_sharpsInjury12m: 'Yes' | 'No' | '';
  f2_reportedInjury: 'Yes' | 'No' | 'Not sure' | '';

  // Section G: Training and Working Conditions
  g1_wasteTraining: YesNoUnknown | '';
  g2_ipcTraining2y: YesNoUnknown | '';
  g3_wasteGuidelineDept: YesNoUnknown | '';
  g4_ipcProtocolDept: YesNoUnknown | '';
  g5_supervisorCheck3m: YesNoUnknown | '';
  g6_workloadAffectsIpc: LikertOption | '';

  // Section H: Attitudes, Subjective Norms, Perceived Behavioural Control
  h1: LikertOption | '';
  h2: LikertOption | '';
  h3: LikertOption | '';
  h4: LikertOption | '';
  h5: LikertOption | '';
  h6: LikertOption | '';
  h7: LikertOption | '';
  h8: LikertOption | '';
  h9: LikertOption | '';
}

export interface WorkerScore {
  workerId: string;
  facilityCode: string;
  departmentCode: string;
  wasteKnowledgeCorrect: number;
  wasteKnowledgeAttempted: number;
  wasteKnowledgeDoNotKnow: number;
  wasteKnowledgePct: number | null;

  ipcKnowledgeCorrect: number;
  ipcKnowledgeAttempted: number;
  ipcKnowledgeDoNotKnow: number;
  ipcKnowledgePct: number | null;

  wastePracticeEarned: number;
  wastePracticeMax: number;
  wastePracticeApplicableCount: number;
  wastePracticePct: number | null;

  ipcPracticeEarned: number;
  ipcPracticeMax: number;
  ipcPracticeApplicableCount: number;
  ipcPracticePct: number | null;

  calculatedAt: string;
}

export interface ObservationSubmission {
  observationId: string;
  facilityCode: string;
  departmentCode: string;
  observerCode: string;
  observationDate: string;
  shift: 'Morning' | 'Afternoon' | 'Night' | '';
  weekend: 'Yes' | 'No' | '';
  sessionNumber: string;
  startTime: string;
  endTime: string;
  observationStatus: 'Completed' | 'Partial' | 'Double-scored' | '';
  submittedAt: string;

  // Section B: Observed Waste Segregation Practices
  b1_binsAvailable: ObservationStatusOption | '';
  b2_correctColours: ObservationStatusOption | '';
  b3_properlyLabelled: ObservationStatusOption | '';
  b4_infectiousSeparated: ObservationStatusOption | '';
  b5_sharpsInSafetyBox: ObservationStatusOption | '';
  b6_notOverfilled: ObservationStatusOption | '';
  b7_linersInUse: ObservationStatusOption | '';
  b8_storageSecured: ObservationStatusOption | '';

  // Section C: Observed IPC Compliance
  c1_handHygieneAccessible: ObservationStatusOption | '';
  c2_handHygienePerformed: ObservationStatusOption | '';
  c2_opportunitiesTotal: number | '';
  c2_opportunitiesComplied: number | '';
  c3_ppeAvailable: ObservationStatusOption | '';
  c4_ppeCorrectlyUsed: ObservationStatusOption | '';
  c5_safeInjection: ObservationStatusOption | '';
  c6_cleaningFollowed: ObservationStatusOption | '';

  // Section D: Observer Notes
  notes: string;
}

export interface ObservationScore {
  observationId: string;
  facilityCode: string;
  departmentCode: string;
  wasteCompliant: number;
  wasteApplicable: number;
  wasteCompliancePct: number | null;

  ipcCompliant: number;
  ipcApplicable: number;
  ipcCompliancePct: number | null;

  handHygieneOpportunitiesComplied: number;
  handHygieneOpportunitiesTotal: number;
  handHygienePct: number | null;

  calculatedAt: string;
}

export interface FacilitySubmission {
  facilityCode: string;
  facilityNameRestricted: string;
  assessmentDate: string;
  researcherCode: string;
  waMunicipalityConfirmed: boolean;
  submittedAt: string;

  b1_ownership: 'Public / Government' | 'Private' | '';
  b2_level: 'Hospital' | 'Health Centre' | 'Clinic' | 'CHPS Compound' | 'Other' | '';
  b2_other: string;
  b3_setting: 'Urban' | 'Peri-urban' | 'Rural' | '';
  b4_subMunicipalLocation: string;
  b4_other: string;
  b5_outpatient: 'Yes' | 'No' | '';
  b6_inpatient: 'Yes' | 'No' | '';
  b7_maternity: 'Yes' | 'No' | '';
  b8_laboratory: 'Yes' | 'No' | '';
  b9_emergency: 'Yes' | 'No' | '';
  b10_bedCapacity: string;
  b11_avgOutpatientAttendance: string;
  b11_referencePeriod: string;

  c1_wasteTreatment: string;
  c1_other: string;
  c2_collectionFrequency: string;
  c3_wasteGuidelineAvailable: 'Yes' | 'No' | 'Not verified' | '';
  c4_ipcProtocolAvailable: 'Yes' | 'No' | 'Not verified' | '';

  d1_ipcCommittee: 'Yes' | 'No' | 'Unknown' | '';
  d2_ipcCommitteeFunctional: 'Yes' | 'No' | 'Not verified' | 'Not applicable' | '';
  d3_managementSupport: 'Yes' | 'No' | 'Not verified' | '';
  d4_monitoringConducted: 'Yes' | 'No' | 'Not verified' | '';
  d5_findingsCommunicated: 'Yes' | 'No' | 'Not verified' | '';
  notes: string;
}

export interface DepartmentSubmission {
  assessmentId: string;
  facilityCode: string;
  departmentCode: string;
  departmentArea: string;
  departmentOther: string;
  assessmentDate: string;
  researcherCode: string;
  submittedAt: string;

  r1_colourCodedBins: ResourceAvailabilityOption | '';
  r2_wasteLiners: ResourceAvailabilityOption | '';
  r3_sharpsContainers: ResourceAvailabilityOption | '';
  r4_ppeAvailable: ResourceAvailabilityOption | '';
  r5_handwashingFacilities: ResourceAvailabilityOption | '';
  r6_alcoholHandRub: ResourceAvailabilityOption | '';
  r7_wasteGuidelines: ResourceAvailabilityOption | '';
  r8_ipcProtocols: ResourceAvailabilityOption | '';
  r9_cleaningDisinfectants: ResourceAvailabilityOption | '';
  r10_storageSecuredLabelled: ResourceAvailabilityOption | '';
  notes: string;
}

export interface DepartmentScore {
  assessmentId: string;
  facilityCode: string;
  departmentCode: string;
  functionalCount: number;
  inadequateCount: number;
  notAvailableCount: number;
  applicableCount: number;
  availabilityPct: number | null;
  calculatedAt: string;
}

export interface AuditLogEntry {
  timestamp: string;
  action: string;
  entityType: string;
  entityId: string;
  actorCode: string;
  details: string;
}

export interface AppDataset {
  workers: WorkerSubmission[];
  workerScores: WorkerScore[];
  observations: ObservationSubmission[];
  observationScores: ObservationScore[];
  facilities: FacilitySubmission[];
  departments: DepartmentSubmission[];
  departmentScores: DepartmentScore[];
  auditLog: AuditLogEntry[];
}
