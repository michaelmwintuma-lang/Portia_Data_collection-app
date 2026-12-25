import type {
  AppDataset,
  DepartmentSubmission,
  FacilitySubmission,
  ObservationSubmission,
  WorkerSubmission,
} from '../types/research';
import {
  calculateDepartmentScore,
  calculateObservationScore,
  calculateWorkerScore,
} from '../utils/scoring';

const STORAGE_KEYS = {
  GAS_URL: 'wa_research_gas_url',
  LOCAL_TEST_MODE: 'wa_research_local_test_mode',
  LOCAL_DATASET: 'wa_research_local_test_dataset',
};

const EMPTY_DATASET: AppDataset = {
  workers: [],
  workerScores: [],
  observations: [],
  observationScores: [],
  facilities: [],
  departments: [],
  departmentScores: [],
  auditLog: [],
};

const DEFAULT_GAS_URL =
  'https://script.google.com/macros/s/AKfycby_-Dt_xukaLBWEis_yQtEGjG2Cxl6R9s5IHh_xxjzj8qQ1ibJEFfU4o5E42urRUaCM/exec';

export function getGasUrl(): string {
  const raw = localStorage.getItem(STORAGE_KEYS.GAS_URL) || import.meta.env.VITE_GAS_WEBAPP_URL || DEFAULT_GAS_URL;
  return raw.startsWith('http://') ? raw.replace('http://', 'https://') : raw;
}

export function setGasUrl(url: string): void {
  const trimmed = url.trim();
  const secured = trimmed.startsWith('http://') ? trimmed.replace('http://', 'https://') : trimmed;
  localStorage.setItem(STORAGE_KEYS.GAS_URL, secured);
}

export function isLocalTestMode(): boolean {
  return localStorage.getItem(STORAGE_KEYS.LOCAL_TEST_MODE) === 'true';
}

export function setLocalTestMode(enabled: boolean): void {
  localStorage.setItem(STORAGE_KEYS.LOCAL_TEST_MODE, enabled ? 'true' : 'false');
}

function getLocalDataset(): AppDataset {
  const raw = localStorage.getItem(STORAGE_KEYS.LOCAL_DATASET);
  if (!raw) return structuredClone(EMPTY_DATASET);
  try {
    return JSON.parse(raw) as AppDataset;
  } catch {
    return structuredClone(EMPTY_DATASET);
  }
}

function saveLocalDataset(ds: AppDataset): void {
  localStorage.setItem(STORAGE_KEYS.LOCAL_DATASET, JSON.stringify(ds));
}

export function clearLocalTestDataset(): void {
  localStorage.removeItem(STORAGE_KEYS.LOCAL_DATASET);
}

function pad(n: number, size: number): string {
  let s = String(n);
  while (s.length < size) s = '0' + s;
  return s;
}

async function postToGas(action: string, payload: unknown, score?: unknown): Promise<{ ok: boolean; id?: string; error?: string }> {
  const url = getGasUrl();
  if (!url) {
    return {
      ok: false,
      error: 'Google Apps Script Web App URL is not configured. Go to Settings / Researcher Access to configure it, or enable Local Test Mode for development.',
    };
  }
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action, payload, score }),
  });
  return (await res.json()) as { ok: boolean; id?: string; error?: string };
}

export async function submitWorker(data: WorkerSubmission): Promise<{ ok: boolean; id?: string; error?: string }> {
  const score = calculateWorkerScore(data);
  if (isLocalTestMode()) {
    const ds = getLocalDataset();
    const id = `W${pad(ds.workers.length + 1, 3)}`;
    const record = { ...data, workerId: id, submittedAt: new Date().toISOString() };
    ds.workers.push(record);
    ds.workerScores.push({ ...score, workerId: id });
    ds.auditLog.push({
      timestamp: new Date().toISOString(),
      action: 'CREATE (TEST)',
      entityType: 'Worker',
      entityId: id,
      actorCode: data.facilityCode,
      details: 'Saved in Local Test Mode',
    });
    saveLocalDataset(ds);
    return { ok: true, id };
  }
  return postToGas('submitWorker', data, score);
}

export async function submitObservation(data: ObservationSubmission): Promise<{ ok: boolean; id?: string; error?: string }> {
  const score = calculateObservationScore(data);
  if (isLocalTestMode()) {
    const ds = getLocalDataset();
    const count = ds.observations.filter((o) => o.departmentCode === data.departmentCode).length + 1;
    const id = `${data.departmentCode}-O${pad(count, 3)}`;
    const record = { ...data, observationId: id, submittedAt: new Date().toISOString() };
    ds.observations.push(record);
    ds.observationScores.push({ ...score, observationId: id });
    ds.auditLog.push({
      timestamp: new Date().toISOString(),
      action: 'CREATE (TEST)',
      entityType: 'Observation',
      entityId: id,
      actorCode: data.observerCode,
      details: 'Saved in Local Test Mode',
    });
    saveLocalDataset(ds);
    return { ok: true, id };
  }
  return postToGas('submitObservation', data, score);
}

export async function submitFacility(data: FacilitySubmission): Promise<{ ok: boolean; id?: string; error?: string }> {
  if (isLocalTestMode()) {
    const ds = getLocalDataset();
    const code = data.facilityCode || `F${pad(ds.facilities.length + 1, 3)}`;
    if (ds.facilities.some((f) => f.facilityCode === code)) {
      return { ok: false, error: `Duplicate facility code: ${code}` };
    }
    const record = { ...data, facilityCode: code, submittedAt: new Date().toISOString() };
    ds.facilities.push(record);
    ds.auditLog.push({
      timestamp: new Date().toISOString(),
      action: 'CREATE (TEST)',
      entityType: 'Facility',
      entityId: code,
      actorCode: data.researcherCode,
      details: 'Saved in Local Test Mode',
    });
    saveLocalDataset(ds);
    return { ok: true, id: code };
  }
  return postToGas('submitFacility', data);
}

export async function submitDepartment(data: DepartmentSubmission): Promise<{ ok: boolean; id?: string; error?: string }> {
  const score = calculateDepartmentScore(data);
  if (isLocalTestMode()) {
    const ds = getLocalDataset();
    const count = ds.departments.filter((d) => d.departmentCode === data.departmentCode).length + 1;
    const id = `${data.departmentCode}-A${pad(count, 3)}`;
    const record = { ...data, assessmentId: id, submittedAt: new Date().toISOString() };
    ds.departments.push(record);
    ds.departmentScores.push({ ...score, assessmentId: id });
    ds.auditLog.push({
      timestamp: new Date().toISOString(),
      action: 'CREATE (TEST)',
      entityType: 'Department',
      entityId: id,
      actorCode: data.researcherCode,
      details: 'Saved in Local Test Mode',
    });
    saveLocalDataset(ds);
    return { ok: true, id };
  }
  return postToGas('submitDepartment', data, score);
}

export async function fetchDataset(password: string): Promise<{ ok: boolean; data?: AppDataset; error?: string }> {
  if (isLocalTestMode()) {
    if (!password) {
      return { ok: false, error: 'Researcher password is required.' };
    }
    return { ok: true, data: getLocalDataset() };
  }
  const url = getGasUrl();
  if (!url) {
    return { ok: false, error: 'Google Apps Script Web App URL is not configured.' };
  }
  const res = await fetch(`${url}?action=dataset&password=${encodeURIComponent(password)}`);
  return (await res.json()) as { ok: boolean; data?: AppDataset; error?: string };
}

export async function pingGas(): Promise<{ ok: boolean; message?: string; error?: string }> {
  const url = getGasUrl();
  if (!url) return { ok: false, error: 'No URL configured' };
  const res = await fetch(`${url}?action=ping`);
  return (await res.json()) as { ok: boolean; message?: string; error?: string };
}
