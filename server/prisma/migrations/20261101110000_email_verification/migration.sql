-- CreateEnum
CREATE TYPE "EmailTokenKind" AS ENUM ('RESET', 'VERIFY');

-- AlterTable
ALTER TABLE "User" ADD COLUMN "emailVerifiedAt" TIMESTAMP(3),
ADD COLUMN "referralRewardedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "PasswordResetToken" ADD COLUMN "kind" "EmailTokenKind" NOT NULL DEFAULT 'RESET';

-- DropIndex
DROP INDEX "PasswordResetToken_userId_idx";

-- CreateIndex
CREATE INDEX "PasswordResetToken_userId_kind_idx" ON "PasswordResetToken"("userId", "kind");

-- Google already verified these emails; earlier referral rewards were paid at signup.
UPDATE "User" SET "emailVerifiedAt" = "createdAt" WHERE "googleId" IS NOT NULL;
UPDATE "User" SET "referralRewardedAt" = "createdAt" WHERE "referredById" IS NOT NULL;
