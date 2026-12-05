import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface Student {
  id: string;
  name: string;
  section: string;
  studentId: string;
}

export interface SafetyReport {
  id?: number | string;
  studentId: string;
  fullName: string;
  section: string;
  safetyTier: number; // 1: Safe & Stable, 2: Minor Issues, 3: Ongoing Care, 4: Support ASAP, 5: Critical/At Risk
  notes: string;
  timestamp: string;
  syncedOffline?: boolean;
  location?: string;
  guardianContact?: string;
}

export interface StudentStatusDto {
  studentId: string;
  name: string;
  section: string;
  tier: number;
  notes: string;
  timestamp: string | null;
  syncedOffline?: boolean;
  location?: string;
}

export interface SectionDashboardResponse {
  section: string;
  totalStudents: number;
  unverified: number;
  tier1Safe: number;
  tier2Minor: number;
  tier3Moderate: number;
  tier4Serious: number;
  tier5Critical: number;
  roster: StudentStatusDto[];
}

// In-Memory Data Store with Initial Seeding of 120 Solano High School Learners
class SafeService {
  private students: Map<string, Student> = new Map(); // studentId -> Student
  private reports: SafetyReport[] = []; // all reports in chronological order
  private nextReportId = 1;

  constructor() {
    this.seedPilotData();
  }

  public seedPilotData() {
    this.students.clear();
    this.reports = [];
    this.nextReportId = 1;

    const sections = ['10-A', '10-B', '11-STEM', '12-HUMSS'];
    const filipinoFirstNames = [
      'John Mark', 'Maria Angela', 'Joshua', 'Princess May', 'Christian', 'Angelica',
      'Gabriel', 'Jasmine', 'Nathaniel', 'Nicole', 'Adrian', 'Samantha', 'Mark Anthony',
      'Althea', 'Justine', 'Danica', 'Carlos', 'Bea', 'Jerome', 'Kyla', 'Rafael',
      'Sophia', 'Daniel', 'Chloe', 'Marco', 'Camille', 'Francis', 'Hannah', 'Vincent', 'Patricia'
    ];
    const filipinoLastNames = [
      'Santos', 'Reyes', 'Cruz', 'Bautista', 'Ocampo', 'Garcia', 'Mendoza', 'Torres',
      'Tomas', 'Andres', 'Flores', 'Gonzales', 'Ramos', 'Castillo', 'Villanueva',
      'Dela Cruz', 'Aquino', 'Fernandez', 'Valdez', 'Navarro', 'Mercado', 'Rivera',
      'Santiago', 'Soriano', 'Guinto', 'Tolentino', 'Morales', 'Pascual', 'Manalo', 'Roxas'
    ];

    // Seed exactly 120 Solano High School learners (30 per section)
    for (let i = 1; i <= 120; i++) {
      const sec = sections[(i - 1) % sections.length];
      const studentId = `SHS-${1000 + i}`;
      const fName = filipinoFirstNames[(i - 1) % filipinoFirstNames.length];
      const lName = filipinoLastNames[Math.floor((i - 1) / filipinoFirstNames.length) % filipinoLastNames.length];
      const studentName = `${fName} ${lName}`;

      this.students.set(studentId, {
        id: `UUID-${i}`,
        name: studentName,
        section: sec,
        studentId: studentId,
      });
    }

    // Seed baseline initial emergency status reports for realistic drill testing (about 45 learners reported)
    const sampleDisasterStatuses: Array<{
      idNum: number;
      tier: number;
      notes: string;
      location: string;
      minutesAgo: number;
    }> = [
      { idNum: 1, tier: 1, notes: 'At soccer field assembly zone with section mates. Uninjured.', location: 'Track & Field Grandstand', minutesAgo: 18 },
      { idNum: 2, tier: 1, notes: 'Safe with class 10-A. No symptoms.', location: 'Main Quadrangle', minutesAgo: 22 },
      { idNum: 3, tier: 2, notes: 'Mild scrape on left arm from falling book. Treated with bandage.', location: 'Room 102 First Aid Post', minutesAgo: 14 },
      { idNum: 4, tier: 4, notes: 'Deep laceration on knee from broken window pane. Requires paramedic suture.', location: 'Campus Clinic Triage 1', minutesAgo: 8 },
      { idNum: 5, tier: 1, notes: 'Safe, awaiting parent pickup.', location: 'Gate 2 Holding Area', minutesAgo: 25 },
      { idNum: 6, tier: 3, notes: 'Asthma flare-up triggered by dust. Inhaler administered, resting.', location: 'Gymnasium Recovery Mat B', minutesAgo: 12 },
      { idNum: 7, tier: 5, notes: 'Trapped near Building B stairwell debris during tremor. Rescue team alerted.', location: 'Building B East Wing Stairwell', minutesAgo: 5 },
      { idNum: 8, tier: 1, notes: 'Safe and accounted for.', location: 'Football Field Sector 1', minutesAgo: 30 },
      { idNum: 9, tier: 2, notes: 'Minor sprained ankle. Can limp with assistance.', location: 'Gymnasium Triage Station', minutesAgo: 16 },
      { idNum: 10, tier: 1, notes: 'Fully stable, with homeroom adviser.', location: 'Quadrangle Tent 3', minutesAgo: 35 },
      // 10-B
      { idNum: 11, tier: 1, notes: 'Safe and present with 10-B group.', location: 'Open Grounds Sector A', minutesAgo: 24 },
      { idNum: 12, tier: 3, notes: 'Type 1 diabetic, insulin bag left in locker. Blood sugar monitoring needed.', location: 'Clinic Holding Room', minutesAgo: 15 },
      { idNum: 13, tier: 1, notes: 'Safe, assisted classmate out.', location: 'Open Grounds Sector A', minutesAgo: 28 },
      { idNum: 14, tier: 4, notes: 'Suspected wrist fracture from slip during hallway evacuation.', location: 'School Clinic Urgent Care', minutesAgo: 7 },
      { idNum: 15, tier: 5, notes: 'Unaccounted for after seismic alarm; search patrol dispatched.', location: 'Last seen near Science Lab C', minutesAgo: 4 },
      // 11-STEM
      { idNum: 21, tier: 1, notes: 'All 11-STEM lab members safely evacuated from 3rd floor.', location: 'North Parking Field', minutesAgo: 20 },
      { idNum: 22, tier: 2, notes: 'Debris dust in eyes, flushed with saline solution.', location: 'Mobile Med Tent 2', minutesAgo: 17 },
      { idNum: 23, tier: 1, notes: 'Safe, assisting with roll call.', location: 'North Parking Field', minutesAgo: 23 },
      { idNum: 24, tier: 4, notes: 'Second-degree burn on forearm from spilled chemical reagent.', location: 'Emergency Paramedic Ambulance 3', minutesAgo: 10 },
      { idNum: 25, tier: 1, notes: 'Safe and in communication with family.', location: 'North Parking Field', minutesAgo: 31 },
      // 12-HUMSS
      { idNum: 31, tier: 1, notes: 'Assisting student council disaster brigade. Uninjured.', location: 'Command Center Gate 1', minutesAgo: 21 },
      { idNum: 32, tier: 2, notes: 'Acute stress reaction, hyperventilating. Guided breathing done.', location: 'Counseling Tent 1', minutesAgo: 13 },
      { idNum: 33, tier: 5, notes: 'Fainted during aftershock; unconscious and receiving CPR.', location: 'Clinic Emergency Bay 1', minutesAgo: 3 },
      { idNum: 34, tier: 1, notes: 'Safe and waiting at assembly zone.', location: 'Track Oval East', minutesAgo: 19 },
    ];

    const now = Date.now();
    for (const item of sampleDisasterStatuses) {
      const studentId = `SHS-${1000 + item.idNum}`;
      const student = this.students.get(studentId);
      if (student) {
        const timestamp = new Date(now - item.minutesAgo * 60 * 1000).toISOString();
        this.reports.push({
          id: this.nextReportId++,
          studentId: student.studentId,
          fullName: student.name,
          section: student.section,
          safetyTier: item.tier,
          notes: item.notes,
          timestamp: timestamp,
          syncedOffline: false,
          location: item.location,
        });
      }
    }

    console.log(`Successfully seeded 120 Solano High School learners and ${sampleDisasterStatuses.length} initial reports.`);
  }

  public getStudents(section?: string, search?: string): Student[] {
    let list = Array.from(this.students.values());
    if (section && section !== 'ALL') {
      list = list.filter((s) => s.section === section);
    }
    if (search && search.trim() !== '') {
      const q = search.trim().toLowerCase();
      list = list.filter((s) => s.name.toLowerCase().includes(q) || s.studentId.toLowerCase().includes(q));
    }
    return list;
  }

  public getStudentById(studentId: string): Student | undefined {
    return this.students.get(studentId);
  }

  public saveReport(report: Partial<SafetyReport>): SafetyReport {
    if (!report.studentId) {
      throw new Error('Student ID is required');
    }

    // Auto-fill student info if recognized
    const student = this.students.get(report.studentId);
    const fullName = report.fullName || (student ? student.name : 'Unknown Learner');
    const section = report.section || (student ? student.section : 'General');

    const newReport: SafetyReport = {
      id: this.nextReportId++,
      studentId: report.studentId,
      fullName: fullName,
      section: section,
      safetyTier: Number(report.safetyTier) || 1,
      notes: report.notes || 'Status reported via SafeLearner',
      timestamp: report.timestamp || new Date().toISOString(),
      syncedOffline: !!report.syncedOffline,
      location: report.location || 'Campus Grounds',
      guardianContact: report.guardianContact || '',
    };

    // If student was not previously in the roster, register them!
    if (!student) {
      this.students.set(report.studentId, {
        id: `UUID-${this.students.size + 1}`,
        name: fullName,
        section: section,
        studentId: report.studentId,
      });
    }

    this.reports.push(newReport);
    return newReport;
  }

  public batchSyncReports(incomingReports: Partial<SafetyReport>[]): number {
    let count = 0;
    for (const r of incomingReports) {
      if (!r.studentId) continue;
      r.syncedOffline = true;
      if (!r.timestamp) {
        r.timestamp = new Date().toISOString();
      }
      this.saveReport(r);
      count++;
    }
    return count;
  }

  public getSectionDashboard(section: string): SectionDashboardResponse {
    let students = Array.from(this.students.values());
    if (section && section !== 'ALL') {
      students = students.filter((s) => s.section === section);
    }

    // In the friend's code: find latest report for each student.
    // We sort reports by timestamp descending to ensure the most recent status is selected!
    const sortedReports = [...this.reports].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    const latestReports = new Map<string, SafetyReport>();
    for (const r of sortedReports) {
      if (!latestReports.has(r.studentId)) {
        latestReports.set(r.studentId, r);
      }
    }

    const totalStudents = students.length;
    let unverified = 0;
    let tier1Safe = 0;
    let tier2Minor = 0;
    let tier3Moderate = 0;
    let tier4Serious = 0;
    let tier5Critical = 0;

    const roster: StudentStatusDto[] = [];

    for (const s of students) {
      const report = latestReports.get(s.studentId);
      const tier = report ? report.safetyTier : 0;
      const notes = report ? report.notes : 'No report submitted';
      const time = report ? report.timestamp : null;
      const syncedOffline = report ? report.syncedOffline : false;
      const location = report ? report.location : undefined;

      if (tier === 0) unverified++;
      else if (tier === 1) tier1Safe++;
      else if (tier === 2) tier2Minor++;
      else if (tier === 3) tier3Moderate++;
      else if (tier === 4) tier4Serious++;
      else if (tier === 5) tier5Critical++;
      else unverified++;

      roster.push({
        studentId: s.studentId,
        name: s.name,
        section: s.section,
        tier: tier,
        notes: notes,
        timestamp: time,
        syncedOffline: syncedOffline,
        location: location,
      });
    }

    return {
      section: section || 'ALL',
      totalStudents: students.length,
      unverified,
      tier1Safe,
      tier2Minor,
      tier3Moderate,
      tier4Serious,
      tier5Critical,
      roster,
    };
  }

  public getParentStatus(studentId: string): { report?: SafetyReport; student?: Student } {
    const student = this.students.get(studentId);
    // Find latest report for this studentId
    const matching = this.reports.filter((r) => r.studentId === studentId);
    if (matching.length === 0) {
      return { student };
    }
    matching.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    return { report: matching[0], student };
  }

  public getRecentReports(limit: number = 20): SafetyReport[] {
    return [...this.reports]
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, limit);
  }
}

const safeService = new SafeService();

async function startServer() {
  const app = express();
  const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

  app.use(express.json({ limit: '10mb' }));

  // API Endpoints matching friend's controller and additions

  // 1. Submit single status
  app.post('/api/submit-status', (req, res) => {
    try {
      const saved = safeService.saveReport(req.body);
      res.json({
        success: true,
        message: 'Safety report recorded successfully.',
        data: saved,
      });
    } catch (e: any) {
      res.status(400).json({
        success: false,
        message: e?.message || 'Error saving report',
        data: null,
      });
    }
  });

  // 2. Sync offline reports in batch
  app.post('/api/sync-offline', (req, res) => {
    try {
      const reports = req.body?.reports || [];
      const syncedCount = safeService.batchSyncReports(reports);
      res.json({
        success: true,
        message: 'Synced offline reports successfully.',
        data: syncedCount,
      });
    } catch (e: any) {
      res.status(400).json({
        success: false,
        message: 'Sync failed: ' + (e?.message || 'Unknown error'),
        data: null,
      });
    }
  });

  // 3. Section dashboard
  app.get('/api/dashboard/:section', (req, res) => {
    const section = req.params.section;
    const dashboard = safeService.getSectionDashboard(section);
    res.json(dashboard);
  });

  // 4. Parent check
  app.get('/api/parent-check/:studentId', (req, res) => {
    const studentId = req.params.studentId.trim();
    const result = safeService.getParentStatus(studentId);

    if (result.report) {
      res.json({
        status: 'Verified',
        report: result.report,
        student: result.student || {
          studentId: result.report.studentId,
          name: result.report.fullName,
          section: result.report.section,
        },
      });
    } else {
      res.status(404).json({
        success: false,
        message: 'No safety report found for this Student ID yet.',
        student: result.student || null,
        data: null,
      });
    }
  });

  // 5. Sections list
  app.get('/api/sections', (_req, res) => {
    res.json(['ALL', '10-A', '10-B', '11-STEM', '12-HUMSS']);
  });

  // 6. Students lookup
  app.get('/api/students', (req, res) => {
    const section = req.query.section as string | undefined;
    const search = req.query.search as string | undefined;
    const students = safeService.getStudents(section, search);
    res.json(students);
  });

  // 7. Recent reports stream
  app.get('/api/recent-reports', (_req, res) => {
    res.json(safeService.getRecentReports(25));
  });

  // 8. Admin reset pilot
  app.post('/api/admin/reset-pilot', (_req, res) => {
    safeService.seedPilotData();
    res.json({ success: true, message: 'Reset Solano High School pilot dataset successfully.' });
  });

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Vite middleware in dev or static serving in production
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Solano High School SafeLearner server running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
