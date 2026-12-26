import dns from "node:dns";
import { getMongoDb } from "../db";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

try {
  const db = await getMongoDb();
  await db.command({ ping: 1 });

  console.log(`MongoDB connected: ${db.databaseName}`);
  process.exit(0);
} catch (error: unknown) {
  const details = error instanceof Error ? error : new Error(String(error));
  const errorWithCode = error as { code?: string | number };
  console.error("MongoDB connection failed");
  console.error("Name:", details.name);
  console.error("Message:", details.message);
  console.error("Code:", errorWithCode.code);
  console.error(error);
  process.exit(1);
}