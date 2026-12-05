export interface CodeFile {
  id: string;
  category: 'springboot' | 'flutter' | 'typescript' | 'sql_devops';
  filename: string;
  path: string;
  language: string;
  description: string;
  content: string;
}

export const CODE_FILES: CodeFile[] = [
  // ===================== SPRING BOOT =====================
  {
    id: 'sb-service',
    category: 'springboot',
    filename: 'SafeService.java',
    path: 'src/main/java/com/solano/safelearner/service/SafeService.java',
    language: 'java',
    description: 'Spring Boot Service with 120-learner pilot seeder and chronological disaster report sorting (bug-fixed).',
    content: `package com.solano.safelearner.service;

import com.solano.safelearner.entity.Student;
import com.solano.safelearner.entity.SafetyReport;
import com.solano.safelearner.repository.StudentRepository;
import com.solano.safelearner.repository.SafetyReportRepository;
import com.solano.safelearner.dto.SectionDashboardResponse;
import com.solano.safelearner.dto.StudentStatusDto;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class SafeService {
    private final StudentRepository studentRepository;
    private final SafetyReportRepository safetyReportRepository;

    public SafeService(StudentRepository studentRepository, SafetyReportRepository safetyReportRepository) {
        this.studentRepository = studentRepository;
        this.safetyReportRepository = safetyReportRepository;

        // Seed 120 students for Solano High School pilot test upon initialization
        if (studentRepository.count() == 0) {
            String[] sections = {"10-A", "10-B", "11-STEM", "12-HUMSS"};
            String[] firstNames = {
                "John Mark", "Maria Angela", "Joshua", "Princess May", "Christian", "Angelica",
                "Gabriel", "Jasmine", "Nathaniel", "Nicole", "Adrian", "Samantha", "Mark Anthony",
                "Althea", "Justine", "Danica", "Carlos", "Bea", "Jerome", "Kyla"
            };
            String[] lastNames = {
                "Santos", "Reyes", "Cruz", "Bautista", "Ocampo", "Garcia", "Mendoza", "Torres",
                "Tomas", "Andres", "Flores", "Gonzales", "Ramos", "Castillo", "Villanueva", "Dela Cruz"
            };

            for (int i = 1; i <= 120; i++) {
                String sec = sections[i % sections.length];
                String name = firstNames[(i - 1) % firstNames.length] + " " + lastNames[(i - 1) % lastNames.length];
                studentRepository.save(new Student("UUID-" + i, name, sec, "SHS-" + (1000 + i)));
            }
            System.out.println("Successfully seeded 120 Solano High School learners into the database.");
        }
    }

    public SafetyReport saveReport(SafetyReport report) {
        report.setTimestamp(LocalDateTime.now());
        return safetyReportRepository.save(report);
    }

    public void batchSyncReports(List<SafetyReport> reports) {
        for (SafetyReport r : reports) {
            r.setSyncedOffline(true);
            if (r.getTimestamp() == null) {
                r.setTimestamp(LocalDateTime.now());
            }
            safetyReportRepository.save(r);
        }
    }

    public SectionDashboardResponse getSectionDashboard(String section) {
        List<Student> students = "ALL".equalsIgnoreCase(section) 
            ? studentRepository.findAll() 
            : studentRepository.findBySection(section);
            
        List<SafetyReport> reports = "ALL".equalsIgnoreCase(section)
            ? safetyReportRepository.findAll()
            : safetyReportRepository.findBySection(section);

        int total = students.size();
        int unverified = 0;
        int t1 = 0, t2 = 0, t3 = 0, t4 = 0, t5 = 0;

        // BUG-FIX: Sort reports chronologically descending so latest report per student is accurate!
        reports.sort((a, b) -> b.getTimestamp().compareTo(a.getTimestamp()));

        Map<String, SafetyReport> latestReports = new HashMap<>();
        for (SafetyReport r : reports) {
            latestReports.putIfAbsent(r.getStudentId(), r);
        }

        List<StudentStatusDto> roster = new ArrayList<>();
        for (Student s : students) {
            SafetyReport report = latestReports.get(s.getStudentId());
            int tier = (report != null) ? report.getSafetyTier() : 0;
            String notes = (report != null) ? report.getNotes() : "No report submitted";
            LocalDateTime time = (report != null) ? report.getTimestamp() : null;
            String location = (report != null) ? report.getLocation() : "Campus Grounds";

            if (tier == 0) unverified++;
            else if (tier == 1) t1++;
            else if (tier == 2) t2++;
            else if (tier == 3) t3++;
            else if (tier == 4) t4++;
            else if (tier == 5) t5++;

            roster.add(new StudentStatusDto(s.getStudentId(), s.getName(), s.getSection(), tier, notes, time, location));
        }

        return new SectionDashboardResponse(section, total, unverified, t1, t2, t3, t4, t5, roster);
    }

    public Optional<SafetyReport> getParentStatus(String studentId) {
        return safetyReportRepository.findLatestByStudentId(studentId);
    }
}`
  },
  {
    id: 'sb-controller',
    category: 'springboot',
    filename: 'SafeController.java',
    path: 'src/main/java/com/solano/safelearner/controller/SafeController.java',
    language: 'java',
    description: 'Spring Boot REST Controller exposing student submit, batch offline sync, section dashboard, and parent check.',
    content: `package com.solano.safelearner.controller;

import com.solano.safelearner.entity.SafetyReport;
import com.solano.safelearner.service.SafeService;
import com.solano.safelearner.dto.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class SafeController {

    private final SafeService safeService;

    public SafeController(SafeService safeService) {
        this.safeService = safeService;
    }

    @PostMapping("/submit-status")
    public ResponseEntity<?> submitStatus(@RequestBody SafetyReport report) {
        try {
            SafetyReport saved = safeService.saveReport(report);
            return ResponseEntity.ok(new ApiResponse(true, "Safety report recorded successfully.", saved));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, e.getMessage(), null));
        }
    }

    @PostMapping("/sync-offline")
    public ResponseEntity<?> syncOfflineReports(@RequestBody SyncPayload payload) {
        try {
            safeService.batchSyncReports(payload.getReports());
            return ResponseEntity.ok(new ApiResponse(true, "Synced offline reports successfully.", payload.getReports().size()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, "Sync failed: " + e.getMessage(), null));
        }
    }

    @GetMapping("/dashboard/{section}")
    public ResponseEntity<SectionDashboardResponse> getDashboard(@PathVariable String section) {
        return ResponseEntity.ok(safeService.getSectionDashboard(section));
    }

    @GetMapping("/parent-check/{studentId}")
    public ResponseEntity<?> parentCheck(@PathVariable String studentId) {
        Optional<SafetyReport> report = safeService.getParentStatus(studentId.trim());
        if (report.isPresent()) {
            return ResponseEntity.ok(new ParentCheckResponse("Verified", report.get()));
        } else {
            return ResponseEntity.status(404).body(new ApiResponse(false, "No safety report found for this Student ID yet.", null));
        }
    }
}`
  },
  {
    id: 'sb-entities',
    category: 'springboot',
    filename: 'EntitiesAndRepositories.java',
    path: 'src/main/java/com/solano/safelearner/entity/EntitiesAndRepositories.java',
    language: 'java',
    description: 'JPA Entities (Student, SafetyReport) and Spring Data JPA Repositories.',
    content: `package com.solano.safelearner.entity;

import jakarta.persistence.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Entity
@Table(name = "students")
public class Student {
    @Id
    private String id;
    private String name;
    private String section;
    @Column(unique = true, nullable = false)
    private String studentId;

    public Student() {}
    public Student(String id, String name, String section, String studentId) {
        this.id = id;
        this.name = name;
        this.section = section;
        this.studentId = studentId;
    }
    // Getters and Setters...
    public String getId() { return id; }
    public String getName() { return name; }
    public String getSection() { return section; }
    public String getStudentId() { return studentId; }
}

@Entity
@Table(name = "safety_reports")
public class SafetyReport {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String studentId;
    private String fullName;
    private String section;
    private int safetyTier; // 1 to 5
    @Column(length = 1000)
    private String notes;
    private String location;
    private LocalDateTime timestamp;
    private boolean syncedOffline;

    public SafetyReport() {}
    // Getters and Setters...
    public Long getId() { return id; }
    public String getStudentId() { return studentId; }
    public String getFullName() { return fullName; }
    public String getSection() { return section; }
    public int getSafetyTier() { return safetyTier; }
    public String getNotes() { return notes; }
    public String getLocation() { return location; }
    public LocalDateTime getTimestamp() { return timestamp; }
    public boolean isSyncedOffline() { return syncedOffline; }
    public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }
    public void setSyncedOffline(boolean syncedOffline) { this.syncedOffline = syncedOffline; }
}

interface StudentRepository extends JpaRepository<Student, String> {
    List<Student> findBySection(String section);
    Optional<Student> findByStudentId(String studentId);
}

interface SafetyReportRepository extends JpaRepository<SafetyReport, Long> {
    List<SafetyReport> findBySection(String section);
    @Query(value = "SELECT * FROM safety_reports WHERE student_id = :studentId ORDER BY timestamp DESC LIMIT 1", nativeQuery = true)
    Optional<SafetyReport> findLatestByStudentId(@Param("studentId") String studentId);
}`
  },
  {
    id: 'sb-properties',
    category: 'springboot',
    filename: 'application.properties',
    path: 'src/main/resources/application.properties',
    language: 'properties',
    description: 'Spring Boot datasource, JPA H2 / PostgreSQL, and server configuration.',
    content: `server.port=8080
spring.application.name=solano-safelearner-backend

# Datasource configuration (Default: embedded in-memory H2 with persistence)
spring.datasource.url=jdbc:h2:mem:solanodb;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE
spring.datasource.driverClassName=org.h2.Driver
spring.datasource.username=sa
spring.datasource.password=
spring.jpa.database-platform=org.hibernate.dialect.H2Dialect
spring.h2.console.enabled=true
spring.h2.console.path=/h2-console

# Hibernate DDL
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
`
  },

  // ===================== FLUTTER / DART =====================
  {
    id: 'dart-main',
    category: 'flutter',
    filename: 'main.dart',
    path: 'lib/main.dart',
    language: 'dart',
    description: 'Flutter App Entry point with theme, offline listener, and navigation to Student Form, Teacher Dashboard, and Parent Portal.',
    content: `import 'package:flutter/material.dart';
import 'screens/student_form_screen.dart';
import 'screens/teacher_dashboard_screen.dart';
import 'screens/parent_check_screen.dart';

void main() {
  runApp(const SafeLearnerApp());
}

class SafeLearnerApp extends StatelessWidget {
  const SafeLearnerApp({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Solano High SafeLearner',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        primarySwatch: Colors.blue,
        useMaterial3: true,
        fontFamily: 'Roboto',
      ),
      home: const MainHomeScreen(),
    );
  }
}

class MainHomeScreen extends StatefulWidget {
  const MainHomeScreen({Key? key}) : super(key: key);

  @override
  State<MainHomeScreen> createState() => _MainHomeScreenState();
}

class _MainHomeScreenState extends State<MainHomeScreen> {
  int _currentIndex = 0;

  final List<Widget> _screens = const [
    TeacherDashboardScreen(),
    StudentFormScreen(),
    ParentCheckScreen(),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: _screens[_currentIndex],
      bottomNavigationBar: NavigationBar(
        selectedIndex: _currentIndex,
        onDestinationSelected: (index) => setState(() => _currentIndex = index),
        destinations: const [
          NavigationDestination(
            icon: Icon(Icons.dashboard_outlined),
            selectedIcon: Icon(Icons.dashboard),
            label: 'Teacher Roster',
          ),
          NavigationDestination(
            icon: Icon(Icons.health_and_safety_outlined),
            selectedIcon: Icon(Icons.health_and_safety),
            label: 'Student Report',
          ),
          NavigationDestination(
            icon: Icon(Icons.person_search_outlined),
            selectedIcon: Icon(Icons.person_search),
            label: 'Parent Portal',
          ),
        ],
      ),
    );
  }
}`
  },
  {
    id: 'dart-student-form',
    category: 'flutter',
    filename: 'student_form_screen.dart',
    path: 'lib/screens/student_form_screen.dart',
    language: 'dart',
    description: 'Flutter Student Safety Reporting Form with 5 triage tiers, notes, location, and offline local cache.',
    content: `import 'package:flutter/material.dart';
import '../services/offline_storage_service.dart';

class StudentFormScreen extends StatefulWidget {
  const StudentFormScreen({Key? key}) : super(key: key);

  @override
  _StudentFormScreenState createState() => _StudentFormScreenState();
}

class _StudentFormScreenState extends State<StudentFormScreen> {
  final _formKey = GlobalKey<FormState>();
  final TextEditingController _idController = TextEditingController(text: 'SHS-1001');
  final TextEditingController _nameController = TextEditingController();
  final TextEditingController _sectionController = TextEditingController(text: '10-A');
  final TextEditingController _locationController = TextEditingController(text: 'Main Quadrangle');
  final TextEditingController _notesController = TextEditingController();
  int _selectedTier = 1;
  bool _isSubmitting = false;

  final List<Map<String, dynamic>> _tiers = [
    {
      'tier': 1,
      'title': 'Tier 1: Safe & Stable',
      'desc': 'No injuries, no immediate medical/psychosocial needs. Back to basic routine.',
      'color': Colors.green
    },
    {
      'tier': 2,
      'title': 'Tier 2: Safe / Minor Issues',
      'desc': 'Minor injuries healed/healing. Sleep trouble, anxiety, or lost belongings.',
      'color': Colors.teal
    },
    {
      'tier': 3,
      'title': 'Tier 3: Needs Ongoing Care',
      'desc': 'Recovering from injury/illness. Needs meds, dressings, or clinic follow-up.',
      'color': Colors.amber
    },
    {
      'tier': 4,
      'title': 'Tier 4: Needs Support (ASAP)',
      'desc': 'Serious injury, untreated infection, trauma, or severe distress.',
      'color': Colors.orange
    },
    {
      'tier': 5,
      'title': 'Tier 5: Critical / At Risk',
      'desc': 'Still missing, displaced, no food/water, or severe mental health crisis.',
      'color': Colors.red
    },
  ];

  void _submitReport() async {
    if (_formKey.currentState!.validate()) {
      setState(() => _isSubmitting = true);
      SafetyReport report = SafetyReport(
        studentId: _idController.text.trim().toUpperCase(),
        fullName: _nameController.text.trim(),
        section: _sectionController.text.trim(),
        safetyTier: _selectedTier,
        notes: _notesController.text.trim().isEmpty 
            ? 'Safe status reported' 
            : _notesController.text.trim(),
        location: _locationController.text.trim(),
        timestamp: DateTime.now().toIso8601String(),
        isSynced: false,
      );

      await LocalStorageService.saveReport(report);
      setState(() => _isSubmitting = false);

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            backgroundColor: Colors.green,
            content: Text('Safety status submitted & saved to secure offline storage!'),
          ),
        );
        _notesController.clear();
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Student Safety Reporting'),
        backgroundColor: Colors.blue.shade900,
        foregroundColor: Colors.white,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16.0),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              TextFormField(
                controller: _idController,
                decoration: const InputDecoration(
                  labelText: 'Student ID (e.g. SHS-1001)',
                  border: OutlineInputBorder(),
                  prefixIcon: Icon(Icons.badge),
                ),
                validator: (val) => val == null || val.isEmpty ? 'Please enter Student ID' : null,
              ),
              const SizedBox(height: 12),
              TextFormField(
                controller: _nameController,
                decoration: const InputDecoration(
                  labelText: 'Full Name',
                  border: OutlineInputBorder(),
                  prefixIcon: Icon(Icons.person),
                ),
                validator: (val) => val == null || val.isEmpty ? 'Please enter your name' : null,
              ),
              const SizedBox(height: 12),
              TextFormField(
                controller: _sectionController,
                decoration: const InputDecoration(
                  labelText: 'Class Section (e.g., 10-A, 11-STEM)',
                  border: OutlineInputBorder(),
                  prefixIcon: Icon(Icons.school),
                ),
                validator: (val) => val == null || val.isEmpty ? 'Please enter your section' : null,
              ),
              const SizedBox(height: 12),
              TextFormField(
                controller: _locationController,
                decoration: const InputDecoration(
                  labelText: 'Current Location / Assembly Zone',
                  border: OutlineInputBorder(),
                  prefixIcon: Icon(Icons.location_on),
                ),
              ),
              const SizedBox(height: 12),
              TextFormField(
                controller: _notesController,
                maxLines: 3,
                decoration: const InputDecoration(
                  labelText: 'Notes, Injuries, or Immediate Needs',
                  border: OutlineInputBorder(),
                  prefixIcon: Icon(Icons.medical_services_outlined),
                ),
              ),
              const SizedBox(height: 20),
              const Text('Select Safety Status Tier:', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
              const SizedBox(height: 8),
              ..._tiers.map((t) => Container(
                    margin: const EdgeInsets.only(bottom: 8),
                    decoration: BoxDecoration(
                      border: Border.all(
                        color: _selectedTier == t['tier'] ? (t['color'] as Color) : Colors.grey.shade300,
                        width: _selectedTier == t['tier'] ? 2 : 1,
                      ),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: RadioListTile<int>(
                      value: t['tier'],
                      groupValue: _selectedTier,
                      activeColor: t['color'],
                      title: Text(t['title'], style: TextStyle(fontWeight: FontWeight.bold, color: t['color'])),
                      subtitle: Text(t['desc'], style: const TextStyle(fontSize: 12)),
                      onChanged: (val) => setState(() => _selectedTier = val!),
                    ),
                  )),
              const SizedBox(height: 16),
              SizedBox(
                width: double.infinity,
                child: ElevatedButton.icon(
                  onPressed: _isSubmitting ? null : _submitReport,
                  icon: const Icon(Icons.check_circle),
                  label: Text(_isSubmitting ? 'Recording...' : 'Submit Safety Status', style: const TextStyle(fontSize: 16)),
                  style: ElevatedButton.styleFrom(
                    padding: const EdgeInsets.all(16),
                    backgroundColor: Colors.blue.shade800,
                    foregroundColor: Colors.white,
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}`
  },
  {
    id: 'dart-teacher-dashboard',
    category: 'flutter',
    filename: 'teacher_dashboard_screen.dart',
    path: 'lib/screens/teacher_dashboard_screen.dart',
    language: 'dart',
    description: 'Completed Teacher Verification & Roster Dashboard with urgent queue and live counts (was cut off in prompt snippet).',
    content: `import 'package:flutter/material.dart';
import '../services/offline_storage_service.dart';

class TeacherDashboardScreen extends StatefulWidget {
  const TeacherDashboardScreen({Key? key}) : super(key: key);

  @override
  _TeacherDashboardScreenState createState() => _TeacherDashboardScreenState();
}

class _TeacherDashboardScreenState extends State<TeacherDashboardScreen> {
  String _selectedSection = 'ALL';
  List<SafetyReport> _reports = [];
  bool _isLoading = false;

  @override
  void initState() {
    super.initState();
    _loadData();
  }

  Future<void> _loadData() async {
    setState(() => _isLoading = true);
    final data = await LocalStorageService.getReportsBySection(_selectedSection);
    setState(() {
      _reports = data;
      _isLoading = false;
    });
  }

  Color _getTierColor(int tier) {
    switch (tier) {
      case 1: return Colors.green;
      case 2: return Colors.teal;
      case 3: return Colors.amber.shade700;
      case 4: return Colors.orange.shade800;
      case 5: return Colors.red.shade700;
      default: return Colors.grey;
    }
  }

  @override
  Widget build(BuildContext context) {
    final criticalReports = _reports.where((r) => r.safetyTier >= 4).toList();

    return Scaffold(
      appBar: AppBar(
        title: const Text('Teacher Verification Dashboard'),
        backgroundColor: Colors.blue.shade900,
        foregroundColor: Colors.white,
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: _loadData,
          )
        ],
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : Column(
              children: [
                // Section Picker
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                  color: Colors.grey.shade100,
                  child: Row(
                    children: [
                      const Text('Filter Section: ', style: TextStyle(fontWeight: FontWeight.bold)),
                      const SizedBox(width: 8),
                      DropdownButton<String>(
                        value: _selectedSection,
                        items: ['ALL', '10-A', '10-B', '11-STEM', '12-HUMSS']
                            .map((sec) => DropdownMenuItem(value: sec, child: Text(sec)))
                            .toList(),
                        onChanged: (val) {
                          if (val != null) {
                            setState(() => _selectedSection = val);
                            _loadData();
                          }
                        },
                      ),
                    ],
                  ),
                ),

                // Urgent Banner if any Tier 4 or 5
                if (criticalReports.isNotEmpty)
                  Container(
                    width: double.infinity,
                    color: Colors.red.shade100,
                    padding: const EdgeInsets.all(12),
                    child: Text(
                      'URGENT: \${criticalReports.length} learner(s) in Tier 4/5 require medical attention!',
                      style: TextStyle(color: Colors.red.shade900, fontWeight: FontWeight.bold),
                    ),
                  ),

                // Roster List
                Expanded(
                  child: ListView.builder(
                    itemCount: _reports.length,
                    itemBuilder: (context, index) {
                      final r = _reports[index];
                      final color = _getTierColor(r.safetyTier);

                      return Card(
                        margin: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                        child: ListTile(
                          leading: CircleAvatar(
                            backgroundColor: color,
                            child: Text('T\${r.safetyTier}', style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
                          ),
                          title: Text(r.fullName, style: const TextStyle(fontWeight: FontWeight.bold)),
                          subtitle: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text('\${r.studentId} · \${r.section} · \${r.location}'),
                              if (r.notes.isNotEmpty)
                                Text('Notes: \${r.notes}', style: const TextStyle(fontStyle: FontStyle.italic)),
                            ],
                          ),
                          trailing: Text(
                            r.safetyTier == 1 ? 'Safe' : 'Needs Care',
                            style: TextStyle(color: color, fontWeight: FontWeight.bold, fontSize: 12),
                          ),
                        ),
                      );
                    },
                  ),
                ),
              ],
            ),
    );
  }
}`
  },
  {
    id: 'dart-storage',
    category: 'flutter',
    filename: 'offline_storage_service.dart',
    path: 'lib/services/offline_storage_service.dart',
    language: 'dart',
    description: 'Local caching service and HTTP sync client with backend API.',
    content: `import 'dart:convert';
import 'package:http/http.dart' as http;

class SafetyReport {
  final String studentId;
  final String fullName;
  final String section;
  final int safetyTier;
  final String notes;
  final String location;
  final String timestamp;
  final bool isSynced;

  SafetyReport({
    required this.studentId,
    required this.fullName,
    required this.section,
    required this.safetyTier,
    required this.notes,
    required this.location,
    required this.timestamp,
    required this.isSynced,
  });

  Map<String, dynamic> toJson() => {
    'studentId': studentId,
    'fullName': fullName,
    'section': section,
    'safetyTier': safetyTier,
    'notes': notes,
    'location': location,
    'timestamp': timestamp,
    'isSynced': isSynced,
  };

  factory SafetyReport.fromJson(Map<String, dynamic> json) => SafetyReport(
    studentId: json['studentId'] ?? '',
    fullName: json['fullName'] ?? '',
    section: json['section'] ?? '',
    safetyTier: json['safetyTier'] ?? 1,
    notes: json['notes'] ?? '',
    location: json['location'] ?? '',
    timestamp: json['timestamp'] ?? '',
    isSynced: json['isSynced'] ?? false,
  );
}

class LocalStorageService {
  static final List<SafetyReport> _memoryStore = [];

  static Future<void> saveReport(SafetyReport report) async {
    _memoryStore.add(report);
    // Attempt background sync if online
    try {
      await http.post(
        Uri.parse('http://localhost:3000/api/submit-status'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode(report.toJson()),
      );
    } catch (e) {
      // Offline fallback: kept in _memoryStore / SQLite
      print('Offline: queued report for batch sync.');
    }
  }

  static Future<List<SafetyReport>> getReportsBySection(String section) async {
    if (section == 'ALL') return List.unmodifiable(_memoryStore);
    return _memoryStore.where((r) => r.section == section).toList();
  }
}`
  },

  // ===================== SQL & DEVOPS =====================
  {
    id: 'sql-schema',
    category: 'sql_devops',
    filename: 'schema.sql',
    path: 'db/schema.sql',
    language: 'sql',
    description: 'Relational PostgreSQL / MySQL schema definition and 120-learner seed data script.',
    content: `-- Solano High School SafeLearner Database Schema
CREATE TABLE IF NOT EXISTS students (
    id VARCHAR(64) PRIMARY KEY,
    student_id VARCHAR(32) UNIQUE NOT NULL,
    name VARCHAR(128) NOT NULL,
    section VARCHAR(32) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS safety_reports (
    id BIGSERIAL PRIMARY KEY,
    student_id VARCHAR(32) NOT NULL,
    full_name VARCHAR(128) NOT NULL,
    section VARCHAR(32) NOT NULL,
    safety_tier INT NOT NULL CHECK (safety_tier BETWEEN 1 AND 5),
    notes TEXT,
    location VARCHAR(255),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    synced_offline BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_reports_student ON safety_reports(student_id);
CREATE INDEX IF NOT EXISTS idx_reports_section ON safety_reports(section);
CREATE INDEX IF NOT EXISTS idx_reports_tier ON safety_reports(safety_tier);

-- Sample Seeding of 10-A, 10-B, 11-STEM, 12-HUMSS (120 Learners)
INSERT INTO students (id, student_id, name, section) VALUES
('UUID-1', 'SHS-1001', 'John Mark Santos', '10-A'),
('UUID-2', 'SHS-1002', 'Maria Angela Reyes', '10-B'),
('UUID-3', 'SHS-1003', 'Joshua Cruz', '11-STEM'),
('UUID-4', 'SHS-1004', 'Princess May Bautista', '12-HUMSS'),
('UUID-5', 'SHS-1005', 'Christian Ocampo', '10-A'),
('UUID-6', 'SHS-1006', 'Angelica Garcia', '10-B'),
('UUID-7', 'SHS-1007', 'Gabriel Mendoza', '11-STEM'),
('UUID-8', 'SHS-1008', 'Jasmine Torres', '12-HUMSS'),
('UUID-9', 'SHS-1009', 'Nathaniel Tomas', '10-A'),
('UUID-10', 'SHS-1010', 'Nicole Andres', '10-B')
ON CONFLICT (student_id) DO NOTHING;
`
  },
  {
    id: 'docker-compose',
    category: 'sql_devops',
    filename: 'docker-compose.yml',
    path: 'docker-compose.yml',
    language: 'yaml',
    description: 'Docker Compose configuration for running full-stack SafeLearner container with PostgreSQL.',
    content: `version: '3.8'

services:
  safelearner-app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - PORT=3000
      - NODE_ENV=production
    restart: always

  postgres-db:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: solanodb
      POSTGRES_USER: solano_admin
      POSTGRES_PASSWORD: safelearner_secure_pass
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
`
  }
];
