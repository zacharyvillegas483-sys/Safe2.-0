import React, { useState } from 'react';
import {
  Database,
  Wifi,
  WifiOff,
  RefreshCw,
  Trash2,
  PlusCircle,
  CheckCircle2,
  AlertCircle,
  Radio,
  Clock,
  MapPin,
} from 'lucide-react';
import { SafetyReport, Student, SAFETY_TIERS } from '../types';
import {
  getOfflineQueue,
  saveOfflineQueue,
  addToOfflineQueue,
  syncOfflineQueueToServer,
  isOfflineSimulated,
  setOfflineSimulated,
  isDeviceOnline,
} from '../services/api';

interface OfflineManagerViewProps {
  pilotStudents: Student[];
  onQueueUpdated: () => void;
}

export const OfflineManagerView: React.FC<OfflineManagerViewProps> = ({
  pilotStudents,
  onQueueUpdated,
}) => {
  const [queue, setQueue] = useState<SafetyReport[]>(getOfflineQueue());
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatusMsg, setSyncStatusMsg] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  const isSimulated = isOfflineSimulated();
  const online = isDeviceOnline();

  const handleToggleSimulation = () => {
    setOfflineSimulated(!isSimulated);
  };

  const handleClearQueue = () => {
    if (confirm('Are you sure you want to clear the local offline queue?')) {
      saveOfflineQueue([]);
      setQueue([]);
      onQueueUpdated();
      setSyncStatusMsg({
        success: true,
        message: 'Offline queue cleared from local device storage.',
      });
    }
  };

  const handleSyncNow = async () => {
    setIsSyncing(true);
    setSyncStatusMsg(null);
    try {
      const res = await syncOfflineQueueToServer();
      setSyncStatusMsg({
        success: res.success,
        message: res.message,
      });
      setQueue(getOfflineQueue());
      onQueueUpdated();
    } catch (err: any) {
      setSyncStatusMsg({
        success: false,
        message: err.message || 'Synchronization failed.',
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleGenerateMockOfflineReports = () => {
    if (pilotStudents.length === 0) return;
    const sampleTierPicks = [1, 2, 3, 4, 5];
    for (let i = 0; i < 3; i++) {
      const student = pilotStudents[Math.floor(Math.random() * pilotStudents.length)];
      const tier = sampleTierPicks[i % sampleTierPicks.length];
      const mockReport: SafetyReport = {
        studentId: student.studentId,
        fullName: student.name,
        section: student.section,
        safetyTier: tier,
        notes: `Simulated offline check-in recorded during communication outage #${i + 1}`,
        location: 'West Campus Evacuation Assembly Point',
        timestamp: new Date().toISOString(),
        syncedOffline: true,
      };
      addToOfflineQueue(mockReport);
    }
    setQueue(getOfflineQueue());
    onQueueUpdated();
    setSyncStatusMsg({
      success: true,
      message: 'Added 3 simulated offline reports to device queue.',
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 mb-1">
          <span>LOCAL RESILIENCE ENGINE</span>
          <span>·</span>
          <span>DISASTER MITIGATION</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Offline Storage & Batch Sync Manager
        </h1>
        <p className="text-sm text-slate-600">
          Built for severe natural disasters when cellular networks or Wi-Fi fail. Safety reports
          are queued locally in device memory and synchronized via batch endpoint (/api/sync-offline)
          upon reconnection.
        </p>
      </div>

      {/* Connectivity & Simulator Control Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                online ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
              }`}
            >
              {online ? <Wifi className="w-5 h-5" /> : <WifiOff className="w-5 h-5" />}
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <span>Network Status:</span>
                <span className={online ? 'text-emerald-700' : 'text-rose-700'}>
                  {online ? 'Online & Connected' : 'Offline / Blackout Mode'}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {isSimulated
                  ? 'Simulated disaster blackout active (network calls paused and diverted to queue).'
                  : 'Device is actively communicating with the Solano High School server.'}
              </p>
            </div>
          </div>

          <button
            onClick={handleToggleSimulation}
            className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-colors shrink-0 ${
              isSimulated
                ? 'bg-rose-600 text-white border-rose-600 hover:bg-rose-700'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            {isSimulated ? 'Exit Blackout Simulation' : 'Simulate Network Outage'}
          </button>
        </div>
      </div>

      {/* Sync Status Banner */}
      {syncStatusMsg && (
        <div
          className={`mb-6 p-4 rounded-xl border text-xs flex items-start gap-2.5 ${
            syncStatusMsg.success
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          {syncStatusMsg.success ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          )}
          <div>
            <span className="font-bold block">
              {syncStatusMsg.success ? 'Sync Operation Completed' : 'Synchronization Notice'}
            </span>
            <span>{syncStatusMsg.message}</span>
          </div>
        </div>
      )}

      {/* Offline Queue Contents */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-slate-50/50">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-slate-500" />
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wide">
              Pending Offline Queue ({queue.length} Reports)
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={handleGenerateMockOfflineReports}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors"
            >
              <PlusCircle className="w-3.5 h-3.5 text-blue-600" />
              <span>Queue Sample Reports</span>
            </button>

            {queue.length > 0 && (
              <>
                <button
                  onClick={handleClearQueue}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-md hover:bg-rose-100 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>

                <button
                  onClick={handleSyncNow}
                  disabled={isSyncing || !online}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                  <span>{isSyncing ? 'Syncing...' : 'Sync All to Server'}</span>
                </button>
              </>
            )}
          </div>
        </div>

        {queue.length === 0 ? (
          <div className="p-10 text-center text-slate-500 text-xs">
            <Radio className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="font-semibold text-slate-700 text-sm">No Pending Offline Reports</p>
            <p className="mt-1 max-w-sm mx-auto">
              All student submissions have been successfully uploaded to the central server. Try
              toggling "Simulate Network Outage" above, then submit a report to test the queue.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {queue.map((report, idx) => {
              const tierInfo = SAFETY_TIERS[report.safetyTier] || SAFETY_TIERS[1];
              return (
                <div key={report.id || idx} className="p-4 hover:bg-slate-50 transition-colors text-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">{report.fullName}</span>
                      <span className="font-mono-num text-slate-500">({report.studentId})</span>
                      <span className="text-slate-400">·</span>
                      <span className="text-slate-600 font-semibold">{report.section}</span>
                    </div>

                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold border ${tierInfo.badgeBg}`}
                    >
                      {tierInfo.title}
                    </span>
                  </div>

                  <div className="text-slate-600 mb-2 flex items-center gap-3 flex-wrap">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      <span>{report.location || 'Assembly grounds'}</span>
                    </span>
                    <span className="flex items-center gap-1 font-mono-num text-slate-400">
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span>{new Date(report.timestamp).toLocaleTimeString()}</span>
                    </span>
                  </div>

                  <p className="p-2 bg-slate-50 rounded border border-slate-200 text-slate-700">
                    {report.notes}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
