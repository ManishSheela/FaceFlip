-- Existing rows each get their own random code because random() is volatile.
ALTER TABLE "User" ADD COLUMN "referralCode" TEXT NOT NULL DEFAULT substr(md5(random()::text), 1, 8),
ADD COLUMN "referredById" TEXT;

CREATE UNIQUE INDEX "User_referralCode_key" ON "User"("referralCode");
CREATE INDEX "User_referredById_idx" ON "User"("referredById");

ALTER TABLE "User" ADD CONSTRAINT "User_referredById_fkey" FOREIGN KEY ("referredById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
