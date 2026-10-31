import { PrismaLibSql } from "@prisma/adapter-libsql";
import { DATABASE_URL } from "./config.ts";
import { PrismaClient } from "./generated/prisma/client.ts";

export const prisma = new PrismaClient({
  adapter: new PrismaLibSql({
    url: DATABASE_URL,
    authToken: process.env.DATABASE_AUTH_TOKEN,
  }),
});
