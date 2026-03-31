import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// ── Users ──
export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull(), // "student" | "company" | "admin"
  name: text("name").notNull(),
  email: text("email").notNull(),
  avatarUrl: text("avatar_url"),
  createdAt: text("created_at").notNull(),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// ── Student Profiles ──
export const studentProfiles = sqliteTable("student_profiles", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull().unique(),
  school: text("school").notNull(),
  major: text("major").notNull(),
  graduationYear: integer("graduation_year").notNull(),
  skills: text("skills").notNull(),       // JSON array of strings
  courses: text("courses").notNull(),      // JSON array of strings
  projects: text("projects").notNull(),    // JSON array of strings
  resumeUrl: text("resume_url"),
  bio: text("bio"),
});

export const insertStudentProfileSchema = createInsertSchema(studentProfiles).omit({ id: true });
export type InsertStudentProfile = z.infer<typeof insertStudentProfileSchema>;
export type StudentProfile = typeof studentProfiles.$inferSelect;

// ── Company Profiles ──
export const companyProfiles = sqliteTable("company_profiles", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull().unique(),
  companyName: text("company_name").notNull(),
  industry: text("industry").notNull(),
  website: text("website"),
  description: text("description"),
  logoUrl: text("logo_url"),
  size: text("size"),
});

export const insertCompanyProfileSchema = createInsertSchema(companyProfiles).omit({ id: true });
export type InsertCompanyProfile = z.infer<typeof insertCompanyProfileSchema>;
export type CompanyProfile = typeof companyProfiles.$inferSelect;

// ── Tasks (micro-internships) ──
export const tasks = sqliteTable("tasks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  companyId: integer("company_id").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  requiredSkills: text("required_skills").notNull(), // JSON array
  estimatedHours: integer("estimated_hours").notNull(),
  bounty: integer("bounty").notNull(), // in cents
  deliverables: text("deliverables").notNull(),
  deadline: text("deadline").notNull(),
  status: text("status").notNull(), // "open" | "in_progress" | "completed" | "closed"
  acceptedStudentId: integer("accepted_student_id"),
  createdAt: text("created_at").notNull(),
});

export const insertTaskSchema = createInsertSchema(tasks).omit({ id: true });
export type InsertTask = z.infer<typeof insertTaskSchema>;
export type Task = typeof tasks.$inferSelect;

// ── Applications ──
export const applications = sqliteTable("applications", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  taskId: integer("task_id").notNull(),
  studentId: integer("student_id").notNull(),
  coverNote: text("cover_note").notNull(),
  status: text("status").notNull(), // "pending" | "accepted" | "rejected"
  matchScore: integer("match_score"), // 0-100
  matchExplanation: text("match_explanation"),
  createdAt: text("created_at").notNull(),
});

export const insertApplicationSchema = createInsertSchema(applications).omit({ id: true });
export type InsertApplication = z.infer<typeof insertApplicationSchema>;
export type Application = typeof applications.$inferSelect;

// ── Submissions ──
export const submissions = sqliteTable("submissions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  taskId: integer("task_id").notNull(),
  studentId: integer("student_id").notNull(),
  submissionUrl: text("submission_url").notNull(),
  notes: text("notes"),
  createdAt: text("created_at").notNull(),
});

export const insertSubmissionSchema = createInsertSchema(submissions).omit({ id: true });
export type InsertSubmission = z.infer<typeof insertSubmissionSchema>;
export type Submission = typeof submissions.$inferSelect;

// ── Reviews ──
export const reviews = sqliteTable("reviews", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  taskId: integer("task_id").notNull(),
  studentId: integer("student_id").notNull(),
  companyId: integer("company_id").notNull(),
  rating: integer("rating").notNull(), // 1-5
  feedback: text("feedback").notNull(),
  createdAt: text("created_at").notNull(),
});

export const insertReviewSchema = createInsertSchema(reviews).omit({ id: true });
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type Review = typeof reviews.$inferSelect;

// ── Skills Passport ──
export const skillsPassportEntries = sqliteTable("skills_passport_entries", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  studentId: integer("student_id").notNull(),
  taskId: integer("task_id").notNull(),
  taskTitle: text("task_title").notNull(),
  companyName: text("company_name").notNull(),
  category: text("category").notNull(),
  verifiedSkills: text("verified_skills").notNull(), // JSON array
  rating: integer("rating").notNull(),
  completedAt: text("completed_at").notNull(),
});

export const insertSkillsPassportEntrySchema = createInsertSchema(skillsPassportEntries).omit({ id: true });
export type InsertSkillsPassportEntry = z.infer<typeof insertSkillsPassportEntrySchema>;
export type SkillsPassportEntry = typeof skillsPassportEntries.$inferSelect;
