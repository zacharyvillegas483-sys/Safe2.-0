import {
  ParentCheckResponse,
  SafetyReport,
  SectionDashboardResponse,
  Student,
} from '../types';

const OFFLINE_STORAGE_KEY = 'shs_safelearner_offline_queue';
const OFFLINE_SIMULATION_KEY = 'shs_simulate_offline_mode';

export function isOfflineSimulated(): boolean {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem(OFFLINE_SIMULATION_KEY) === 'true';
}

export function setOfflineSimulated(val: boolean): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(OFFLINE_SIMULATION_KEY, val ? 'true' : 'false');
  window.dispatchEvent(new Event('shs_connection_status_change'));
}

export function isDeviceOnline(): boolean {
  if (typeof window === 'undefined') return true;
  return navigator.onLine && !isOfflineSimulated();
}

export function getOfflineQueue(): SafetyReport[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(OFFLINE_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Error reading offline queue:', e);
    return [];
  }
}

export function saveOfflineQueue(queue: SafetyReport[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(OFFLINE_STORAGE_KEY, JSON.stringify(queue));
    window.dispatchEvent(new Event('shs_offline_queue_change'));
  } catch (e) {
    console.error('Error writing offline queue:', e);
  }
}

export function addToOfflineQueue(report: SafetyReport): void {
  const queue = getOfflineQueue();
  // Ensure unique ID for queue item
  const queueItem: SafetyReport = {
    ...report,
    id: report.id || `offline-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    syncedOffline: true,
  };
  queue.push(queueItem);
  saveOfflineQueue(queue);
}

export async function submitSafetyReport(
  report: SafetyReport
): Promise<{ success: boolean; message: string; data: SafetyReport; queuedOffline?: boolean }> {
  // If offline or simulated offline, store in local queue immediately
  if (!isDeviceOnline()) {
    addToOfflineQueue(report);
    return {
      success: true,
      message: 'Network offline. Report saved securely to local device storage and queued for synchronization.',
      data: { ...report, syncedOffline: true },
      queuedOffline: true,
    };
  }

  try {
    const res = await fetch('/api/submit-status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(report),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `Server responded with status ${res.status}`);
    }

    const data = await res.json();
    return {
      success: true,
      message: data.message || 'Safety report recorded successfully.',
      data: data.data,
      queuedOffline: false,
    };
  } catch (error: any) {
    console.warn('Network submission failed, queueing report offline:', error);
    addToOfflineQueue(report);
    return {
      success: true,
      message: 'Connection dropped. Safety report preserved in offline storage queue.',
      data: { ...report, syncedOffline: true },
      queuedOffline: true,
    };
  }
}

export async function syncOfflineQueueToServer(): Promise<{
  success: boolean;
  message: string;
  syncedCount: number;
}> {
  const queue = getOfflineQueue();
  if (queue.length === 0) {
    return {
      success: true,
      message: 'No pending offline reports to synchronize.',
      syncedCount: 0,
    };
  }

  if (!isDeviceOnline()) {
    return {
      success: false,
      message: 'Device is offline. Reconnect or disable offline simulation to sync.',
      syncedCount: 0,
    };
  }

  try {
    const res = await fetch('/api/sync-offline', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reports: queue }),
    });

    if (!res.ok) {
      throw new Error(`Sync failed with HTTP ${res.status}`);
    }

    const data = await res.json();
    // Clear the offline queue upon successful sync
    saveOfflineQueue([]);
    return {
      success: true,
      message: `Successfully synchronized ${queue.length} offline report(s) to Solano High School Command Center.`,
      syncedCount: data.data || queue.length,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message || 'Failed to sync offline queue to server.',
      syncedCount: 0,
    };
  }
}

export async function fetchSectionDashboard(section: string): Promise<SectionDashboardResponse> {
  const res = await fetch(`/api/dashboard/${encodeURIComponent(section)}`);
  if (!res.ok) {
    throw new Error(`Failed to load dashboard: ${res.statusText}`);
  }
  return res.json();
}

export async function fetchParentCheck(studentId: string): Promise<ParentCheckResponse> {
  const res = await fetch(`/api/parent-check/${encodeURIComponent(studentId.trim())}`);
  if (!res.ok) {
    if (res.status === 404) {
      const err = await res.json().catch(() => ({}));
      return {
        status: 'Unverified',
        message: err.message || 'No safety report found for this Student ID yet.',
        student: err.student,
        success: false,
      };
    }
    throw new Error(`Lookup failed with status ${res.status}`);
  }
  return res.json();
}

export async function fetchSections(): Promise<string[]> {
  const res = await fetch('/api/sections');
  if (!res.ok) {
    return ['ALL', '10-A', '10-B', '11-STEM', '12-HUMSS'];
  }
  return res.json();
}

export async function fetchStudents(section?: string, search?: string): Promise<Student[]> {
  const params = new URLSearchParams();
  if (section && section !== 'ALL') params.append('section', section);
  if (search) params.append('search', search);

  const res = await fetch(`/api/students?${params.toString()}`);
  if (!res.ok) {
    return [];
  }
  return res.json();
}

export async function resetPilotRoster(): Promise<boolean> {
  const res = await fetch('/api/admin/reset-pilot', { method: 'POST' });
  return res.ok;
}
