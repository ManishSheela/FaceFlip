import { PrismaPg } from "@prisma/adapter-pg";
import { DATABASE_URL } from "./config.ts";
import { PrismaClient } from "./generated/prisma/client.ts";

export const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: DATABASE_URL }),
});
