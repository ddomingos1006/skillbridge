import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage, db } from "./storage";
import { 
  users, studentProfiles, companyProfiles, tasks, applications, 
  submissions, reviews, skillsPassportEntries,
  insertTaskSchema, insertApplicationSchema, insertSubmissionSchema, insertReviewSchema
} from "@shared/schema";
import { sql } from "drizzle-orm";

// ── Matching Algorithm ──
function computeMatchScore(
  studentSkills: string[], 
  studentCourses: string[],
  taskSkills: string[], 
  taskCategory: string,
  completedTaskCount: number
): { score: number; explanation: string } {
  const reasons: string[] = [];
  let score = 0;

  // Skill overlap (up to 50 points)
  const normalizedStudentSkills = studentSkills.map(s => s.toLowerCase().trim());
  const normalizedTaskSkills = taskSkills.map(s => s.toLowerCase().trim());
  const matchedSkills = normalizedTaskSkills.filter(ts => 
    normalizedStudentSkills.some(ss => ss.includes(ts) || ts.includes(ss))
  );
  const skillScore = taskSkills.length > 0 
    ? Math.round((matchedSkills.length / taskSkills.length) * 50) 
    : 25;
  score += skillScore;
  if (matchedSkills.length > 0) {
    reasons.push(`Skills: ${matchedSkills.join(", ")}`);
  }

  // Course relevance (up to 25 points)
  const categoryKeywords = taskCategory.toLowerCase().split(/[\s,&/]+/);
  const courseMatches = studentCourses.filter(c => {
    const cl = c.toLowerCase();
    return categoryKeywords.some(kw => cl.includes(kw)) || 
           normalizedTaskSkills.some(ts => cl.includes(ts));
  });
  const courseScore = Math.min(courseMatches.length * 8, 25);
  score += courseScore;
  if (courseMatches.length > 0) {
    reasons.push(`Courses: ${courseMatches.join(", ")}`);
  }

  // Prior task history (up to 15 points)
  const historyScore = Math.min(completedTaskCount * 5, 15);
  score += historyScore;
  if (completedTaskCount > 0) {
    reasons.push(`${completedTaskCount} completed task${completedTaskCount > 1 ? "s" : ""}`);
  }

  // Category fit bonus (up to 10 points)
  const hasRelevantSkill = normalizedStudentSkills.some(ss => 
    categoryKeywords.some(kw => ss.includes(kw))
  );
  if (hasRelevantSkill) {
    score += 10;
    reasons.push(`Category fit: ${taskCategory}`);
  }

  score = Math.min(score, 100);
  const explanation = reasons.length > 0 
    ? `Matched because of ${reasons.join(" | ")}` 
    : "General applicant";

  return { score, explanation };
}

// ── Seed Data ──
async function seedDatabase() {
  // Check if already seeded
  const existingUsers = db.select().from(users).all();
  if (existingUsers.length > 0) return;

  const now = new Date().toISOString();
  const yesterday = new Date(Date.now() - 86400000).toISOString();
  const weekAgo = new Date(Date.now() - 604800000).toISOString();
  const twoWeeksAgo = new Date(Date.now() - 1209600000).toISOString();

  // Create users
  const studentUsers = [
    { username: "alex.chen", password: "demo123", role: "student", name: "Alex Chen", email: "alex.chen@uw.edu", avatarUrl: null, createdAt: twoWeeksAgo },
    { username: "maria.garcia", password: "demo123", role: "student", name: "Maria Garcia", email: "maria.garcia@stanford.edu", avatarUrl: null, createdAt: twoWeeksAgo },
    { username: "jordan.lee", password: "demo123", role: "student", name: "Jordan Lee", email: "jordan.lee@mit.edu", avatarUrl: null, createdAt: weekAgo },
    { username: "priya.patel", password: "demo123", role: "student", name: "Priya Patel", email: "priya.patel@berkeley.edu", avatarUrl: null, createdAt: weekAgo },
    { username: "sam.washington", password: "demo123", role: "student", name: "Sam Washington", email: "sam.w@gatech.edu", avatarUrl: null, createdAt: yesterday },
  ];

  const companyUsers = [
    { username: "techflow", password: "demo123", role: "company", name: "TechFlow AI", email: "hiring@techflow.ai", avatarUrl: null, createdAt: twoWeeksAgo },
    { username: "greenleaf", password: "demo123", role: "company", name: "GreenLeaf Analytics", email: "team@greenleaf.co", avatarUrl: null, createdAt: twoWeeksAgo },
    { username: "quantumdata", password: "demo123", role: "company", name: "QuantumData Labs", email: "jobs@quantumdata.io", avatarUrl: null, createdAt: weekAgo },
    { username: "nextera", password: "demo123", role: "company", name: "NextEra Design", email: "work@nextera.design", avatarUrl: null, createdAt: weekAgo },
    { username: "skyline", password: "demo123", role: "company", name: "Skyline Robotics", email: "hr@skylinerobotics.com", avatarUrl: null, createdAt: yesterday },
  ];

  const adminUser = { username: "admin", password: "admin123", role: "admin", name: "Admin", email: "admin@skillbridge.app", avatarUrl: null, createdAt: twoWeeksAgo };

  // Insert all users
  for (const u of [...studentUsers, ...companyUsers, adminUser]) {
    db.insert(users).values(u).run();
  }

  // Student profiles
  const profiles = [
    { userId: 1, school: "University of Washington", major: "Computer Science", graduationYear: 2026, skills: JSON.stringify(["Python", "Machine Learning", "Data Analysis", "SQL", "TensorFlow", "NumPy"]), courses: JSON.stringify(["CSE 446 Machine Learning", "STAT 311 Statistics", "CSE 332 Data Structures", "MATH 318 Advanced Linear Algebra"]), projects: JSON.stringify(["Built ML pipeline for sentiment analysis", "Kaggle top 5% in housing prices"]), resumeUrl: "https://example.com/alex-resume.pdf", bio: "ML enthusiast with hands-on experience in deep learning and data pipelines." },
    { userId: 2, school: "Stanford University", major: "Data Science", graduationYear: 2025, skills: JSON.stringify(["Python", "R", "Data Visualization", "Statistical Modeling", "Tableau", "SQL"]), courses: JSON.stringify(["CS 229 Machine Learning", "STATS 200 Statistical Inference", "CS 161 Algorithms"]), projects: JSON.stringify(["Visualized COVID spread using D3.js", "Built predictive model for retail sales"]), resumeUrl: "https://example.com/maria-resume.pdf", bio: "Data scientist focused on visualization and statistical inference." },
    { userId: 3, school: "MIT", major: "Electrical Engineering & CS", graduationYear: 2026, skills: JSON.stringify(["C++", "Python", "React", "Node.js", "TypeScript", "AWS"]), courses: JSON.stringify(["6.006 Algorithms", "6.036 Intro to ML", "6.031 Software Construction"]), projects: JSON.stringify(["Full-stack web app for campus events", "IoT sensor dashboard"]), resumeUrl: "https://example.com/jordan-resume.pdf", bio: "Full-stack developer with strong systems background." },
    { userId: 4, school: "UC Berkeley", major: "Statistics", graduationYear: 2025, skills: JSON.stringify(["Python", "R", "SQL", "Data Cleaning", "Pandas", "Scikit-learn"]), courses: JSON.stringify(["STAT 133 Data Computing", "STAT 150 Stochastic Processes", "CS 189 Machine Learning"]), projects: JSON.stringify(["A/B testing framework for e-commerce", "Bayesian analysis of election data"]), resumeUrl: null, bio: "Statistics major passionate about causal inference and experimentation." },
    { userId: 5, school: "Georgia Tech", major: "Computer Science", graduationYear: 2027, skills: JSON.stringify(["JavaScript", "React", "CSS", "Figma", "Node.js", "MongoDB"]), courses: JSON.stringify(["CS 1331 Intro to OOP", "CS 1332 Data Structures", "CS 2340 Objects and Design"]), projects: JSON.stringify(["Personal portfolio website", "To-do app with React"]), resumeUrl: null, bio: "Aspiring front-end developer eager to build beautiful, functional interfaces." },
  ];
  for (const p of profiles) {
    db.insert(studentProfiles).values(p).run();
  }

  // Company profiles
  const companies = [
    { userId: 6, companyName: "TechFlow AI", industry: "Artificial Intelligence", website: "https://techflow.ai", description: "Building next-gen AI tools for enterprise workflow automation.", logoUrl: null, size: "11-50" },
    { userId: 7, companyName: "GreenLeaf Analytics", industry: "Environmental Tech", website: "https://greenleaf.co", description: "Data-driven solutions for sustainability and carbon tracking.", logoUrl: null, size: "1-10" },
    { userId: 8, companyName: "QuantumData Labs", industry: "Data Infrastructure", website: "https://quantumdata.io", description: "High-performance data pipelines and analytics infrastructure.", logoUrl: null, size: "51-200" },
    { userId: 9, companyName: "NextEra Design", industry: "Design & UX", website: "https://nextera.design", description: "Award-winning design studio specializing in product design.", logoUrl: null, size: "1-10" },
    { userId: 10, companyName: "Skyline Robotics", industry: "Robotics", website: "https://skylinerobotics.com", description: "Autonomous systems and robotics for industrial applications.", logoUrl: null, size: "11-50" },
  ];
  for (const c of companies) {
    db.insert(companyProfiles).values(c).run();
  }

  // Tasks
  const deadline1 = new Date(Date.now() + 14 * 86400000).toISOString();
  const deadline2 = new Date(Date.now() + 21 * 86400000).toISOString();
  const deadline3 = new Date(Date.now() + 7 * 86400000).toISOString();
  const pastDeadline = new Date(Date.now() - 3 * 86400000).toISOString();

  const taskData = [
    { companyId: 6, title: "Build a Sentiment Analysis Pipeline", description: "Create a Python pipeline that processes customer reviews and classifies sentiment using a pre-trained model. Include data cleaning, tokenization, and a simple accuracy report.", category: "Machine Learning", requiredSkills: JSON.stringify(["Python", "Machine Learning", "Data Analysis"]), estimatedHours: 6, bounty: 18000, deliverables: "Python notebook + accuracy report + README", deadline: deadline1, status: "open", acceptedStudentId: null, createdAt: weekAgo },
    { companyId: 7, title: "Data Cleaning for Carbon Emissions Dataset", description: "Clean and normalize a messy CSV dataset of carbon emissions data from 50 countries. Handle missing values, standardize units, and output a clean dataset with documentation.", category: "Data Analysis", requiredSkills: JSON.stringify(["Python", "Data Cleaning", "Pandas", "SQL"]), estimatedHours: 4, bounty: 12000, deliverables: "Cleaned CSV + data dictionary + Python script", deadline: deadline2, status: "open", acceptedStudentId: null, createdAt: weekAgo },
    { companyId: 8, title: "Create Interactive Dashboard Mockup", description: "Design and build a working prototype of an analytics dashboard using React and Recharts. Should display sample KPIs, line charts, and a filterable data table.", category: "Frontend Development", requiredSkills: JSON.stringify(["React", "TypeScript", "CSS", "Data Visualization"]), estimatedHours: 8, bounty: 25000, deliverables: "React app + deployed preview + source code", deadline: deadline1, status: "open", acceptedStudentId: null, createdAt: yesterday },
    { companyId: 9, title: "UX Audit of Mobile Checkout Flow", description: "Perform a heuristic evaluation of our mobile checkout flow. Identify usability issues, provide annotated screenshots, and suggest 5-10 actionable improvements.", category: "UX Research", requiredSkills: JSON.stringify(["Figma", "UX Research", "Design Thinking"]), estimatedHours: 5, bounty: 15000, deliverables: "PDF report with annotated screenshots + priority matrix", deadline: deadline2, status: "open", acceptedStudentId: null, createdAt: yesterday },
    { companyId: 10, title: "Python Script for Sensor Data Processing", description: "Write a Python script that reads time-series data from IoT sensors, detects anomalies using statistical methods, and generates a summary report.", category: "Data Engineering", requiredSkills: JSON.stringify(["Python", "Data Analysis", "Statistics"]), estimatedHours: 5, bounty: 15000, deliverables: "Python script + sample output + documentation", deadline: deadline3, status: "open", acceptedStudentId: null, createdAt: now },
    { companyId: 6, title: "API Documentation Writer", description: "Write comprehensive API documentation for our REST API endpoints. Include request/response examples, error codes, and authentication flow.", category: "Technical Writing", requiredSkills: JSON.stringify(["Technical Writing", "REST APIs", "Markdown"]), estimatedHours: 4, bounty: 10000, deliverables: "Markdown documentation files", deadline: deadline2, status: "open", acceptedStudentId: null, createdAt: now },
    { companyId: 7, title: "Statistical Analysis of Survey Results", description: "Analyze survey responses from 500 participants about sustainability practices. Produce descriptive statistics, key insights, and 3-4 publication-ready charts.", category: "Data Analysis", requiredSkills: JSON.stringify(["R", "Statistical Modeling", "Data Visualization"]), estimatedHours: 6, bounty: 18000, deliverables: "R notebook + charts (PNG/SVG) + summary document", deadline: deadline1, status: "open", acceptedStudentId: null, createdAt: now },
    // Completed tasks
    { companyId: 6, title: "Train a Text Classifier for Support Tickets", description: "Built and trained a text classification model to categorize customer support tickets into 8 categories.", category: "Machine Learning", requiredSkills: JSON.stringify(["Python", "Machine Learning", "NLP"]), estimatedHours: 7, bounty: 21000, deliverables: "Trained model + evaluation metrics + deployment script", deadline: pastDeadline, status: "completed", acceptedStudentId: 1, createdAt: twoWeeksAgo },
    { companyId: 8, title: "Build CSV Import Feature", description: "Implemented a CSV import feature with validation, error handling, and progress indication.", category: "Frontend Development", requiredSkills: JSON.stringify(["React", "TypeScript", "Node.js"]), estimatedHours: 5, bounty: 15000, deliverables: "React component + backend endpoint + tests", deadline: pastDeadline, status: "completed", acceptedStudentId: 3, createdAt: twoWeeksAgo },
    { companyId: 7, title: "Exploratory Data Analysis on Water Quality", description: "Conducted EDA on water quality measurements from 200 monitoring stations.", category: "Data Analysis", requiredSkills: JSON.stringify(["Python", "Pandas", "Data Visualization"]), estimatedHours: 4, bounty: 12000, deliverables: "Jupyter notebook + visualizations + findings doc", deadline: pastDeadline, status: "completed", acceptedStudentId: 2, createdAt: twoWeeksAgo },
  ];
  for (const t of taskData) {
    db.insert(tasks).values(t).run();
  }

  // Applications for completed tasks
  const appData = [
    { taskId: 8, studentId: 1, coverNote: "I have extensive experience with NLP and text classification. My Kaggle work directly applies here.", status: "accepted", matchScore: 92, matchExplanation: "Matched because of Skills: python, machine learning | Courses: CSE 446 Machine Learning | 0 completed tasks | Category fit: Machine Learning", createdAt: twoWeeksAgo },
    { taskId: 9, studentId: 3, coverNote: "I built a full-stack campus events app with React and Node.js. This is right in my wheelhouse.", status: "accepted", matchScore: 85, matchExplanation: "Matched because of Skills: react, typescript, node.js | Courses: 6.031 Software Construction | Category fit: Frontend Development", createdAt: twoWeeksAgo },
    { taskId: 10, studentId: 2, coverNote: "My data visualization and analysis skills from Stanford make me a great fit for this EDA project.", status: "accepted", matchScore: 88, matchExplanation: "Matched because of Skills: python, data visualization | Courses: STATS 200 Statistical Inference | Category fit: Data Analysis", createdAt: twoWeeksAgo },
    { taskId: 8, studentId: 4, coverNote: "I have strong Python and ML skills from Berkeley's CS 189.", status: "rejected", matchScore: 75, matchExplanation: "Matched because of Skills: python | Courses: CS 189 Machine Learning", createdAt: twoWeeksAgo },
  ];
  for (const a of appData) {
    db.insert(applications).values(a).run();
  }

  // Submissions for completed tasks
  const subData = [
    { taskId: 8, studentId: 1, submissionUrl: "https://github.com/alexchen/ticket-classifier", notes: "Achieved 91% accuracy on the test set. Included a deployment script with Docker support.", createdAt: weekAgo },
    { taskId: 9, studentId: 3, submissionUrl: "https://github.com/jordanlee/csv-import", notes: "Handles CSV files up to 100MB with streaming. Added error row export feature.", createdAt: weekAgo },
    { taskId: 10, studentId: 2, submissionUrl: "https://github.com/mariagarcia/water-quality-eda", notes: "Discovered a strong correlation between industrial proximity and contamination levels.", createdAt: weekAgo },
  ];
  for (const s of subData) {
    db.insert(submissions).values(s).run();
  }

  // Reviews for completed tasks
  const reviewData = [
    { taskId: 8, studentId: 1, companyId: 6, rating: 5, feedback: "Exceptional work. Alex delivered a production-ready classifier with thorough documentation. Would hire again.", createdAt: weekAgo },
    { taskId: 9, studentId: 3, companyId: 8, rating: 4, feedback: "Solid implementation with good error handling. The streaming approach was clever. Minor documentation gaps.", createdAt: weekAgo },
    { taskId: 10, studentId: 2, companyId: 7, rating: 5, feedback: "Maria's analysis was insightful and the visualizations were publication-quality. Highly recommended.", createdAt: weekAgo },
  ];
  for (const r of reviewData) {
    db.insert(reviews).values(r).run();
  }

  // Skills passport entries
  const passportData = [
    { studentId: 1, taskId: 8, taskTitle: "Train a Text Classifier for Support Tickets", companyName: "TechFlow AI", category: "Machine Learning", verifiedSkills: JSON.stringify(["Python", "Machine Learning", "NLP", "Text Classification"]), rating: 5, completedAt: weekAgo },
    { studentId: 3, taskId: 9, taskTitle: "Build CSV Import Feature", companyName: "QuantumData Labs", category: "Frontend Development", verifiedSkills: JSON.stringify(["React", "TypeScript", "Node.js", "CSV Processing"]), rating: 4, completedAt: weekAgo },
    { studentId: 2, taskId: 10, taskTitle: "Exploratory Data Analysis on Water Quality", companyName: "GreenLeaf Analytics", category: "Data Analysis", verifiedSkills: JSON.stringify(["Python", "Data Visualization", "Pandas", "Statistical Analysis"]), rating: 5, completedAt: weekAgo },
  ];
  for (const p of passportData) {
    db.insert(skillsPassportEntries).values(p).run();
  }

  console.log("Database seeded with demo data");
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Run migrations and seed
  db.run(sql`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    role TEXT NOT NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    avatar_url TEXT,
    created_at TEXT NOT NULL
  )`);
  db.run(sql`CREATE TABLE IF NOT EXISTS student_profiles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL UNIQUE,
    school TEXT NOT NULL,
    major TEXT NOT NULL,
    graduation_year INTEGER NOT NULL,
    skills TEXT NOT NULL,
    courses TEXT NOT NULL,
    projects TEXT NOT NULL,
    resume_url TEXT,
    bio TEXT
  )`);
  db.run(sql`CREATE TABLE IF NOT EXISTS company_profiles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL UNIQUE,
    company_name TEXT NOT NULL,
    industry TEXT NOT NULL,
    website TEXT,
    description TEXT,
    logo_url TEXT,
    size TEXT
  )`);
  db.run(sql`CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    required_skills TEXT NOT NULL,
    estimated_hours INTEGER NOT NULL,
    bounty INTEGER NOT NULL,
    deliverables TEXT NOT NULL,
    deadline TEXT NOT NULL,
    status TEXT NOT NULL,
    accepted_student_id INTEGER,
    created_at TEXT NOT NULL
  )`);
  db.run(sql`CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    task_id INTEGER NOT NULL,
    student_id INTEGER NOT NULL,
    cover_note TEXT NOT NULL,
    status TEXT NOT NULL,
    match_score INTEGER,
    match_explanation TEXT,
    created_at TEXT NOT NULL
  )`);
  db.run(sql`CREATE TABLE IF NOT EXISTS submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    task_id INTEGER NOT NULL,
    student_id INTEGER NOT NULL,
    submission_url TEXT NOT NULL,
    notes TEXT,
    created_at TEXT NOT NULL
  )`);
  db.run(sql`CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    task_id INTEGER NOT NULL,
    student_id INTEGER NOT NULL,
    company_id INTEGER NOT NULL,
    rating INTEGER NOT NULL,
    feedback TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`);
  db.run(sql`CREATE TABLE IF NOT EXISTS skills_passport_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL,
    task_id INTEGER NOT NULL,
    task_title TEXT NOT NULL,
    company_name TEXT NOT NULL,
    category TEXT NOT NULL,
    verified_skills TEXT NOT NULL,
    rating INTEGER NOT NULL,
    completed_at TEXT NOT NULL
  )`);

  await seedDatabase();

  // ── Auth ──
  app.post("/api/auth/login", async (req, res) => {
    const { username, password } = req.body;
    const user = await storage.getUserByUsername(username);
    if (!user || user.password !== password) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    const { password: _, ...safeUser } = user;
    // Get profile
    let profile = null;
    if (user.role === "student") {
      profile = await storage.getStudentProfile(user.id);
    } else if (user.role === "company") {
      profile = await storage.getCompanyProfile(user.id);
    }
    res.json({ user: safeUser, profile });
  });

  app.post("/api/auth/register", async (req, res) => {
    const { username, password, role, name, email } = req.body;
    const existing = await storage.getUserByUsername(username);
    if (existing) {
      return res.status(409).json({ message: "Username already exists" });
    }
    const user = await storage.createUser({
      username, password, role, name, email,
      avatarUrl: null, createdAt: new Date().toISOString()
    });
    const { password: _, ...safeUser } = user;
    res.json({ user: safeUser });
  });

  // ── Student Profile ──
  app.get("/api/students/:userId/profile", async (req, res) => {
    const profile = await storage.getStudentProfile(Number(req.params.userId));
    if (!profile) return res.status(404).json({ message: "Profile not found" });
    const user = await storage.getUser(profile.userId);
    res.json({ profile, user: user ? { id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl } : null });
  });

  app.post("/api/students/:userId/profile", async (req, res) => {
    const userId = Number(req.params.userId);
    const existing = await storage.getStudentProfile(userId);
    if (existing) {
      const updated = await storage.updateStudentProfile(userId, req.body);
      return res.json(updated);
    }
    const profile = await storage.createStudentProfile({ userId, ...req.body });
    res.json(profile);
  });

  // ── Company Profile ──
  app.get("/api/companies/:userId/profile", async (req, res) => {
    const profile = await storage.getCompanyProfile(Number(req.params.userId));
    if (!profile) return res.status(404).json({ message: "Profile not found" });
    res.json(profile);
  });

  // ── Tasks ──
  app.get("/api/tasks", async (_req, res) => {
    const allTasks = await storage.getAllTasks();
    // enrich with company name
    const enriched = await Promise.all(allTasks.map(async (t) => {
      const cp = db.select().from(companyProfiles).where(sql`${companyProfiles.userId} = ${t.companyId}`).get();
      return { ...t, companyName: cp?.companyName || "Unknown" };
    }));
    res.json(enriched);
  });

  app.get("/api/tasks/:id", async (req, res) => {
    const task = await storage.getTask(Number(req.params.id));
    if (!task) return res.status(404).json({ message: "Task not found" });
    const cp = db.select().from(companyProfiles).where(sql`${companyProfiles.userId} = ${task.companyId}`).get();
    res.json({ ...task, companyName: cp?.companyName || "Unknown", companyDescription: cp?.description || "" });
  });

  app.get("/api/companies/:userId/tasks", async (req, res) => {
    const companyTasks = await storage.getTasksByCompany(Number(req.params.userId));
    res.json(companyTasks);
  });

  app.post("/api/tasks", async (req, res) => {
    const task = await storage.createTask({
      ...req.body,
      status: "open",
      acceptedStudentId: null,
      createdAt: new Date().toISOString()
    });
    res.json(task);
  });

  // ── Recommended tasks for student ──
  app.get("/api/students/:userId/recommended-tasks", async (req, res) => {
    const userId = Number(req.params.userId);
    const profile = await storage.getStudentProfile(userId);
    if (!profile) return res.json([]);

    const allTasks = await storage.getAllTasks();
    const openTasks = allTasks.filter(t => t.status === "open");
    const passportEntries = await storage.getPassportEntries(userId);
    const studentSkills: string[] = JSON.parse(profile.skills);
    const studentCourses: string[] = JSON.parse(profile.courses);

    const ranked = openTasks.map(t => {
      const taskSkills: string[] = JSON.parse(t.requiredSkills);
      const { score, explanation } = computeMatchScore(
        studentSkills, studentCourses, taskSkills, t.category, passportEntries.length
      );
      const cp = db.select().from(companyProfiles).where(sql`${companyProfiles.userId} = ${t.companyId}`).get();
      return { ...t, companyName: cp?.companyName || "Unknown", matchScore: score, matchExplanation: explanation };
    });

    ranked.sort((a, b) => b.matchScore - a.matchScore);
    res.json(ranked);
  });

  // ── Applications ──
  app.get("/api/tasks/:taskId/applications", async (req, res) => {
    const apps = await storage.getApplicationsByTask(Number(req.params.taskId));
    // Enrich with student info
    const enriched = await Promise.all(apps.map(async (a) => {
      const user = await storage.getUser(a.studentId);
      const profile = await storage.getStudentProfile(a.studentId);
      return { ...a, studentName: user?.name || "Unknown", studentProfile: profile };
    }));
    res.json(enriched);
  });

  app.get("/api/students/:userId/applications", async (req, res) => {
    const apps = await storage.getApplicationsByStudent(Number(req.params.userId));
    // Enrich with task info
    const enriched = await Promise.all(apps.map(async (a) => {
      const task = await storage.getTask(a.taskId);
      const cp = task ? db.select().from(companyProfiles).where(sql`${companyProfiles.userId} = ${task.companyId}`).get() : null;
      return { ...a, taskTitle: task?.title || "Unknown", companyName: cp?.companyName || "Unknown", taskStatus: task?.status || "unknown" };
    }));
    res.json(enriched);
  });

  app.post("/api/applications", async (req, res) => {
    const { taskId, studentId, coverNote } = req.body;
    
    // Compute match score
    const profile = await storage.getStudentProfile(studentId);
    const task = await storage.getTask(taskId);
    let matchScore = 50;
    let matchExplanation = "General applicant";
    
    if (profile && task) {
      const studentSkills: string[] = JSON.parse(profile.skills);
      const studentCourses: string[] = JSON.parse(profile.courses);
      const taskSkills: string[] = JSON.parse(task.requiredSkills);
      const passportEntries = await storage.getPassportEntries(studentId);
      const result = computeMatchScore(studentSkills, studentCourses, taskSkills, task.category, passportEntries.length);
      matchScore = result.score;
      matchExplanation = result.explanation;
    }

    const application = await storage.createApplication({
      taskId, studentId, coverNote,
      status: "pending",
      matchScore,
      matchExplanation,
      createdAt: new Date().toISOString()
    });
    res.json(application);
  });

  app.patch("/api/applications/:id", async (req, res) => {
    const app = await storage.updateApplication(Number(req.params.id), req.body);
    if (!app) return res.status(404).json({ message: "Application not found" });
    
    // If accepting, update task and reject others
    if (req.body.status === "accepted") {
      const fullApp = await storage.getApplication(app.id);
      if (fullApp) {
        await storage.updateTask(fullApp.taskId, { status: "in_progress", acceptedStudentId: fullApp.studentId });
        const otherApps = await storage.getApplicationsByTask(fullApp.taskId);
        for (const other of otherApps) {
          if (other.id !== app.id && other.status === "pending") {
            await storage.updateApplication(other.id, { status: "rejected" });
          }
        }
      }
    }
    res.json(app);
  });

  // ── Submissions ──
  app.get("/api/tasks/:taskId/submissions", async (req, res) => {
    const subs = await storage.getSubmissionsByTask(Number(req.params.taskId));
    const enriched = await Promise.all(subs.map(async (s) => {
      const user = await storage.getUser(s.studentId);
      return { ...s, studentName: user?.name || "Unknown" };
    }));
    res.json(enriched);
  });

  app.post("/api/submissions", async (req, res) => {
    const sub = await storage.createSubmission({
      ...req.body,
      createdAt: new Date().toISOString()
    });
    res.json(sub);
  });

  // ── Reviews ──
  app.get("/api/tasks/:taskId/review", async (req, res) => {
    const review = await storage.getReview(Number(req.params.taskId));
    if (!review) return res.status(404).json({ message: "No review yet" });
    res.json(review);
  });

  app.post("/api/reviews", async (req, res) => {
    const review = await storage.createReview({
      ...req.body,
      createdAt: new Date().toISOString()
    });
    // Mark task as completed and create passport entry
    const task = await storage.getTask(review.taskId);
    if (task) {
      await storage.updateTask(task.id, { status: "completed" });
      const cp = db.select().from(companyProfiles).where(sql`${companyProfiles.userId} = ${task.companyId}`).get();
      await storage.createPassportEntry({
        studentId: review.studentId,
        taskId: task.id,
        taskTitle: task.title,
        companyName: cp?.companyName || "Unknown",
        category: task.category,
        verifiedSkills: task.requiredSkills,
        rating: review.rating,
        completedAt: new Date().toISOString()
      });
    }
    res.json(review);
  });

  // ── Skills Passport ──
  app.get("/api/students/:userId/passport", async (req, res) => {
    const entries = await storage.getPassportEntries(Number(req.params.userId));
    const user = await storage.getUser(Number(req.params.userId));
    const profile = await storage.getStudentProfile(Number(req.params.userId));
    res.json({ entries, user: user ? { id: user.id, name: user.name, email: user.email } : null, profile });
  });

  // ── Stats for landing page ──
  app.get("/api/stats", async (_req, res) => {
    const totalStudents = db.select().from(studentProfiles).all().length;
    const totalCompanies = db.select().from(companyProfiles).all().length;
    const totalTasks = db.select().from(tasks).all().length;
    const completedTasks = db.select().from(tasks).where(sql`${tasks.status} = 'completed'`).all().length;
    const totalBounty = db.select().from(tasks).all().reduce((sum, t) => sum + t.bounty, 0);
    res.json({ totalStudents, totalCompanies, totalTasks, completedTasks, totalBounty });
  });

  // ── Admin: all users ──
  app.get("/api/admin/users", async (_req, res) => {
    const allUsers = db.select().from(users).all();
    res.json(allUsers.map(u => ({ ...u, password: undefined })));
  });

  return httpServer;
}
