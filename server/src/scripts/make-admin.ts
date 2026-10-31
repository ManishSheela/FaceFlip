import { prisma } from "../db.ts";

// Usage: npm run make-admin -- someone@example.com [--remove]
const [email, flag] = process.argv.slice(2);
if (!email) {
  console.error("Usage: npm run make-admin -- <email> [--remove]");
  process.exit(1);
}

const isAdmin = flag !== "--remove";
const { count } = await prisma.user.updateMany({
  where: { email: email.trim().toLowerCase() },
  data: { isAdmin },
});
console.log(
  count
    ? `${email} is ${isAdmin ? "now" : "no longer"} an admin.`
    : `No account with email ${email}. Sign up first, then run this again.`,
);
await prisma.$disconnect();
