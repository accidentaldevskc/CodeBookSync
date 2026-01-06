// Following javascript_database and javascript_log_in_with_replit blueprints
import {
  users,
  commands,
  apiTokens,
  type User,
  type UpsertUser,
  type Command,
  type InsertCommand,
  type ApiToken,
  type InsertApiToken,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql, or, ilike } from "drizzle-orm";
import { randomBytes, createHash } from "crypto";

// Hash token for storage
function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Command operations
  getCommands(userId: string): Promise<Command[]>;
  getCommandById(id: string, userId: string): Promise<Command | undefined>;
  createCommand(command: InsertCommand, userId: string): Promise<Command>;
  updateCommand(id: string, userId: string, updates: Partial<InsertCommand>): Promise<Command | undefined>;
  deleteCommand(id: string, userId: string): Promise<boolean>;
  getCommandStats(userId: string): Promise<{
    total: number;
    languages: { language: string; count: number }[];
    categories: { category: string; count: number }[];
  }>;
  
  // API Token operations
  getApiTokens(userId: string): Promise<ApiToken[]>;
  getApiTokenById(id: string, userId: string): Promise<ApiToken | undefined>;
  getApiTokenByToken(token: string): Promise<ApiToken | undefined>;
  createApiToken(tokenData: InsertApiToken, userId: string): Promise<{ token: ApiToken; rawToken: string }>;
  deleteApiToken(id: string, userId: string): Promise<boolean>;
  updateTokenLastUsed(token: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async setUserAdmin(userId: string): Promise<void> {
    await db.update(users).set({ role: "admin" }).where(eq(users.id, userId));
  }

  // Command operations
  async getCommands(userId: string): Promise<Command[]> {
    return await db
      .select()
      .from(commands)
      .where(eq(commands.userId, userId))
      .orderBy(desc(commands.createdAt));
  }

  async getCommandById(id: string, userId: string): Promise<Command | undefined> {
    const [command] = await db
      .select()
      .from(commands)
      .where(and(eq(commands.id, id), eq(commands.userId, userId)));
    return command;
  }

  async createCommand(command: InsertCommand, userId: string): Promise<Command> {
    const [newCommand] = await db
      .insert(commands)
      .values({ ...command, userId })
      .returning();
    return newCommand;
  }

  async updateCommand(
    id: string,
    userId: string,
    updates: Partial<InsertCommand>
  ): Promise<Command | undefined> {
    const [updated] = await db
      .update(commands)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(eq(commands.id, id), eq(commands.userId, userId)))
      .returning();
    return updated;
  }

  async deleteCommand(id: string, userId: string): Promise<boolean> {
    const result = await db
      .delete(commands)
      .where(and(eq(commands.id, id), eq(commands.userId, userId)))
      .returning();
    return result.length > 0;
  }

  async getCommandStats(userId: string): Promise<{
    total: number;
    languages: { language: string; count: number }[];
    categories: { category: string; count: number }[];
  }> {
    const userCommands = await db
      .select()
      .from(commands)
      .where(eq(commands.userId, userId));

    const total = userCommands.length;

    // Group by language
    const languageMap = new Map<string, number>();
    userCommands.forEach((cmd) => {
      languageMap.set(cmd.language, (languageMap.get(cmd.language) || 0) + 1);
    });
    const languages = Array.from(languageMap.entries())
      .map(([language, count]) => ({ language, count }))
      .sort((a, b) => b.count - a.count);

    // Group by category
    const categoryMap = new Map<string, number>();
    userCommands.forEach((cmd) => {
      categoryMap.set(cmd.category, (categoryMap.get(cmd.category) || 0) + 1);
    });
    const categories = Array.from(categoryMap.entries())
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count);

    return { total, languages, categories };
  }

  // API Token operations
  async getApiTokens(userId: string): Promise<ApiToken[]> {
    return await db
      .select()
      .from(apiTokens)
      .where(eq(apiTokens.userId, userId))
      .orderBy(desc(apiTokens.createdAt));
  }

  async getApiTokenById(id: string, userId: string): Promise<ApiToken | undefined> {
    const [token] = await db
      .select()
      .from(apiTokens)
      .where(and(eq(apiTokens.id, id), eq(apiTokens.userId, userId)));
    return token;
  }

  async getApiTokenByToken(token: string): Promise<ApiToken | undefined> {
    const hashedToken = hashToken(token);
    const [apiToken] = await db
      .select()
      .from(apiTokens)
      .where(eq(apiTokens.token, hashedToken));
    return apiToken;
  }

  async createApiToken(
    tokenData: InsertApiToken,
    userId: string
  ): Promise<{ token: ApiToken; rawToken: string }> {
    // Generate a secure random token
    const rawToken = randomBytes(32).toString("hex");
    const hashedToken = hashToken(rawToken);
    
    const [token] = await db
      .insert(apiTokens)
      .values({
        ...tokenData,
        userId,
        token: hashedToken,
      })
      .returning();
    
    return { token, rawToken };
  }

  async deleteApiToken(id: string, userId: string): Promise<boolean> {
    const result = await db
      .delete(apiTokens)
      .where(and(eq(apiTokens.id, id), eq(apiTokens.userId, userId)))
      .returning();
    return result.length > 0;
  }

  async updateTokenLastUsed(token: string): Promise<void> {
    const hashedToken = hashToken(token);
    await db
      .update(apiTokens)
      .set({ lastUsedAt: new Date() })
      .where(eq(apiTokens.token, hashedToken));
  }
}

export const storage = new DatabaseStorage();
