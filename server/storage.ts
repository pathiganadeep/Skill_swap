import { users, skills, userSkills, reviews, messages, skillMatches, type User, type InsertUser, type Skill, type InsertSkill, type UserSkill, type InsertUserSkill, type Review, type InsertReview, type Message, type InsertMessage, type SkillMatch, type InsertSkillMatch } from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or, like, sql } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<User | undefined>;
  
  // Skills
  getSkills(): Promise<Skill[]>;
  getPopularSkills(): Promise<Skill[]>;
  getSkillsByCategory(category: string): Promise<Skill[]>;
  createSkill(skill: InsertSkill): Promise<Skill>;
  
  // User Skills
  getUserSkills(userId: string): Promise<(UserSkill & { skill: Skill })[]>;
  getTeachingSkills(userId: string): Promise<(UserSkill & { skill: Skill })[]>;
  getLearningSkills(userId: string): Promise<(UserSkill & { skill: Skill })[]>;
  addUserSkill(userSkill: InsertUserSkill): Promise<UserSkill>;
  
  // Reviews
  getUserReviews(userId: string): Promise<(Review & { reviewer: User; skill: Skill })[]>;
  getSkillReviews(skillId: string): Promise<(Review & { reviewer: User; reviewee: User })[]>;
  createReview(review: InsertReview): Promise<Review>;
  
  // Messages
  getUserMessages(userId: string): Promise<(Message & { sender: User; receiver: User })[]>;
  getConversation(userId1: string, userId2: string): Promise<(Message & { sender: User; receiver: User })[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  markMessageAsRead(messageId: string): Promise<void>;
  
  // Skill Matches
  findSkillMatches(userId: string, skillId: string): Promise<(SkillMatch & { teacher: User; learner: User; skill: Skill })[]>;
  createSkillMatch(match: InsertSkillMatch): Promise<SkillMatch>;
  updateSkillMatch(id: string, status: string): Promise<SkillMatch | undefined>;
  
  // Teachers
  getTeachersBySkill(skillId: string): Promise<(User & { averageRating: number; reviewCount: number })[]>;
  
  sessionStore: session.SessionStore;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.SessionStore;

  constructor() {
    this.sessionStore = new PostgresSessionStore({ 
      pool, 
      createTableIfMissing: true 
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: string, user: Partial<InsertUser>): Promise<User | undefined> {
    const [updatedUser] = await db.update(users).set(user).where(eq(users.id, id)).returning();
    return updatedUser || undefined;
  }

  async getSkills(): Promise<Skill[]> {
    return await db.select().from(skills).orderBy(skills.name);
  }

  async getPopularSkills(): Promise<Skill[]> {
    return await db.select().from(skills).where(eq(skills.isPopular, true)).orderBy(skills.name);
  }

  async getSkillsByCategory(category: string): Promise<Skill[]> {
    return await db.select().from(skills).where(eq(skills.category, category)).orderBy(skills.name);
  }

  async createSkill(skill: InsertSkill): Promise<Skill> {
    const [newSkill] = await db.insert(skills).values(skill).returning();
    return newSkill;
  }

  async getUserSkills(userId: string): Promise<(UserSkill & { skill: Skill })[]> {
    return await db
      .select()
      .from(userSkills)
      .leftJoin(skills, eq(userSkills.skillId, skills.id))
      .where(eq(userSkills.userId, userId))
      .then(rows => rows.map(row => ({ ...row.user_skills, skill: row.skills! })));
  }

  async getTeachingSkills(userId: string): Promise<(UserSkill & { skill: Skill })[]> {
    return await db
      .select()
      .from(userSkills)
      .leftJoin(skills, eq(userSkills.skillId, skills.id))
      .where(and(eq(userSkills.userId, userId), eq(userSkills.isTeaching, true)))
      .then(rows => rows.map(row => ({ ...row.user_skills, skill: row.skills! })));
  }

  async getLearningSkills(userId: string): Promise<(UserSkill & { skill: Skill })[]> {
    return await db
      .select()
      .from(userSkills)
      .leftJoin(skills, eq(userSkills.skillId, skills.id))
      .where(and(eq(userSkills.userId, userId), eq(userSkills.isLearning, true)))
      .then(rows => rows.map(row => ({ ...row.user_skills, skill: row.skills! })));
  }

  async addUserSkill(userSkill: InsertUserSkill): Promise<UserSkill> {
    const [newUserSkill] = await db.insert(userSkills).values(userSkill).returning();
    return newUserSkill;
  }

  async getUserReviews(userId: string): Promise<(Review & { reviewer: User; skill: Skill })[]> {
    return await db
      .select()
      .from(reviews)
      .leftJoin(users, eq(reviews.reviewerId, users.id))
      .leftJoin(skills, eq(reviews.skillId, skills.id))
      .where(eq(reviews.revieweeId, userId))
      .orderBy(desc(reviews.createdAt))
      .then(rows => rows.map(row => ({ ...row.reviews, reviewer: row.users!, skill: row.skills! })));
  }

  async getSkillReviews(skillId: string): Promise<(Review & { reviewer: User; reviewee: User })[]> {
    return await db
      .select()
      .from(reviews)
      .leftJoin(users, eq(reviews.reviewerId, users.id))
      .where(eq(reviews.skillId, skillId))
      .orderBy(desc(reviews.createdAt))
      .then(rows => rows.map(row => ({ ...row.reviews, reviewer: row.users!, reviewee: row.users! })));
  }

  async createReview(review: InsertReview): Promise<Review> {
    const [newReview] = await db.insert(reviews).values(review).returning();
    return newReview;
  }

  async getUserMessages(userId: string): Promise<(Message & { sender: User; receiver: User })[]> {
    return await db
      .select()
      .from(messages)
      .leftJoin(users, eq(messages.senderId, users.id))
      .where(or(eq(messages.senderId, userId), eq(messages.receiverId, userId)))
      .orderBy(desc(messages.createdAt))
      .then(rows => rows.map(row => ({ ...row.messages, sender: row.users!, receiver: row.users! })));
  }

  async getConversation(userId1: string, userId2: string): Promise<(Message & { sender: User; receiver: User })[]> {
    return await db
      .select()
      .from(messages)
      .leftJoin(users, eq(messages.senderId, users.id))
      .where(
        or(
          and(eq(messages.senderId, userId1), eq(messages.receiverId, userId2)),
          and(eq(messages.senderId, userId2), eq(messages.receiverId, userId1))
        )
      )
      .orderBy(messages.createdAt)
      .then(rows => rows.map(row => ({ ...row.messages, sender: row.users!, receiver: row.users! })));
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const [newMessage] = await db.insert(messages).values(message).returning();
    return newMessage;
  }

  async markMessageAsRead(messageId: string): Promise<void> {
    await db.update(messages).set({ isRead: true }).where(eq(messages.id, messageId));
  }

  async findSkillMatches(userId: string, skillId: string): Promise<(SkillMatch & { teacher: User; learner: User; skill: Skill })[]> {
    return await db
      .select()
      .from(skillMatches)
      .leftJoin(users, eq(skillMatches.teacherId, users.id))
      .leftJoin(skills, eq(skillMatches.skillId, skills.id))
      .where(or(eq(skillMatches.teacherId, userId), eq(skillMatches.learnerId, userId)))
      .orderBy(desc(skillMatches.createdAt))
      .then(rows => rows.map(row => ({ ...row.skill_matches, teacher: row.users!, learner: row.users!, skill: row.skills! })));
  }

  async createSkillMatch(match: InsertSkillMatch): Promise<SkillMatch> {
    const [newMatch] = await db.insert(skillMatches).values(match).returning();
    return newMatch;
  }

  async updateSkillMatch(id: string, status: string): Promise<SkillMatch | undefined> {
    const [updatedMatch] = await db.update(skillMatches).set({ status }).where(eq(skillMatches.id, id)).returning();
    return updatedMatch || undefined;
  }

  async getTeachersBySkill(skillId: string): Promise<(User & { averageRating: number; reviewCount: number })[]> {
    const teachersWithStats = await db
      .select({
        id: users.id,
        username: users.username,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        bio: users.bio,
        location: users.location,
        profileImage: users.profileImage,
        isTeacher: users.isTeacher,
        isLearner: users.isLearner,
        createdAt: users.createdAt,
        password: users.password,
        averageRating: sql<number>`COALESCE(AVG(${reviews.rating}), 0)`,
        reviewCount: sql<number>`COUNT(${reviews.id})`
      })
      .from(users)
      .leftJoin(userSkills, and(eq(userSkills.userId, users.id), eq(userSkills.isTeaching, true)))
      .leftJoin(reviews, eq(reviews.revieweeId, users.id))
      .where(and(eq(userSkills.skillId, skillId), eq(users.isTeacher, true)))
      .groupBy(users.id);

    return teachersWithStats;
  }
}

export const storage = new DatabaseStorage();
