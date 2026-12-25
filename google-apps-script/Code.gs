/**
 * Google Apps Script Backend for:
 * "Waste Segregation Practices and Infection Control Compliance Among Healthcare Workers:
 *  A Multi-Facility Study in Wa Municipality, Upper West Region, Ghana"
 * Researcher: Yagason Portia | SD Dombo University of Business and Integrated Development Studies
 *
 * DEPLOYMENT:
 * 1. Create a new Google Sheet.
 * 2. Open Extensions > Apps Script.
 * 3. Paste this entire file into Code.gs.
 * 4. Run `initializeSpreadsheet()` once to create all 10 tabs and headers.
 * 5. Set Script Property `RESEARCHER_PASSWORD` (Project Settings > Script Properties) or use default `WaResearch2026!`.
 * 6. Deploy > New deployment > Web app > Execute as: Me > Who has access: Anyone.
 * 7. Copy the Web App URL into the React app's Settings / Researcher Access page.
 */

const TABS = {
  WORKERS: 'Workers',
  OBSERVATIONS: 'Observations',
  FACILITIES: 'Facilities',
  DEPARTMENTS: 'Departments',
  WORKER_SCORES: 'Worker Scores',
  OBSERVATION_SCORES: 'Observation Scores',
  DEPARTMENT_SCORES: 'Department Scores',
  FACILITY_SUMMARY: 'Facility Summary',
  DASHBOARD_DATA: 'Dashboard Data',
  AUDIT_LOG: 'Audit Log',
};

const HEADERS = {
  [TABS.WORKERS]: [
    'workerId', 'facilityCode', 'departmentCode', 'questionnaireDate', 'consentConfirmed', 'submittedAt',
    'a1_sex', 'a2_ageGroup', 'a3_professionalCategory', 'a3_other', 'a4_education', 'a5_experienceHealthcare',
    'a6_tenureFacility', 'a7_departmentArea', 'a7_other',
    'b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7',
    'c1', 'c2', 'c3', 'c4', 'c5', 'c6',
    'd1', 'd2', 'd3', 'd4', 'd5',
    'e1', 'e2', 'e3', 'e4', 'e5', 'e6',
    'f1_sharpsInjury12m', 'f2_reportedInjury',
    'g1_wasteTraining', 'g2_ipcTraining2y', 'g3_wasteGuidelineDept', 'g4_ipcProtocolDept', 'g5_supervisorCheck3m', 'g6_workloadAffectsIpc',
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'h7', 'h8', 'h9'
  ],
  [TABS.OBSERVATIONS]: [
    'observationId', 'facilityCode', 'departmentCode', 'observerCode', 'observationDate', 'shift',
    'weekend', 'sessionNumber', 'startTime', 'endTime', 'observationStatus', 'submittedAt',
    'b1_binsAvailable', 'b2_correctColours', 'b3_properlyLabelled', 'b4_infectiousSeparated',
    'b5_sharpsInSafetyBox', 'b6_notOverfilled', 'b7_linersInUse', 'b8_storageSecured',
    'c1_handHygieneAccessible', 'c2_handHygienePerformed', 'c2_opportunitiesTotal', 'c2_opportunitiesComplied',
    'c3_ppeAvailable', 'c4_ppeCorrectlyUsed', 'c5_safeInjection', 'c6_cleaningFollowed', 'notes'
  ],
  [TABS.FACILITIES]: [
    'facilityCode', 'facilityNameRestricted', 'assessmentDate', 'researcherCode', 'waMunicipalityConfirmed', 'submittedAt',
    'b1_ownership', 'b2_level', 'b2_other', 'b3_setting', 'b4_subMunicipalLocation', 'b4_other',
    'b5_outpatient', 'b6_inpatient', 'b7_maternity', 'b8_laboratory', 'b9_emergency',
    'b10_bedCapacity', 'b11_avgOutpatientAttendance', 'b11_referencePeriod',
    'c1_wasteTreatment', 'c1_other', 'c2_collectionFrequency', 'c3_wasteGuidelineAvailable', 'c4_ipcProtocolAvailable',
    'd1_ipcCommittee', 'd2_ipcCommitteeFunctional', 'd3_managementSupport', 'd4_monitoringConducted', 'd5_findingsCommunicated', 'notes'
  ],
  [TABS.DEPARTMENTS]: [
    'assessmentId', 'facilityCode', 'departmentCode', 'departmentArea', 'departmentOther', 'assessmentDate', 'researcherCode', 'submittedAt',
    'r1_colourCodedBins', 'r2_wasteLiners', 'r3_sharpsContainers', 'r4_ppeAvailable', 'r5_handwashingFacilities',
    'r6_alcoholHandRub', 'r7_wasteGuidelines', 'r8_ipcProtocols', 'r9_cleaningDisinfectants', 'r10_storageSecuredLabelled', 'notes'
  ],
  [TABS.WORKER_SCORES]: [
    'workerId', 'facilityCode', 'departmentCode',
    'wasteKnowledgeCorrect', 'wasteKnowledgeAttempted', 'wasteKnowledgeDoNotKnow', 'wasteKnowledgePct',
    'ipcKnowledgeCorrect', 'ipcKnowledgeAttempted', 'ipcKnowledgeDoNotKnow', 'ipcKnowledgePct',
    'wastePracticeEarned', 'wastePracticeMax', 'wastePracticeApplicableCount', 'wastePracticePct',
    'ipcPracticeEarned', 'ipcPracticeMax', 'ipcPracticeApplicableCount', 'ipcPracticePct', 'calculatedAt'
  ],
  [TABS.OBSERVATION_SCORES]: [
    'observationId', 'facilityCode', 'departmentCode',
    'wasteCompliant', 'wasteApplicable', 'wasteCompliancePct',
    'ipcCompliant', 'ipcApplicable', 'ipcCompliancePct',
    'handHygieneOpportunitiesComplied', 'handHygieneOpportunitiesTotal', 'handHygienePct', 'calculatedAt'
  ],
  [TABS.DEPARTMENT_SCORES]: [
    'assessmentId', 'facilityCode', 'departmentCode',
    'functionalCount', 'inadequateCount', 'notAvailableCount', 'applicableCount', 'availabilityPct', 'calculatedAt'
  ],
  [TABS.FACILITY_SUMMARY]: [
    'facilityCode', 'ownership', 'level', 'setting', 'workersCount', 'observationsCount', 'departmentsCount', 'updatedAt'
  ],
  [TABS.DASHBOARD_DATA]: ['metric', 'value', 'updatedAt'],
  [TABS.AUDIT_LOG]: ['timestamp', 'action', 'entityType', 'entityId', 'actorCode', 'details'],
};

function getResearcherPassword() {
  const props = PropertiesService.getScriptProperties();
  return props.getProperty('RESEARCHER_PASSWORD') || 'WaResearch2026!';
}

function initializeSpreadsheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(HEADERS).forEach((tabName) => {
    let sheet = ss.getSheetByName(tabName);
    if (!sheet) {
      sheet = ss.insertSheet(tabName);
    }
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS[tabName]);
      sheet.getRange(1, 1, 1, HEADERS[tabName].length).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }
  });
}

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
}

function sheetToObjects(sheetName) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet || sheet.getLastRow() < 2) return [];
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  return data.slice(1).map((row) => {
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = row[i];
    });
    return obj;
  });
}

function appendObject(sheetName, obj) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    initializeSpreadsheet();
    sheet = ss.getSheetByName(sheetName);
  }
  const headers = HEADERS[sheetName];
  const row = headers.map((h) => (obj[h] !== undefined && obj[h] !== null ? obj[h] : ''));
  sheet.appendRow(row);
}

function logAudit(action, entityType, entityId, actorCode, details) {
  appendObject(TABS.AUDIT_LOG, {
    timestamp: new Date().toISOString(),
    action: action,
    entityType: entityType,
    entityId: entityId,
    actorCode: actorCode || 'SYSTEM',
    details: details || '',
  });
}

function padNumber(num, size) {
  let s = String(num);
  while (s.length < size) s = '0' + s;
  return s;
}

function generateNextId(sheetName, idField, prefix, padSize) {
  const rows = sheetToObjects(sheetName);
  let maxNum = 0;
  rows.forEach((r) => {
    const val = String(r[idField] || '');
    if (val.indexOf(prefix) === 0) {
      const suffix = val.slice(prefix.length);
      const n = parseInt(suffix, 10);
      if (!isNaN(n) && n > maxNum) maxNum = n;
    }
  });
  return prefix + padNumber(maxNum + 1, padSize);
}

function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) || 'ping';
    if (action === 'ping') {
      return jsonResponse({ ok: true, message: 'Wa Municipality Research API active' });
    }
    if (action === 'meta') {
      const facilities = sheetToObjects(TABS.FACILITIES).map((f) => ({
        facilityCode: f.facilityCode,
        level: f.b2_level,
        ownership: f.b1_ownership,
        setting: f.b3_setting,
      }));
      const departments = sheetToObjects(TABS.DEPARTMENTS).map((d) => ({
        facilityCode: d.facilityCode,
        departmentCode: d.departmentCode,
        departmentArea: d.departmentArea,
      }));
      return jsonResponse({ ok: true, facilities: facilities, departments: departments });
    }
    if (action === 'dataset') {
      const password = (e && e.parameter && e.parameter.password) || '';
      if (password !== getResearcherPassword()) {
        return jsonResponse({ ok: false, error: 'Unauthorized: Invalid researcher password' });
      }
      return jsonResponse({
        ok: true,
        data: {
          workers: sheetToObjects(TABS.WORKERS),
          workerScores: sheetToObjects(TABS.WORKER_SCORES),
          observations: sheetToObjects(TABS.OBSERVATIONS),
          observationScores: sheetToObjects(TABS.OBSERVATION_SCORES),
          facilities: sheetToObjects(TABS.FACILITIES),
          departments: sheetToObjects(TABS.DEPARTMENTS),
          departmentScores: sheetToObjects(TABS.DEPARTMENT_SCORES),
          auditLog: sheetToObjects(TABS.AUDIT_LOG),
        },
      });
    }
    return jsonResponse({ ok: false, error: 'Unknown action' });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    const action = body.action;
    const payload = body.payload || {};
    const score = body.score || null;

    if (action === 'submitWorker') {
      if (!payload.consentConfirmed) {
        return jsonResponse({ ok: false, error: 'Consent confirmation is required.' });
      }
      if (payload.a6_tenureFacility === 'Less than 6 months') {
        return jsonResponse({ ok: false, error: 'Ineligible: Tenure at facility is less than 6 months.' });
      }
      const workerId = payload.workerId || generateNextId(TABS.WORKERS, 'workerId', 'W', 3);
      payload.workerId = workerId;
      payload.submittedAt = new Date().toISOString();
      appendObject(TABS.WORKERS, payload);
      if (score) {
        score.workerId = workerId;
        appendObject(TABS.WORKER_SCORES, score);
      }
      logAudit('CREATE', 'Worker', workerId, payload.facilityCode, 'Submitted worker questionnaire');
      return jsonResponse({ ok: true, id: workerId });
    }

    if (action === 'submitObservation') {
      const prefix = payload.departmentCode + '-O';
      const observationId = payload.observationId || generateNextId(TABS.OBSERVATIONS, 'observationId', prefix, 3);
      payload.observationId = observationId;
      payload.submittedAt = new Date().toISOString();
      appendObject(TABS.OBSERVATIONS, payload);
      if (score) {
        score.observationId = observationId;
        appendObject(TABS.OBSERVATION_SCORES, score);
      }
      logAudit('CREATE', 'Observation', observationId, payload.observerCode, 'Submitted observation checklist');
      return jsonResponse({ ok: true, id: observationId });
    }

    if (action === 'submitFacility') {
      if (!payload.waMunicipalityConfirmed) {
        return jsonResponse({ ok: false, error: 'Facility must be confirmed within Wa Municipality.' });
      }
      const existing = sheetToObjects(TABS.FACILITIES);
      const duplicate = existing.find((f) => f.facilityCode === payload.facilityCode);
      if (duplicate && !body.allowUpdate) {
        return jsonResponse({ ok: false, error: 'Duplicate facilityCode: ' + payload.facilityCode });
      }
      const facilityCode = payload.facilityCode || generateNextId(TABS.FACILITIES, 'facilityCode', 'F', 3);
      payload.facilityCode = facilityCode;
      payload.submittedAt = new Date().toISOString();
      appendObject(TABS.FACILITIES, payload);
      logAudit('CREATE', 'Facility', facilityCode, payload.researcherCode, 'Submitted facility assessment');
      return jsonResponse({ ok: true, id: facilityCode });
    }

    if (action === 'submitDepartment') {
      const deptCode = payload.departmentCode || (payload.facilityCode + '-D01');
      const prefix = deptCode + '-A';
      const assessmentId = payload.assessmentId || generateNextId(TABS.DEPARTMENTS, 'assessmentId', prefix, 3);
      payload.assessmentId = assessmentId;
      payload.submittedAt = new Date().toISOString();
      appendObject(TABS.DEPARTMENTS, payload);
      if (score) {
        score.assessmentId = assessmentId;
        appendObject(TABS.DEPARTMENT_SCORES, score);
      }
      logAudit('CREATE', 'Department', assessmentId, payload.researcherCode, 'Submitted department resource checklist');
      return jsonResponse({ ok: true, id: assessmentId });
    }

    return jsonResponse({ ok: false, error: 'Unknown action: ' + action });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}
