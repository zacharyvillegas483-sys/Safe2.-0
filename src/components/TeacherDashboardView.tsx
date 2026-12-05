import React, { useState, useMemo } from 'react';
import {
  Users,
  AlertTriangle,
  CheckCircle,
  HelpCircle,
  Search,
  Filter,
  Download,
  Printer,
  RefreshCw,
  Edit3,
  MapPin,
  Clock,
  RotateCcw,
  Sparkles,
  ArrowUpDown,
  Check,
} from 'lucide-react';
import { SectionDashboardResponse, StudentStatusDto, SAFETY_TIERS, SafetyReport } from '../types';
import { submitSafetyReport, resetPilotRoster } from '../services/api';

interface TeacherDashboardViewProps {
  dashboardData: SectionDashboardResponse | null;
  currentSection: string;
  onSectionChange: (sec: string) => void;
  onRefresh: () => void;
  isLoading: boolean;
}

export const TeacherDashboardView: React.FC<TeacherDashboardViewProps> = ({
  dashboardData,
  currentSection,
  onSectionChange,
  onRefresh,
  isLoading,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [tierFilter, setTierFilter] = useState<string>('all');
  const [editingStudent, setEditingStudent] = useState<StudentStatusDto | null>(null);
  const [editTier, setEditTier] = useState<number>(1);
  const [editNotes, setEditNotes] = useState<string>('');
  const [editLocation, setEditLocation] = useState<string>('');
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [isResetting, setIsResetting] = useState<boolean>(false);

  // Filter roster
  const filteredRoster = useMemo(() => {
    if (!dashboardData?.roster) return [];
    return dashboardData.roster.filter((item) => {
      // Search
      const matchesSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.studentId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.location && item.location.toLowerCase().includes(searchQuery.toLowerCase())) ||
        item.notes.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      // Tier filter
      if (tierFilter === 'all') return true;
      if (tierFilter === 'unverified') return item.tier === 0;
      if (tierFilter === 'critical') return item.tier === 4 || item.tier === 5;
      if (tierFilter === 'safe') return item.tier === 1;
      if (tierFilter === 't1') return item.tier === 1;
      if (tierFilter === 't2') return item.tier === 2;
      if (tierFilter === 't3') return item.tier === 3;
      if (tierFilter === 't4') return item.tier === 4;
      if (tierFilter === 't5') return item.tier === 5;
      return true;
    });
  }, [dashboardData?.roster, searchQuery, tierFilter]);

  // Urgent students (Tier 4 & 5)
  const urgentStudents = useMemo(() => {
    if (!dashboardData?.roster) return [];
    return dashboardData.roster.filter((s) => s.tier === 4 || s.tier === 5);
  }, [dashboardData?.roster]);

  const handleOpenEdit = (student: StudentStatusDto) => {
    setEditingStudent(student);
    setEditTier(student.tier === 0 ? 1 : student.tier);
    setEditNotes(student.tier === 0 ? 'Verified safe by teacher on site.' : student.notes);
    setEditLocation(student.location || 'Homeroom Assembly Zone');
  };

  const handleSaveEdit = async () => {
    if (!editingStudent) return;
    setIsUpdating(true);
    try {
      const report: SafetyReport = {
        studentId: editingStudent.studentId,
        fullName: editingStudent.name,
        section: editingStudent.section,
        safetyTier: editTier,
        notes: editNotes,
        location: editLocation,
        timestamp: new Date().toISOString(),
      };
      await submitSafetyReport(report);
      setEditingStudent(null);
      onRefresh();
    } catch (err) {
      console.error('Failed to update student:', err);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleExportCSV = () => {
    if (!dashboardData?.roster) return;
    const headers = ['Student ID', 'Learner Name', 'Section', 'Safety Tier', 'Triage Status', 'Location', 'Notes', 'Timestamp'];
    const rows = dashboardData.roster.map((s) => [
      `"${s.studentId}"`,
      `"${s.name}"`,
      `"${s.section}"`,
      s.tier,
      `"${SAFETY_TIERS[s.tier]?.shortLabel || 'Unverified'}"`,
      `"${s.location || 'N/A'}"`,
      `"${s.notes.replace(/"/g, '""')}"`,
      `"${s.timestamp ? new Date(s.timestamp).toLocaleString() : 'Not Reported'}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Solano_High_Triage_${dashboardData.section}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleResetPilot = async () => {
    if (confirm('Reset pilot dataset back to initial 120 Solano High School students?')) {
      setIsResetting(true);
      await resetPilotRoster();
      setIsResetting(false);
      onRefresh();
    }
  };

  const sectionsList = ['ALL', '10-A', '10-B', '11-STEM', '12-HUMSS'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 mb-1">
            <span>COMMAND & DISASTER TRIAGE CENTER</span>
            <span>·</span>
            <span className="font-mono-num">Solano High School</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Teacher Verification & Section Dashboard
          </h1>
          <p className="text-sm text-slate-600">
            Real-time disaster headcount verification, clinical triage dispatch, and emergency roll call.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={onRefresh}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors shadow-2xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh Roster</span>
          </button>
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors shadow-2xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors shadow-2xs"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report</span>
          </button>
          <button
            onClick={handleResetPilot}
            disabled={isResetting}
            title="Reset to 120 pilot students with initial baseline reports"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-md hover:bg-rose-100 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset 120 Pilot</span>
          </button>
        </div>
      </div>

      {/* Section Filter Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg max-w-fit mb-6">
        {sectionsList.map((sec) => (
          <button
            key={sec}
            onClick={() => onSectionChange(sec)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              currentSection === sec
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {sec === 'ALL' ? 'All Sections (120 Learners)' : `Section ${sec}`}
          </button>
        ))}
      </div>

      {/* Stat Strip */}
      {dashboardData && (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 mb-6">
          <div className="bg-white p-3.5 rounded-lg border border-slate-200">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide block">
              Total Roster
            </span>
            <div className="text-xl font-bold text-slate-900 mt-1 font-mono-num">
              {dashboardData.totalStudents}
            </div>
            <span className="text-[11px] text-slate-400">Enrolled in section</span>
          </div>

          <div className="bg-white p-3.5 rounded-lg border border-slate-200">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide block flex items-center justify-between">
              <span>Unverified</span>
              <HelpCircle className="w-3 h-3 text-slate-400" />
            </span>
            <div className="text-xl font-bold text-slate-700 mt-1 font-mono-num">
              {dashboardData.unverified}
            </div>
            <span className="text-[11px] text-amber-600 font-medium">
              {Math.round((dashboardData.unverified / Math.max(dashboardData.totalStudents, 1)) * 100)}% pending check
            </span>
          </div>

          <div className="bg-white p-3.5 rounded-lg border border-slate-200">
            <span className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wide block flex items-center justify-between">
              <span>Tier 1 Safe</span>
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
            </span>
            <div className="text-xl font-bold text-emerald-700 mt-1 font-mono-num">
              {dashboardData.tier1Safe}
            </div>
            <span className="text-[11px] text-slate-500">Uninjured & stable</span>
          </div>

          <div className="bg-white p-3.5 rounded-lg border border-slate-200">
            <span className="text-[11px] font-semibold text-teal-700 uppercase tracking-wide block flex items-center justify-between">
              <span>Tier 2 Minor</span>
              <span className="w-2 h-2 rounded-full bg-teal-500" />
            </span>
            <div className="text-xl font-bold text-teal-700 mt-1 font-mono-num">
              {dashboardData.tier2Minor}
            </div>
            <span className="text-[11px] text-slate-500">First aid / scrapes</span>
          </div>

          <div className="bg-white p-3.5 rounded-lg border border-slate-200">
            <span className="text-[11px] font-semibold text-amber-700 uppercase tracking-wide block flex items-center justify-between">
              <span>Tier 3 Ongoing</span>
              <span className="w-2 h-2 rounded-full bg-amber-500" />
            </span>
            <div className="text-xl font-bold text-amber-700 mt-1 font-mono-num">
              {dashboardData.tier3Moderate}
            </div>
            <span className="text-[11px] text-slate-500">Needs clinic care</span>
          </div>

          <div className="bg-white p-3.5 rounded-lg border border-slate-200">
            <span className="text-[11px] font-semibold text-orange-700 uppercase tracking-wide block flex items-center justify-between">
              <span>Tier 4 ASAP</span>
              <span className="w-2 h-2 rounded-full bg-orange-500" />
            </span>
            <div className="text-xl font-bold text-orange-700 mt-1 font-mono-num">
              {dashboardData.tier4Serious}
            </div>
            <span className="text-[11px] text-orange-600 font-medium">Urgent treatment</span>
          </div>

          <div className="bg-white p-3.5 rounded-lg border border-slate-200">
            <span className="text-[11px] font-semibold text-rose-700 uppercase tracking-wide block flex items-center justify-between">
              <span>Tier 5 Critical</span>
              <span className="w-2 h-2 rounded-full bg-rose-600" />
            </span>
            <div className="text-xl font-bold text-rose-700 mt-1 font-mono-num">
              {dashboardData.tier5Critical}
            </div>
            <span className="text-[11px] text-rose-600 font-medium">Missing / Trauma</span>
          </div>
        </div>
      )}

      {/* Urgent Attention Alert Banner (if any tier 4 or 5 students) */}
      {urgentStudents.length > 0 && (
        <div className="mb-6 bg-rose-50 border border-rose-200 rounded-xl p-4 sm:p-5">
          <div className="flex items-center gap-2 text-rose-900 font-bold text-sm mb-2">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
            <span>URGENT TRIAGE QUEUE: {urgentStudents.length} Learner(s) Require Immediate Medical or Rescue Intervention</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-3">
            {urgentStudents.map((s) => (
              <div
                key={s.studentId}
                className="bg-white p-3 rounded-lg border border-rose-200 flex items-start justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-slate-900">{s.name}</span>
                    <span className="font-mono-num text-slate-500">({s.studentId})</span>
                    <span
                      className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                        s.tier === 5 ? 'bg-rose-600 text-white' : 'bg-orange-500 text-white'
                      }`}
                    >
                      {SAFETY_TIERS[s.tier]?.shortLabel}
                    </span>
                  </div>
                  <div className="text-slate-600 flex items-center gap-1 mb-1">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    <span>{s.location || 'Location Unspecified'}</span>
                  </div>
                  <p className="text-rose-900 bg-rose-50/70 p-1.5 rounded border border-rose-100">
                    {s.notes}
                  </p>
                </div>
                <button
                  onClick={() => handleOpenEdit(s)}
                  className="px-2.5 py-1 text-[11px] font-semibold bg-rose-600 text-white rounded hover:bg-rose-700 shrink-0"
                >
                  Verify
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Roster Controls: Search & Filter */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 mb-4 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              placeholder="Search by student name, ID (e.g. SHS-1005), notes, or location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
            />
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" />
              <span>Filter:</span>
            </span>
            <div className="flex items-center gap-1 overflow-x-auto text-xs">
              {[
                { id: 'all', label: 'All Roster' },
                { id: 'critical', label: 'Critical (T4/T5)' },
                { id: 'safe', label: 'Safe (T1)' },
                { id: 'unverified', label: 'Unverified' },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setTierFilter(f.id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                    tierFilter === f.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Roster Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-slate-500" />
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">
              Learner Safety Roster ({filteredRoster.length} of {dashboardData?.totalStudents || 0})
            </span>
          </div>
          <span className="text-[11px] text-slate-500">
            Section: <strong className="text-slate-800">{dashboardData?.section || 'ALL'}</strong>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-semibold">
                <th className="py-2.5 px-3">Student ID</th>
                <th className="py-2.5 px-3">Learner Name</th>
                <th className="py-2.5 px-3">Section</th>
                <th className="py-2.5 px-3">Triage Tier</th>
                <th className="py-2.5 px-3">Assembly / Location</th>
                <th className="py-2.5 px-3">Condition & Notes</th>
                <th className="py-2.5 px-3">Report Time</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRoster.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500">
                    No students match the selected filter criteria.
                  </td>
                </tr>
              ) : (
                filteredRoster.map((item) => {
                  const tierInfo = SAFETY_TIERS[item.tier] || SAFETY_TIERS[0];
                  return (
                    <tr
                      key={item.studentId}
                      className={`hover:bg-slate-50/80 transition-colors ${
                        item.tier === 5
                          ? 'bg-rose-50/30'
                          : item.tier === 4
                          ? 'bg-orange-50/30'
                          : item.tier === 0
                          ? 'bg-slate-50/40'
                          : ''
                      }`}
                    >
                      <td className="py-2.5 px-3 font-mono-num font-semibold text-slate-900">
                        {item.studentId}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-slate-900">{item.name}</td>
                      <td className="py-2.5 px-3 text-slate-600">{item.section}</td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold border ${tierInfo.badgeBg}`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${tierInfo.accentBg}`}
                          />
                          <span>{tierInfo.shortLabel}</span>
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                          <span className="truncate max-w-[140px]">
                            {item.location || 'Grounds'}
                          </span>
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-slate-700 max-w-xs">
                        <span className="line-clamp-1" title={item.notes}>
                          {item.notes}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-slate-500 font-mono-num">
                        {item.timestamp ? (
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-400" />
                            <span>
                              {new Date(item.timestamp).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                            {item.syncedOffline && (
                              <span
                                title="Reported during network outage, synced via offline queue"
                                className="px-1 py-0.2 rounded text-[10px] bg-slate-200 text-slate-700"
                              >
                                offline-sync
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">Pending</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          onClick={() => handleOpenEdit(item)}
                          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded hover:bg-blue-100 transition-colors"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Update</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit / Quick Verification Modal */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Verify / Update Learner Status
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Recording clinical or teacher check-in for{' '}
              <strong className="text-slate-800">{editingStudent.name}</strong> (
              <span className="font-mono-num">{editingStudent.studentId}</span> - {editingStudent.section})
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Assign Triage Tier
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {[1, 2, 3, 4, 5].map((tierNum) => {
                    const info = SAFETY_TIERS[tierNum];
                    return (
                      <label
                        key={tierNum}
                        onClick={() => setEditTier(tierNum)}
                        className={`p-2.5 rounded-lg border text-xs cursor-pointer flex items-center justify-between ${
                          editTier === tierNum
                            ? `${info.borderColor} bg-slate-50 font-bold`
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="radio"
                            name="editTier"
                            value={tierNum}
                            checked={editTier === tierNum}
                            onChange={() => setEditTier(tierNum)}
                            className="h-3.5 w-3.5 text-blue-600"
                          />
                          <span>{info.title}</span>
                        </div>
                        <span className={`px-1.5 py-0.5 rounded text-[10px] ${info.badgeBg}`}>
                          {info.shortLabel}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Current Verified Location
                </label>
                <input
                  type="text"
                  value={editLocation}
                  onChange={(e) => setEditLocation(e.target.value)}
                  placeholder="e.g. Quadrangle Tent 2, Clinic Bed 4, Homeroom"
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Teacher Observations / Medical Notes
                </label>
                <textarea
                  rows={3}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Record injuries, condition, medications administered, parent contact, etc."
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 mt-6 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                disabled={isUpdating}
                className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors disabled:opacity-50"
              >
                {isUpdating ? 'Saving...' : 'Record Verification'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
