import {
  type User, type InsertUser, users,
  type StudentProfile, type InsertStudentProfile, studentProfiles,
  type CompanyProfile, type InsertCompanyProfile, companyProfiles,
  type Task, type InsertTask, tasks,
  type Application, type InsertApplication, applications,
  type Submission, type InsertSubmission, submissions,
  type Review, type InsertReview, reviews,
  type SkillsPassportEntry, type InsertSkillsPassportEntry, skillsPassportEntries,
} from "@shared/schema";
import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import { eq, and, desc } from "drizzle-orm";

const sqlite = new Database("data.db");
sqlite.pragma("journal_mode = WAL");

export const db = drizzle(sqlite);

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Student Profiles
  getStudentProfile(userId: number): Promise<StudentProfile | undefined>;
  createStudentProfile(profile: InsertStudentProfile): Promise<StudentProfile>;
  updateStudentProfile(userId: number, data: Partial<InsertStudentProfile>): Promise<StudentProfile | undefined>;
  getAllStudentProfiles(): Promise<StudentProfile[]>;

  // Company Profiles
  getCompanyProfile(userId: number): Promise<CompanyProfile | undefined>;
  createCompanyProfile(profile: InsertCompanyProfile): Promise<CompanyProfile>;
  getAllCompanyProfiles(): Promise<CompanyProfile[]>;

  // Tasks
  getTask(id: number): Promise<Task | undefined>;
  getAllTasks(): Promise<Task[]>;
  getTasksByCompany(companyId: number): Promise<Task[]>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: number, data: Partial<InsertTask>): Promise<Task | undefined>;

  // Applications
  getApplication(id: number): Promise<Application | undefined>;
  getApplicationsByTask(taskId: number): Promise<Application[]>;
  getApplicationsByStudent(studentId: number): Promise<Application[]>;
  createApplication(app: InsertApplication): Promise<Application>;
  updateApplication(id: number, data: Partial<InsertApplication>): Promise<Application | undefined>;

  // Submissions
  getSubmission(taskId: number, studentId: number): Promise<Submission | undefined>;
  getSubmissionsByTask(taskId: number): Promise<Submission[]>;
  createSubmission(sub: InsertSubmission): Promise<Submission>;

  // Reviews
  getReview(taskId: number): Promise<Review | undefined>;
  getReviewsByStudent(studentId: number): Promise<Review[]>;
  createReview(review: InsertReview): Promise<Review>;

  // Skills Passport
  getPassportEntries(studentId: number): Promise<SkillsPassportEntry[]>;
  createPassportEntry(entry: InsertSkillsPassportEntry): Promise<SkillsPassportEntry>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: number): Promise<User | undefined> {
    return db.select().from(users).where(eq(users.id, id)).get();
  }
  async getUserByUsername(username: string): Promise<User | undefined> {
    return db.select().from(users).where(eq(users.username, username)).get();
  }
  async createUser(insertUser: InsertUser): Promise<User> {
    return db.insert(users).values(insertUser).returning().get();
  }

  // Student Profiles
  async getStudentProfile(userId: number): Promise<StudentProfile | undefined> {
    return db.select().from(studentProfiles).where(eq(studentProfiles.userId, userId)).get();
  }
  async createStudentProfile(profile: InsertStudentProfile): Promise<StudentProfile> {
    return db.insert(studentProfiles).values(profile).returning().get();
  }
  async updateStudentProfile(userId: number, data: Partial<InsertStudentProfile>): Promise<StudentProfile | undefined> {
    return db.update(studentProfiles).set(data).where(eq(studentProfiles.userId, userId)).returning().get();
  }
  async getAllStudentProfiles(): Promise<StudentProfile[]> {
    return db.select().from(studentProfiles).all();
  }

  // Company Profiles
  async getCompanyProfile(userId: number): Promise<CompanyProfile | undefined> {
    return db.select().from(companyProfiles).where(eq(companyProfiles.userId, userId)).get();
  }
  async createCompanyProfile(profile: InsertCompanyProfile): Promise<CompanyProfile> {
    return db.insert(companyProfiles).values(profile).returning().get();
  }
  async getAllCompanyProfiles(): Promise<CompanyProfile[]> {
    return db.select().from(companyProfiles).all();
  }

  // Tasks
  async getTask(id: number): Promise<Task | undefined> {
    return db.select().from(tasks).where(eq(tasks.id, id)).get();
  }
  async getAllTasks(): Promise<Task[]> {
    return db.select().from(tasks).orderBy(desc(tasks.createdAt)).all();
  }
  async getTasksByCompany(companyId: number): Promise<Task[]> {
    return db.select().from(tasks).where(eq(tasks.companyId, companyId)).orderBy(desc(tasks.createdAt)).all();
  }
  async createTask(task: InsertTask): Promise<Task> {
    return db.insert(tasks).values(task).returning().get();
  }
  async updateTask(id: number, data: Partial<InsertTask>): Promise<Task | undefined> {
    return db.update(tasks).set(data).where(eq(tasks.id, id)).returning().get();
  }

  // Applications
  async getApplication(id: number): Promise<Application | undefined> {
    return db.select().from(applications).where(eq(applications.id, id)).get();
  }
  async getApplicationsByTask(taskId: number): Promise<Application[]> {
    return db.select().from(applications).where(eq(applications.taskId, taskId)).orderBy(desc(applications.matchScore)).all();
  }
  async getApplicationsByStudent(studentId: number): Promise<Application[]> {
    return db.select().from(applications).where(eq(applications.studentId, studentId)).orderBy(desc(applications.createdAt)).all();
  }
  async createApplication(app: InsertApplication): Promise<Application> {
    return db.insert(applications).values(app).returning().get();
  }
  async updateApplication(id: number, data: Partial<InsertApplication>): Promise<Application | undefined> {
    return db.update(applications).set(data).where(eq(applications.id, id)).returning().get();
  }

  // Submissions
  async getSubmission(taskId: number, studentId: number): Promise<Submission | undefined> {
    return db.select().from(submissions).where(and(eq(submissions.taskId, taskId), eq(submissions.studentId, studentId))).get();
  }
  async getSubmissionsByTask(taskId: number): Promise<Submission[]> {
    return db.select().from(submissions).where(eq(submissions.taskId, taskId)).all();
  }
  async createSubmission(sub: InsertSubmission): Promise<Submission> {
    return db.insert(submissions).values(sub).returning().get();
  }

  // Reviews
  async getReview(taskId: number): Promise<Review | undefined> {
    return db.select().from(reviews).where(eq(reviews.taskId, taskId)).get();
  }
  async getReviewsByStudent(studentId: number): Promise<Review[]> {
    return db.select().from(reviews).where(eq(reviews.studentId, studentId)).orderBy(desc(reviews.createdAt)).all();
  }
  async createReview(review: InsertReview): Promise<Review> {
    return db.insert(reviews).values(review).returning().get();
  }

  // Skills Passport
  async getPassportEntries(studentId: number): Promise<SkillsPassportEntry[]> {
    return db.select().from(skillsPassportEntries).where(eq(skillsPassportEntries.studentId, studentId)).orderBy(desc(skillsPassportEntries.completedAt)).all();
  }
  async createPassportEntry(entry: InsertSkillsPassportEntry): Promise<SkillsPassportEntry> {
    return db.insert(skillsPassportEntries).values(entry).returning().get();
  }
}

export const storage = new DatabaseStorage();
