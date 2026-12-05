/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { TopNav } from './components/TopNav';
import { StudentReportView } from './components/StudentReportView';
import { TeacherDashboardView } from './components/TeacherDashboardView';
import { ParentCheckView } from './components/ParentCheckView';
import { OfflineManagerView } from './components/OfflineManagerView';
import { CodeExportView } from './components/CodeExportView';
import {
  Student,
  SectionDashboardResponse,
} from './types';
import {
  fetchSectionDashboard,
  fetchStudents,
  getOfflineQueue,
  isDeviceOnline,
  isOfflineSimulated,
  setOfflineSimulated,
  syncOfflineQueueToServer,
} from './services/api';
import campusDrillPhoto from './assets/images/solano_campus_drill_1792476162954.jpg';
import { Shield, Users, Search, Database, Code } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'report' | 'dashboard' | 'parent' | 'offline' | 'code'>('dashboard');
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [isSimulatedOffline, setIsSimulatedOffline] = useState<boolean>(false);
  const [offlineCount, setOfflineCount] = useState<number>(0);
  const [currentSection, setCurrentSection] = useState<string>('ALL');
  const [dashboardData, setDashboardData] = useState<SectionDashboardResponse | null>(null);
  const [pilotStudents, setPilotStudents] = useState<Student[]>([]);
  const [isLoadingDashboard, setIsLoadingDashboard] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync connection and offline queue status
  const updateConnectionState = useCallback(() => {
    const sim = isOfflineSimulated();
    setIsSimulatedOffline(sim);
    setIsOnline(isDeviceOnline());
    setOfflineCount(getOfflineQueue().length);
  }, []);

  useEffect(() => {
    updateConnectionState();
    window.addEventListener('online', updateConnectionState);
    window.addEventListener('offline', updateConnectionState);
    window.addEventListener('shs_connection_status_change', updateConnectionState);
    window.addEventListener('shs_offline_queue_change', updateConnectionState);

    return () => {
      window.removeEventListener('online', updateConnectionState);
      window.removeEventListener('offline', updateConnectionState);
      window.removeEventListener('shs_connection_status_change', updateConnectionState);
      window.removeEventListener('shs_offline_queue_change', updateConnectionState);
    };
  }, [updateConnectionState]);

  // Load dashboard
  const loadDashboard = useCallback(async (section: string) => {
    setIsLoadingDashboard(true);
    try {
      const data = await fetchSectionDashboard(section);
      setDashboardData(data);
    } catch (err) {
      console.error('Error fetching dashboard:', err);
    } finally {
      setIsLoadingDashboard(false);
    }
  }, []);

  // Load students for autocomplete & directory
  const loadStudents = useCallback(async () => {
    try {
      const list = await fetchStudents();
      setPilotStudents(list);
    } catch (err) {
      console.error('Error loading students:', err);
    }
  }, []);

  useEffect(() => {
    loadDashboard(currentSection);
    loadStudents();
  }, [currentSection, loadDashboard, loadStudents]);

  const handleToggleSimulateOffline = () => {
    const current = isOfflineSimulated();
    setOfflineSimulated(!current);
    updateConnectionState();
    setToastMessage(!current ? 'Simulated Offline Mode enabled.' : 'Restored Online connection.');
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSyncOffline = async () => {
    setIsSyncing(true);
    try {
      const res = await syncOfflineQueueToServer();
      updateConnectionState();
      loadDashboard(currentSection);
      setToastMessage(res.message);
      setTimeout(() => setToastMessage(null), 4000);
    } catch (e: any) {
      setToastMessage(e.message || 'Sync failed.');
      setTimeout(() => setToastMessage(null), 4000);
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Top Bar following contract */}
      <TopNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isOnline={isOnline}
        offlineCount={offlineCount}
        isSimulatedOffline={isSimulatedOffline}
        onToggleSimulateOffline={handleToggleSimulateOffline}
        onSyncOffline={handleSyncOffline}
        isSyncing={isSyncing}
      />

      {/* Global Toast */}
      {toastMessage && (
        <div className="fixed bottom-4 right-4 z-50 bg-slate-900 text-white text-xs px-4 py-2.5 rounded-lg shadow-lg border border-slate-700 animate-fade-in flex items-center gap-2">
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Hero Strip / Operational Header for context */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-center gap-4">
              <img
                src={campusDrillPhoto}
                alt="Solano High School Campus Evacuation Ground"
                className="w-16 h-12 rounded-lg object-cover shadow-xs border border-slate-200 hidden sm:block"
                referrerPolicy="no-referrer"
              />
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                  <span>Solano High School Division</span>
                  <span>·</span>
                  <span>Disaster Risk Reduction Office</span>
                  <span>·</span>
                  <span className="font-mono-num font-semibold text-slate-700">120 Pilot Learners Enrolled</span>
                </div>
                <div className="text-sm font-semibold text-slate-900 mt-0.5">
                  SafeLearner Emergency Headcount & Five-Tier Rapid Clinical Triage
                </div>
              </div>
            </div>

            {/* Quick Mode Switcher */}
            <div className="flex items-center gap-2 shrink-0 overflow-x-auto pb-1 sm:pb-0">
              <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-50 text-xs font-medium">
                <button
                  onClick={() => setActiveTab('report')}
                  className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    activeTab === 'report' ? 'bg-white text-blue-700 shadow-2xs font-bold' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>Student Portal</span>
                </button>
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    activeTab === 'dashboard' ? 'bg-white text-blue-700 shadow-2xs font-bold' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Teacher Dashboard</span>
                </button>
                <button
                  onClick={() => setActiveTab('parent')}
                  className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    activeTab === 'parent' ? 'bg-white text-blue-700 shadow-2xs font-bold' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Parent Lookup</span>
                </button>
                <button
                  onClick={() => setActiveTab('offline')}
                  className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    activeTab === 'offline' ? 'bg-white text-blue-700 shadow-2xs font-bold' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Database className="w-3.5 h-3.5" />
                  <span>Offline Storage</span>
                </button>
                <button
                  onClick={() => setActiveTab('code')}
                  className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    activeTab === 'code' ? 'bg-white text-blue-700 shadow-2xs font-bold' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Code className="w-3.5 h-3.5" />
                  <span>Source Code</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main View Area */}
      <main className="flex-1">
        {activeTab === 'report' && (
          <StudentReportView
            pilotStudents={pilotStudents}
            onReportSubmitted={() => {
              loadDashboard(currentSection);
              updateConnectionState();
            }}
          />
        )}

        {activeTab === 'dashboard' && (
          <TeacherDashboardView
            dashboardData={dashboardData}
            currentSection={currentSection}
            onSectionChange={(sec) => setCurrentSection(sec)}
            onRefresh={() => {
              loadDashboard(currentSection);
              loadStudents();
            }}
            isLoading={isLoadingDashboard}
          />
        )}

        {activeTab === 'parent' && <ParentCheckView />}

        {activeTab === 'offline' && (
          <OfflineManagerView
            pilotStudents={pilotStudents}
            onQueueUpdated={() => {
              updateConnectionState();
              loadDashboard(currentSection);
            }}
          />
        )}

        {activeTab === 'code' && <CodeExportView />}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700">Solano High School SafeLearner</span>
            <span>·</span>
            <span>Disaster Triage Protocol v2.4</span>
            <span>·</span>
            <span>Offline-First PWA</span>
          </div>
          <div className="flex items-center gap-4 text-slate-600">
            <span>Sections: 10-A, 10-B, 11-STEM, 12-HUMSS</span>
            <span>·</span>
            <span className="font-mono-num">SHS Emergency Response Operations</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
