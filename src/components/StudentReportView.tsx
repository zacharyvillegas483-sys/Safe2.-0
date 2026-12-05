import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  AlertCircle,
  Clock,
  MapPin,
  Phone,
  FileText,
  CheckCircle2,
  Database,
  Search,
  Sparkles,
} from 'lucide-react';
import { SafetyReport, Student, SAFETY_TIERS } from '../types';
import { submitSafetyReport, isDeviceOnline } from '../services/api';

interface StudentReportViewProps {
  onReportSubmitted: () => void;
  pilotStudents: Student[];
}

export const StudentReportView: React.FC<StudentReportViewProps> = ({
  onReportSubmitted,
  pilotStudents,
}) => {
  const [studentId, setStudentId] = useState('SHS-1001');
  const [fullName, setFullName] = useState('');
  const [section, setSection] = useState('10-A');
  const [selectedTier, setSelectedTier] = useState<number>(1);
  const [location, setLocation] = useState('Main Campus Quadrangle');
  const [notes, setNotes] = useState('');
  const [guardianContact, setGuardianContact] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<{
    success: boolean;
    message: string;
    queuedOffline?: boolean;
    data?: SafetyReport;
  } | null>(null);

  // Auto-fill student name and section when ID matches pilot student
  useEffect(() => {
    const match = pilotStudents.find(
      (s) => s.studentId.toLowerCase() === studentId.trim().toLowerCase()
    );
    if (match) {
      setFullName(match.name);
      setSection(match.section);
    }
  }, [studentId, pilotStudents]);

  const filteredStudents = searchQuery.trim()
    ? pilotStudents
        .filter(
          (s) =>
            s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            s.studentId.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .slice(0, 6)
    : [];

  const handleSelectStudent = (s: Student) => {
    setStudentId(s.studentId);
    setFullName(s.name);
    setSection(s.section);
    setShowSearchDropdown(false);
    setSearchQuery('');
  };

  const handleRandomPilot = () => {
    if (pilotStudents.length === 0) return;
    const random = pilotStudents[Math.floor(Math.random() * pilotStudents.length)];
    handleSelectStudent(random);
    // randomize tier for drill demonstration
    const randomTier = Math.floor(Math.random() * 5) + 1;
    setSelectedTier(randomTier);
    if (randomTier === 1) {
      setNotes('No injuries, accounted for with section homeroom adviser.');
      setLocation('Athletic Field Assembly Station');
    } else if (randomTier === 2) {
      setNotes('Minor wrist abrasion during stairs descent, applied antiseptic.');
      setLocation('Room 101 First Aid Desk');
    } else if (randomTier === 3) {
      setNotes('Mild smoke inhalation, resting with bottled water and damp cloth.');
      setLocation('Gymnasium Bleachers');
    } else if (randomTier === 4) {
      setNotes('Deep cut requiring stitches from broken glass window.');
      setLocation('Campus Medical Clinic Station 2');
    } else {
      setNotes('Classmate reports stranded near Building C second floor locker.');
      setLocation('Building C 2nd Floor Corridor');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId.trim() || !fullName.trim()) {
      return;
    }

    setIsSubmitting(true);
    setSubmissionResult(null);

    const report: SafetyReport = {
      studentId: studentId.trim().toUpperCase(),
      fullName: fullName.trim(),
      section: section.trim(),
      safetyTier: selectedTier,
      notes: notes.trim() || 'SafeLearner rapid status check-in submitted.',
      location: location.trim() || 'Campus Assembly Grounds',
      guardianContact: guardianContact.trim(),
      timestamp: new Date().toISOString(),
      syncedOffline: !isDeviceOnline(),
    };

    try {
      const res = await submitSafetyReport(report);
      setSubmissionResult(res);
      onReportSubmitted();
    } catch (err: any) {
      setSubmissionResult({
        success: false,
        message: err.message || 'Error recording safety report.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetForNext = () => {
    setSubmissionResult(null);
    setNotes('');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header and Context */}
      <div className="mb-6 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 mb-1 tracking-wide">
            <span>OFFICIAL EMERGENCY DISASTER TRIAGE PORTAL</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Student Safety Status Reporting
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Solano High School Disaster Risk Reduction & Management System. Immediate self-triage or
            peer check-in.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRandomPilot}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>Autofill Sample Learner</span>
        </button>
      </div>

      {/* Offline Status Alert if device is disconnected */}
      {!isDeviceOnline() && (
        <div className="mb-6 p-4 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-3">
          <Database className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs">
            <span className="font-semibold block text-sm">Offline Mode Active</span>
            Local emergency cache is engaged. All status reports submitted while disconnected will be
            securely encrypted in device memory and uploaded as soon as the network connects.
          </div>
        </div>
      )}

      {submissionResult && submissionResult.success ? (
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-xs">
          <div className="flex items-center gap-3 text-emerald-600 mb-4">
            <CheckCircle2 className="w-8 h-8" />
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Safety Status Successfully Recorded
              </h2>
              <p className="text-xs text-slate-500 font-mono-num">
                {submissionResult.queuedOffline
                  ? 'Saved to Local Device Queue (Awaiting Network Synchronization)'
                  : 'Synchronized with Solano High School Command Center'}
              </p>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2 text-sm mb-6">
            <div className="flex justify-between border-b border-slate-200 pb-2">
              <span className="text-slate-500 text-xs">Student ID:</span>
              <span className="font-bold text-slate-900 font-mono-num">{studentId}</span>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-2">
              <span className="text-slate-500 text-xs">Full Name:</span>
              <span className="font-semibold text-slate-900">{fullName}</span>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-2">
              <span className="text-slate-500 text-xs">Section:</span>
              <span className="text-slate-800">{section}</span>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-2">
              <span className="text-slate-500 text-xs">Assigned Triage:</span>
              <span
                className={`font-bold px-2 py-0.5 rounded text-xs ${
                  SAFETY_TIERS[selectedTier]?.badgeBg || ''
                }`}
              >
                {SAFETY_TIERS[selectedTier]?.title}
              </span>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-2">
              <span className="text-slate-500 text-xs">Recorded Location:</span>
              <span className="text-slate-800">{location}</span>
            </div>
            {notes && (
              <div className="pt-1">
                <span className="text-slate-500 text-xs block mb-1">Condition Notes:</span>
                <p className="text-xs bg-white p-2 rounded border border-slate-200 text-slate-800">
                  {notes}
                </p>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleResetForNext}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Submit Another Report
            </button>
            <span className="text-xs text-slate-500">
              Parents can verify this report in real-time via Guardian Portal.
            </span>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-xs space-y-6"
        >
          {/* Quick Learner Lookup Bar */}
          <div className="relative">
            <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">
              Quick Learner Directory Lookup (Optional)
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="Search pilot roster by student name or ID (e.g. Maria Santos, SHS-1002)..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSearchDropdown(true);
                }}
                onFocus={() => setShowSearchDropdown(true)}
                className="w-full text-sm pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            </div>

            {showSearchDropdown && filteredStudents.length > 0 && (
              <div className="absolute z-30 left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden">
                {filteredStudents.map((s) => (
                  <button
                    key={s.studentId}
                    type="button"
                    onClick={() => handleSelectStudent(s)}
                    className="w-full px-4 py-2.5 text-left text-xs hover:bg-slate-50 flex items-center justify-between border-b border-slate-100 last:border-b-0"
                  >
                    <div>
                      <span className="font-bold text-slate-900 block">{s.name}</span>
                      <span className="text-slate-500 font-mono-num">{s.studentId}</span>
                    </div>
                    <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-[11px] font-semibold">
                      {s.section}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Student ID */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Student ID Number <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="e.g. SHS-1001"
                className="w-full text-sm px-3 py-2 bg-white border border-slate-300 rounded-lg font-mono-num focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-[11px] text-slate-500 mt-0.5 block">
                Official Solano High ID (SHS-1001 to SHS-1120)
              </span>
            </div>

            {/* Full Name */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Full Learner Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Maria Angela Reyes"
                className="w-full text-sm px-3 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Section */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Class Section <span className="text-rose-500">*</span>
              </label>
              <select
                value={section}
                onChange={(e) => setSection(e.target.value)}
                className="w-full text-sm px-3 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="10-A">Grade 10 - Section A</option>
                <option value="10-B">Grade 10 - Section B</option>
                <option value="11-STEM">Grade 11 - STEM</option>
                <option value="12-HUMSS">Grade 12 - HUMSS</option>
              </select>
            </div>
          </div>

          {/* Safety Status Tiers (Matching Flutter _tiers list) */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-bold text-slate-900">
                Select Safety & Health Triage Tier <span className="text-rose-500">*</span>
              </label>
              <span className="text-xs text-slate-500">5-Tier Protocol Standard</span>
            </div>

            <div className="space-y-2.5">
              {[1, 2, 3, 4, 5].map((tierNum) => {
                const info = SAFETY_TIERS[tierNum];
                const isSelected = selectedTier === tierNum;
                return (
                  <label
                    key={tierNum}
                    onClick={() => setSelectedTier(tierNum)}
                    className={`block p-3.5 rounded-lg border cursor-pointer transition-all ${
                      isSelected
                        ? `${info.borderColor} bg-slate-50 shadow-xs ring-1 ${info.borderColor}`
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="safetyTier"
                        value={tierNum}
                        checked={isSelected}
                        onChange={() => setSelectedTier(tierNum)}
                        className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-slate-300"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 flex-wrap mb-0.5">
                          <span
                            className={`text-sm font-bold ${
                              isSelected ? info.badgeText : 'text-slate-900'
                            }`}
                          >
                            {info.title}
                          </span>
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${info.badgeBg}`}
                          >
                            {info.shortLabel}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">{info.desc}</p>
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Location & Contact Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                <span>Current Location / Assembly Zone</span>
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Track Oval, Gym Recovery Mat B, Home"
                className="w-full text-sm px-3 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                <span>Parent / Emergency Contact Phone (Optional)</span>
              </label>
              <input
                type="text"
                value={guardianContact}
                onChange={(e) => setGuardianContact(e.target.value)}
                placeholder="e.g. +63 917 123 4567"
                className="w-full text-sm px-3 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Medical Notes / Situation Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
              <FileText className="w-3.5 h-3.5 text-slate-400" />
              <span>Situation, Injuries & Immediate Needs Notes</span>
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Describe condition, first aid applied, missing personal items, medical supplies needed, or current companion..."
              className="w-full text-sm px-3 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Action Submission */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 px-6 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-xs disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{isSubmitting ? 'Recording Report...' : 'Submit Safety Status'}</span>
            </button>
            <p className="text-center text-[11px] text-slate-500 mt-2">
              Encrypted locally and synced automatically when connection is active.
            </p>
          </div>
        </form>
      )}
    </div>
  );
};
