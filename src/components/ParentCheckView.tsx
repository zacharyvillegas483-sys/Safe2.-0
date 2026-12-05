import React, { useState } from 'react';
import {
  Search,
  ShieldCheck,
  AlertCircle,
  Clock,
  MapPin,
  Phone,
  Building,
  HeartPulse,
  Info,
} from 'lucide-react';
import { ParentCheckResponse, SAFETY_TIERS } from '../types';
import { fetchParentCheck } from '../services/api';
import shsCrest from '../assets/images/shs_safety_crest_1792476165012.jpg';

export const ParentCheckView: React.FC = () => {
  const [studentIdInput, setStudentIdInput] = useState('SHS-1001');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ParentCheckResponse | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const sampleQuickIds = [
    { id: 'SHS-1001', label: 'SHS-1001 (Safe / Tier 1)' },
    { id: 'SHS-1003', label: 'SHS-1003 (Minor / Tier 2)' },
    { id: 'SHS-1006', label: 'SHS-1006 (Clinic / Tier 3)' },
    { id: 'SHS-1004', label: 'SHS-1004 (Urgent / Tier 4)' },
    { id: 'SHS-1007', label: 'SHS-1007 (Rescue / Tier 5)' },
    { id: 'SHS-1050', label: 'SHS-1050 (Awaiting Check-in)' },
  ];

  const handleLookup = async (idToSearch?: string) => {
    const id = (idToSearch || studentIdInput).trim().toUpperCase();
    if (!id) return;
    setIsLoading(true);
    setHasSearched(true);
    try {
      const data = await fetchParentCheck(id);
      setResult(data);
    } catch (e: any) {
      setResult({
        status: 'Unverified',
        message: e?.message || 'Error communicating with school registry.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const tierInfo = result?.report?.safetyTier
    ? SAFETY_TIERS[result.report.safetyTier]
    : undefined;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-8">
        <img
          src={shsCrest}
          alt="Solano High School Crest"
          className="w-14 h-14 mx-auto mb-3 rounded-full object-cover shadow-xs border border-slate-200"
          referrerPolicy="no-referrer"
        />
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Parent & Guardian Safety Verification Portal
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Direct inquiry into the official Solano High School Emergency Operations Center. Look up
          your student’s real-time safety classification, location, and wellbeing notes.
        </p>
      </div>

      {/* Search Box */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs mb-8">
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">
          Enter Student Identification Number (SHS ID)
        </label>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              value={studentIdInput}
              onChange={(e) => setStudentIdInput(e.target.value)}
              placeholder="e.g. SHS-1001, SHS-1025..."
              className="w-full text-sm pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg font-mono-num focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
              onKeyDown={(e) => e.key === 'Enter' && handleLookup()}
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          </div>
          <button
            onClick={() => handleLookup()}
            disabled={isLoading}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-colors shadow-2xs shrink-0 flex items-center justify-center gap-1.5"
          >
            <span>{isLoading ? 'Verifying...' : 'Check Status'}</span>
          </button>
        </div>

        {/* Quick Sample Selector */}
        <div className="mt-3 flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] text-slate-500">Quick Test Cases:</span>
          {sampleQuickIds.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setStudentIdInput(item.id);
                handleLookup(item.id);
              }}
              className="text-[11px] px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors font-mono-num"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Result Display */}
      {hasSearched && (
        <div>
          {result?.status === 'Verified' && result.report ? (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
              {/* Header card banner */}
              <div
                className={`p-6 border-b ${
                  result.report.safetyTier === 1
                    ? 'bg-emerald-50/70 border-emerald-200'
                    : result.report.safetyTier === 2
                    ? 'bg-teal-50/70 border-teal-200'
                    : result.report.safetyTier === 3
                    ? 'bg-amber-50/70 border-amber-200'
                    : result.report.safetyTier === 4
                    ? 'bg-orange-50/70 border-orange-200'
                    : 'bg-rose-50/70 border-rose-200'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <ShieldCheck
                      className={`w-8 h-8 ${
                        result.report.safetyTier === 1
                          ? 'text-emerald-600'
                          : result.report.safetyTier <= 3
                          ? 'text-amber-600'
                          : 'text-rose-600'
                      }`}
                    />
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
                        Official Status Verification Record
                      </div>
                      <h2 className="text-xl font-bold text-slate-900">
                        {result.student?.name || result.report.fullName}
                      </h2>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-md text-xs font-bold border ${
                      tierInfo?.badgeBg || 'bg-slate-100 text-slate-800'
                    }`}
                  >
                    {tierInfo?.title || 'Verified'}
                  </span>
                </div>
              </div>

              {/* Details Grid */}
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                    <span className="text-slate-500 block">Student ID Number</span>
                    <span className="text-sm font-bold text-slate-900 font-mono-num">
                      {result.report.studentId}
                    </span>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                    <span className="text-slate-500 block">Grade & Section</span>
                    <span className="text-sm font-bold text-slate-900">
                      {result.student?.section || result.report.section}
                    </span>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                    <span className="text-slate-500 block">Last Check-in Timestamp</span>
                    <span className="text-sm font-semibold text-slate-900 font-mono-num">
                      {new Date(result.report.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
                    </span>
                  </div>
                </div>

                <div className="border border-slate-200 rounded-lg p-4 bg-white">
                  <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-slate-400" />
                    <span>Current Assembly Location</span>
                  </h3>
                  <p className="text-sm font-semibold text-slate-900">
                    {result.report.location || 'Solano High School Campus Assembly Field'}
                  </p>
                </div>

                <div className="border border-slate-200 rounded-lg p-4 bg-white">
                  <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                    <Info className="w-4 h-4 text-slate-400" />
                    <span>Triage Guidance & Situation Notes</span>
                  </h3>
                  <p className="text-xs text-slate-600 mb-2 leading-relaxed">{tierInfo?.desc}</p>
                  {result.report.notes && (
                    <div className="p-3 bg-slate-50 rounded border border-slate-200 text-xs text-slate-800 font-medium">
                      "{result.report.notes}"
                    </div>
                  )}
                </div>

                {/* Parent Advice */}
                <div className="bg-blue-50/70 border border-blue-200 rounded-lg p-4 text-xs text-blue-900">
                  <span className="font-bold block mb-1">Notice to Guardians:</span>
                  Students in Tier 1 and 2 are under supervision of class advisers. Please refrain from
                  blocking emergency campus gates. Pick-up stations are organized through Gate 2.
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center shadow-xs">
              <AlertCircle className="w-10 h-10 text-amber-500 mx-auto mb-3" />
              <h2 className="text-lg font-bold text-slate-900 mb-1">
                Awaiting Check-in / Search in Progress
              </h2>
              <p className="text-xs text-slate-600 max-w-md mx-auto mb-4">
                {result?.message || 'No safety report found for this Student ID yet.'} Campus safety
                sweeps, assembly headcounts, and roll calls are actively taking place.
              </p>
              {result?.student && (
                <div className="inline-block text-xs bg-slate-50 border border-slate-200 px-4 py-2 rounded-lg text-slate-700 mb-4">
                  Learner Name: <strong>{result.student.name}</strong> · Section:{' '}
                  <strong>{result.student.section}</strong>
                </div>
              )}
              <div className="text-xs text-slate-500">
                Please check back in 5-10 minutes or contact the hotline below.
              </div>
            </div>
          )}
        </div>
      )}

      {/* Emergency Hotlines Box */}
      <div className="mt-8 bg-slate-900 text-white rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              <Phone className="w-4 h-4 text-blue-400" />
              <span>Solano High School Disaster Response Hotlines</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              For urgent verification inquiries, medical triage coordinator, or evacuation updates.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 text-xs font-mono-num shrink-0">
            <div>
              <span className="text-slate-400 block text-[11px]">Command Post:</span>
              <span className="text-white font-bold">(078) 326-5000</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Campus Clinic:</span>
              <span className="text-white font-bold">(078) 326-5002</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Local MDRRMO:</span>
              <span className="text-white font-bold">911 / 161</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
