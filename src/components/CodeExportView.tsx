import React, { useState } from 'react';
import {
  Code,
  Download,
  Copy,
  Check,
  FileCode,
  Layers,
  Smartphone,
  Server,
  Database,
  Terminal,
  ExternalLink,
  Bug,
} from 'lucide-react';
import { CODE_FILES, CodeFile } from '../data/codeFiles';

export const CodeExportView: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeFileId, setActiveFileId] = useState<string>(CODE_FILES[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredFiles = CODE_FILES.filter(
    (f) => selectedCategory === 'all' || f.category === selectedCategory
  );

  const activeFile = CODE_FILES.find((f) => f.id === activeFileId) || filteredFiles[0] || CODE_FILES[0];

  const handleCopy = (file: CodeFile) => {
    navigator.clipboard.writeText(file.content);
    setCopiedId(file.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleDownload = (file: CodeFile) => {
    const blob = new Blob([file.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadAll = () => {
    // Generate a single composite bundle text file with clear file headers
    let fullBundle = `================================================================================\n`;
    fullBundle += `SOLANO HIGH SCHOOL SAFELEARNER DISASTER TRIAGE - COMPLETE SOURCE CODE PACK\n`;
    fullBundle += `Generated: ${new Date().toISOString()}\n`;
    fullBundle += `================================================================================\n\n`;

    for (const f of CODE_FILES) {
      fullBundle += `\n/* ============================================================================\n`;
      fullBundle += `   FILE: ${f.path}\n`;
      fullBundle += `   DESCRIPTION: ${f.description}\n`;
      fullBundle += `   ============================================================================ */\n\n`;
      fullBundle += f.content;
      fullBundle += `\n\n`;
    }

    const blob = new Blob([fullBundle], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Solano_High_SafeLearner_Code_Bundle_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 mb-1">
            <span>FULL ARCHITECTURE & CODE GENERATOR</span>
            <span>·</span>
            <span>SPRING BOOT & FLUTTER REPOSITORY</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Source Code Generator & File Export Center
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Complete, bug-corrected production code for the Spring Boot backend, Flutter / Dart mobile client,
            database migrations, and Express/React runtime.
          </p>
        </div>

        <button
          onClick={handleDownloadAll}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-xs shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Download All Code Files (.txt Bundle)</span>
        </button>
      </div>

      {/* Bug Fixes Summary Box */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 sm:p-5 mb-6 text-xs text-amber-900">
        <div className="flex items-center gap-2 font-bold text-amber-950 mb-2">
          <Bug className="w-4 h-4 text-amber-600" />
          <span>Bugs & Omissions Fixed from Your Friend's Initial Code:</span>
        </div>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 list-disc list-inside text-slate-700">
          <li>
            <strong>Truncated Flutter Dashboard:</strong> Finished the cutoff <code className="bg-white px-1 py-0.5 rounded border border-amber-200 text-amber-900">_TeacherDashboardScreenStat...</code> class with full verification and real-time lists.
          </li>
          <li>
            <strong>Missing Input Fields in Flutter Form:</strong> Added incident notes, campus assembly location, and emergency guardian contact.
          </li>
          <li>
            <strong>Chronological Sorting Bug in Java Service:</strong> Reports are now sorted descending by timestamp before <code className="bg-white px-1 py-0.5 rounded border border-amber-200 text-amber-900">putIfAbsent</code> to guarantee latest triage status is displayed.
          </li>
          <li>
            <strong>Spring Boot JPA Query Inconsistencies:</strong> Aligned entity names and camelCase / snake_case mapping for seamless H2 and PostgreSQL persistence.
          </li>
        </ul>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-1 text-xs font-semibold">
        {[
          { id: 'all', label: 'All Files', icon: Layers },
          { id: 'springboot', label: 'Spring Boot (Java)', icon: Server },
          { id: 'flutter', label: 'Flutter / Dart (Mobile App)', icon: Smartphone },
          { id: 'sql_devops', label: 'SQL & Docker', icon: Database },
        ].map((cat) => {
          const Icon = cat.icon;
          return (
            <button
              key={cat.id}
              onClick={() => {
                setSelectedCategory(cat.id);
                const nextFiles = CODE_FILES.filter((f) => cat.id === 'all' || f.category === cat.id);
                if (nextFiles.length > 0 && !nextFiles.some((f) => f.id === activeFileId)) {
                  setActiveFileId(nextFiles[0].id);
                }
              }}
              className={`px-3 py-1.5 rounded-lg border transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Code Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: File Tree / Navigation */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center justify-between">
            <span>Project Files ({filteredFiles.length})</span>
            <span className="text-slate-400 font-normal">Click to inspect</span>
          </div>

          <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
            {filteredFiles.map((f) => {
              const isSelected = f.id === activeFile.id;
              return (
                <button
                  key={f.id}
                  onClick={() => setActiveFileId(f.id)}
                  className={`w-full px-4 py-3 text-left transition-colors flex items-start gap-3 cursor-pointer ${
                    isSelected ? 'bg-blue-50/80 border-l-4 border-l-blue-600' : 'hover:bg-slate-50'
                  }`}
                >
                  <FileCode
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      isSelected ? 'text-blue-600' : 'text-slate-400'
                    }`}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <span className={`text-xs font-bold truncate ${isSelected ? 'text-blue-900' : 'text-slate-900'}`}>
                        {f.filename}
                      </span>
                      <span className="text-[10px] font-mono-num text-slate-400 uppercase bg-slate-100 px-1 rounded">
                        {f.language}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 line-clamp-1">{f.description}</p>
                    <span className="text-[10px] text-slate-400 font-mono-num truncate block mt-0.5">
                      {f.path}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Code Viewer */}
        <div className="lg:col-span-8 bg-slate-950 text-slate-200 rounded-xl overflow-hidden border border-slate-800 shadow-xl">
          {/* File Action Bar */}
          <div className="px-4 py-3 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
              <span className="text-xs font-mono-num font-semibold text-slate-300 ml-2 truncate">
                {activeFile.path}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => handleCopy(activeFile)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 hover:text-white rounded-md transition-colors cursor-pointer"
              >
                {copiedId === activeFile.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400 font-bold">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Code</span>
                  </>
                )}
              </button>

              <button
                onClick={() => handleDownload(activeFile)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-md transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </button>
            </div>
          </div>

          {/* Code Body */}
          <div className="p-4 overflow-x-auto max-h-[640px] text-xs font-mono leading-relaxed selection:bg-blue-800 selection:text-white">
            <pre className="text-slate-100">
              <code>{activeFile.content}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
