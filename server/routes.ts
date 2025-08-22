import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { insertSkillSchema, insertUserSkillSchema, insertReviewSchema, insertMessageSchema, insertSkillMatchSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  setupAuth(app);

  // Skills routes
  app.get("/api/skills", async (req, res) => {
    try {
      const skills = await storage.getSkills();
      res.json(skills);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch skills" });
    }
  });

  app.get("/api/skills/popular", async (req, res) => {
    try {
      const skills = await storage.getPopularSkills();
      res.json(skills);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch popular skills" });
    }
  });

  app.get("/api/skills/category/:category", async (req, res) => {
    try {
      const { category } = req.params;
      const skills = await storage.getSkillsByCategory(category);
      res.json(skills);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch skills by category" });
    }
  });

  app.post("/api/skills", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    try {
      const skill = insertSkillSchema.parse(req.body);
      const newSkill = await storage.createSkill(skill);
      res.status(201).json(newSkill);
    } catch (error) {
      res.status(400).json({ message: "Invalid skill data" });
    }
  });

  // User skills routes
  app.get("/api/users/:userId/skills", async (req, res) => {
    try {
      const { userId } = req.params;
      const userSkills = await storage.getUserSkills(userId);
      res.json(userSkills);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user skills" });
    }
  });

  app.get("/api/users/:userId/teaching", async (req, res) => {
    try {
      const { userId } = req.params;
      const teachingSkills = await storage.getTeachingSkills(userId);
      res.json(teachingSkills);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch teaching skills" });
    }
  });

  app.get("/api/users/:userId/learning", async (req, res) => {
    try {
      const { userId } = req.params;
      const learningSkills = await storage.getLearningSkills(userId);
      res.json(learningSkills);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch learning skills" });
    }
  });

  app.post("/api/user-skills", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    try {
      const userSkill = insertUserSkillSchema.parse(req.body);
      const newUserSkill = await storage.addUserSkill(userSkill);
      res.status(201).json(newUserSkill);
    } catch (error) {
      res.status(400).json({ message: "Invalid user skill data" });
    }
  });

  // Teachers routes
  app.get("/api/skills/:skillId/teachers", async (req, res) => {
    try {
      const { skillId } = req.params;
      const teachers = await storage.getTeachersBySkill(skillId);
      res.json(teachers);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch teachers" });
    }
  });

  // Reviews routes
  app.get("/api/users/:userId/reviews", async (req, res) => {
    try {
      const { userId } = req.params;
      const reviews = await storage.getUserReviews(userId);
      res.json(reviews);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user reviews" });
    }
  });

  app.post("/api/reviews", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    try {
      const review = insertReviewSchema.parse(req.body);
      const newReview = await storage.createReview(review);
      res.status(201).json(newReview);
    } catch (error) {
      res.status(400).json({ message: "Invalid review data" });
    }
  });

  // Messages routes
  app.get("/api/messages", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    try {
      const messages = await storage.getUserMessages(req.user!.id);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.get("/api/messages/conversation/:userId", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    try {
      const { userId } = req.params;
      const conversation = await storage.getConversation(req.user!.id, userId);
      res.json(conversation);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch conversation" });
    }
  });

  app.post("/api/messages", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    try {
      const message = insertMessageSchema.parse({
        ...req.body,
        senderId: req.user!.id
      });
      const newMessage = await storage.createMessage(message);
      res.status(201).json(newMessage);
    } catch (error) {
      res.status(400).json({ message: "Invalid message data" });
    }
  });

  // Skill matches routes
  app.get("/api/matches", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    try {
      const { skillId } = req.query;
      const matches = await storage.findSkillMatches(req.user!.id, skillId as string);
      res.json(matches);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch skill matches" });
    }
  });

  app.post("/api/matches", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    try {
      const match = insertSkillMatchSchema.parse(req.body);
      const newMatch = await storage.createSkillMatch(match);
      res.status(201).json(newMatch);
    } catch (error) {
      res.status(400).json({ message: "Invalid match data" });
    }
  });

  app.patch("/api/matches/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    try {
      const { id } = req.params;
      const { status } = req.body;
      const updatedMatch = await storage.updateSkillMatch(id, status);
      res.json(updatedMatch);
    } catch (error) {
      res.status(400).json({ message: "Failed to update match" });
    }
  });

  // Profile routes
  app.get("/api/users/:id/profile", async (req, res) => {
    try {
      const { id } = req.params;
      const user = await storage.getUser(id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const userSkills = await storage.getUserSkills(id);
      const reviews = await storage.getUserReviews(id);
      
      res.json({
        user,
        skills: userSkills,
        reviews
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user profile" });
    }
  });

  app.patch("/api/profile", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    try {
      const updatedUser = await storage.updateUser(req.user!.id, req.body);
      res.json(updatedUser);
    } catch (error) {
      res.status(400).json({ message: "Failed to update profile" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
