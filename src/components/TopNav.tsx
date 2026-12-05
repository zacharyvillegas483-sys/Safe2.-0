import React from 'react';
import { Wifi, WifiOff, RefreshCw, Code } from 'lucide-react';
import shsCrest from '../assets/images/shs_safety_crest_1792476165012.jpg';
import { PWAInstallButton } from './PWAInstallButton';

interface TopNavProps {
  activeTab: 'report' | 'dashboard' | 'parent' | 'offline' | 'code';
  setActiveTab: (tab: 'report' | 'dashboard' | 'parent' | 'offline' | 'code') => void;
  isOnline: boolean;
  offlineCount: number;
  isSimulatedOffline: boolean;
  onToggleSimulateOffline: () => void;
  onSyncOffline: () => void;
  isSyncing: boolean;
}

export const TopNav: React.FC<TopNavProps> = ({
  activeTab,
  setActiveTab,
  isOnline,
  offlineCount,
  isSimulatedOffline,
  onToggleSimulateOffline,
  onSyncOffline,
  isSyncing,
}) => {
  return (
    <header className="border-b border-slate-200 bg-white sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-6 h-16">
          {/* Zone 1: Brand Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <img
              src={shsCrest}
              alt="Solano High School Logo"
              className="w-9 h-9 rounded object-cover shadow-xs border border-slate-200"
              referrerPolicy="no-referrer"
            />
            <div className="flex flex-col">
              <span className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap">
                Solano High School
              </span>
              <span className="text-xs text-slate-500 font-medium whitespace-nowrap">
                SafeLearner Disaster Triage
              </span>
            </div>
          </div>

          {/* Zone 2: Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <button
              onClick={() => setActiveTab('report')}
              className={`whitespace-nowrap transition-colors py-1 border-b-2 cursor-pointer ${
                activeTab === 'report'
                  ? 'border-blue-600 text-blue-600 font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Student Report
            </button>
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`whitespace-nowrap transition-colors py-1 border-b-2 cursor-pointer ${
                activeTab === 'dashboard'
                  ? 'border-blue-600 text-blue-600 font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Teacher Dashboard
            </button>
            <button
              onClick={() => setActiveTab('parent')}
              className={`whitespace-nowrap transition-colors py-1 border-b-2 cursor-pointer ${
                activeTab === 'parent'
                  ? 'border-blue-600 text-blue-600 font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Guardian Portal
            </button>
            <button
              onClick={() => setActiveTab('offline')}
              className={`whitespace-nowrap transition-colors py-1 border-b-2 flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'offline'
                  ? 'border-blue-600 text-blue-600 font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>Offline Queue</span>
              {offlineCount > 0 && (
                <span className="px-1.5 py-0.2 text-[11px] font-bold bg-amber-100 text-amber-800 rounded font-mono-num">
                  {offlineCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('code')}
              className={`whitespace-nowrap transition-colors py-1 border-b-2 flex items-center gap-1 cursor-pointer ${
                activeTab === 'code'
                  ? 'border-blue-600 text-blue-600 font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <Code className="w-3.5 h-3.5 text-blue-600" />
              <span>Source Code</span>
            </button>
          </nav>

          {/* Zone 3: PWA Install & Offline Status */}
          <div className="flex items-center gap-2.5 shrink-0">
            {/* In-App PWA Install Trigger */}
            <PWAInstallButton variant="header" />

            {offlineCount > 0 && isOnline && (
              <button
                onClick={onSyncOffline}
                disabled={isSyncing}
                title="Sync offline reports to server"
                className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-md transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>Sync {offlineCount}</span>
              </button>
            )}

            <button
              onClick={onToggleSimulateOffline}
              title={
                isSimulatedOffline
                  ? 'Simulated Offline Mode active. Click to restore Online Mode'
                  : 'Click to simulate network outage / disaster blackout'
              }
              className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-md border transition-all cursor-pointer ${
                !isOnline
                  ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {!isOnline ? (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-rose-600" />
                  <span>Offline</span>
                </>
              ) : (
                <>
                  <Wifi className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Online</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation bar */}
        <div className="flex md:hidden border-t border-slate-100 py-2 gap-2 overflow-x-auto text-xs font-medium">
          <button
            onClick={() => setActiveTab('report')}
            className={`px-3 py-1.5 rounded whitespace-nowrap cursor-pointer ${
              activeTab === 'report' ? 'bg-blue-600 text-white font-bold' : 'text-slate-600 bg-slate-100'
            }`}
          >
            Report
          </button>
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-3 py-1.5 rounded whitespace-nowrap cursor-pointer ${
              activeTab === 'dashboard' ? 'bg-blue-600 text-white font-bold' : 'text-slate-600 bg-slate-100'
            }`}
          >
            Teacher Roster
          </button>
          <button
            onClick={() => setActiveTab('parent')}
            className={`px-3 py-1.5 rounded whitespace-nowrap cursor-pointer ${
              activeTab === 'parent' ? 'bg-blue-600 text-white font-bold' : 'text-slate-600 bg-slate-100'
            }`}
          >
            Guardian
          </button>
          <button
            onClick={() => setActiveTab('offline')}
            className={`px-3 py-1.5 rounded whitespace-nowrap flex items-center gap-1 cursor-pointer ${
              activeTab === 'offline' ? 'bg-blue-600 text-white font-bold' : 'text-slate-600 bg-slate-100'
            }`}
          >
            <span>Offline</span>
            {offlineCount > 0 && (
              <span className="font-bold text-[10px] bg-amber-500 text-white px-1 rounded">
                {offlineCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('code')}
            className={`px-3 py-1.5 rounded whitespace-nowrap flex items-center gap-1 cursor-pointer ${
              activeTab === 'code' ? 'bg-blue-600 text-white font-bold' : 'text-slate-600 bg-slate-100'
            }`}
          >
            <span>Source Code</span>
          </button>
        </div>
      </div>
    </header>
  );
};
