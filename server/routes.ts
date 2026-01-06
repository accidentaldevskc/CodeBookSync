// Following javascript_log_in_with_replit blueprint
import type { Express, RequestHandler } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertCommandSchema, insertApiTokenSchema } from "@shared/schema";
import { fromZodError } from "zod-validation-error";

// Middleware for API token authentication
const apiTokenAuth: RequestHandler = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized: No token provided" });
  }

  const token = authHeader.substring(7); // Remove "Bearer " prefix
  
  try {
    const apiToken = await storage.getApiTokenByToken(token);
    
    if (!apiToken) {
      return res.status(401).json({ message: "Unauthorized: Invalid token" });
    }

    // Check if token is expired
    if (apiToken.expiresAt && new Date(apiToken.expiresAt) < new Date()) {
      return res.status(401).json({ message: "Unauthorized: Token expired" });
    }

    // Update last used timestamp
    await storage.updateTokenLastUsed(token);
    
    // Attach user ID to request
    (req as any).userId = apiToken.userId;
    next();
  } catch (error) {
    console.error("API token authentication error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// Helper to get user ID from session or API token
function getUserId(req: any): string | null {
  // Check if authenticated via API token
  if (req.userId) {
    return req.userId;
  }
  
  // Check if authenticated via session
  if (req.user?.claims?.sub) {
    return req.user.claims.sub;
  }
  
  return null;
}

// Combined auth middleware (session or token)
const requireAuth: RequestHandler = async (req, res, next) => {
  // Try API token first
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return apiTokenAuth(req, res, next);
  }
  
  // Fall back to session auth
  return isAuthenticated(req, res, next);
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.post('/api/admin/make-me-admin', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.setUserAdmin(userId);
      res.json({ message: "You are now an admin" });
    } catch (error) {
      console.error("Error making admin:", error);
      res.status(500).json({ message: "Failed to set admin role" });
    }
  });

  // Command routes
  app.get("/api/commands", requireAuth, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const commands = await storage.getCommands(userId);
      res.json(commands);
    } catch (error) {
      console.error("Error fetching commands:", error);
      res.status(500).json({ message: "Failed to fetch commands" });
    }
  });

  app.get("/api/commands/stats", requireAuth, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const stats = await storage.getCommandStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  app.get("/api/commands/:id", requireAuth, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const command = await storage.getCommandById(req.params.id, userId);
      if (!command) {
        return res.status(404).json({ message: "Command not found" });
      }
      res.json(command);
    } catch (error) {
      console.error("Error fetching command:", error);
      res.status(500).json({ message: "Failed to fetch command" });
    }
  });

  app.post("/api/commands", requireAuth, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const result = insertCommandSchema.safeParse(req.body);
      if (!result.success) {
        const validationError = fromZodError(result.error);
        return res.status(400).json({ message: validationError.message });
      }

      const command = await storage.createCommand(result.data, userId);
      res.status(201).json(command);
    } catch (error) {
      console.error("Error creating command:", error);
      res.status(500).json({ message: "Failed to create command" });
    }
  });

  app.patch("/api/commands/:id", requireAuth, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      // Validate partial updates
      const result = insertCommandSchema.partial().safeParse(req.body);
      if (!result.success) {
        const validationError = fromZodError(result.error);
        return res.status(400).json({ message: validationError.message });
      }

      const command = await storage.updateCommand(req.params.id, userId, result.data);
      if (!command) {
        return res.status(404).json({ message: "Command not found" });
      }
      res.json(command);
    } catch (error) {
      console.error("Error updating command:", error);
      res.status(500).json({ message: "Failed to update command" });
    }
  });

  app.delete("/api/commands/:id", requireAuth, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const deleted = await storage.deleteCommand(req.params.id, userId);
      if (!deleted) {
        return res.status(404).json({ message: "Command not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting command:", error);
      res.status(500).json({ message: "Failed to delete command" });
    }
  });

  // API Token routes (session auth only - can't manage tokens with token auth)
  app.get("/api/tokens", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const tokens = await storage.getApiTokens(userId);
      
      // Don't send the actual token values back (security)
      const sanitizedTokens = tokens.map((token) => ({
        ...token,
        token: undefined, // Hide the actual token
      }));
      
      res.json(sanitizedTokens);
    } catch (error) {
      console.error("Error fetching tokens:", error);
      res.status(500).json({ message: "Failed to fetch tokens" });
    }
  });

  app.post("/api/tokens", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;

      const result = insertApiTokenSchema.safeParse(req.body);
      if (!result.success) {
        const validationError = fromZodError(result.error);
        return res.status(400).json({ message: validationError.message });
      }

      const { token, rawToken } = await storage.createApiToken(result.data, userId);
      
      // Return the raw token ONLY on creation (user won't see it again)
      res.status(201).json({ 
        id: token.id,
        name: token.name,
        token: rawToken, // Only time we send the actual token
        createdAt: token.createdAt,
      });
    } catch (error) {
      console.error("Error creating token:", error);
      res.status(500).json({ message: "Failed to create token" });
    }
  });

  app.delete("/api/tokens/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;

      const deleted = await storage.deleteApiToken(req.params.id, userId);
      if (!deleted) {
        return res.status(404).json({ message: "Token not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting token:", error);
      res.status(500).json({ message: "Failed to delete token" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
