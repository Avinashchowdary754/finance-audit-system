-- Finance Audit System - Reference SQL Schema
-- Use Prisma migrations in practice: `npx prisma migrate dev`
-- This file is for reference/documentation only

CREATE TYPE "Role" AS ENUM ('ADMIN', 'ANALYST', 'VIEWER');
CREATE TYPE "UserStatus" AS ENUM ('ACTIVE', 'INACTIVE');
CREATE TYPE "RecordType" AS ENUM ('INCOME', 'EXPENSE');
CREATE TYPE "RecordStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

CREATE TABLE "users" (
    "id"        TEXT NOT NULL,
    "name"      TEXT NOT NULL,
    "email"     TEXT NOT NULL,
    "password"  TEXT NOT NULL,
    "role"      "Role" NOT NULL DEFAULT 'VIEWER',
    "status"    "UserStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

CREATE TABLE "financial_records" (
    "id"            TEXT NOT NULL,
    "amount"        DECIMAL(15,2) NOT NULL,
    "type"          "RecordType" NOT NULL,
    "category"      TEXT NOT NULL,
    "notes"         TEXT,
    "date"          TIMESTAMP(3) NOT NULL,
    "status"        "RecordStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt"     TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"     TIMESTAMP(3) NOT NULL,
    "deletedAt"     TIMESTAMP(3),
    "createdById"   TEXT NOT NULL,
    "approvedById"  TEXT,
    "approvedAt"    TIMESTAMP(3),
    "rejectionNote" TEXT,

    CONSTRAINT "financial_records_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "financial_records"
    ADD CONSTRAINT "financial_records_createdById_fkey"
    FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "financial_records"
    ADD CONSTRAINT "financial_records_approvedById_fkey"
    FOREIGN KEY ("approvedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Indexes for performance
CREATE INDEX "financial_records_status_idx" ON "financial_records"("status");
CREATE INDEX "financial_records_type_idx" ON "financial_records"("type");
CREATE INDEX "financial_records_category_idx" ON "financial_records"("category");
CREATE INDEX "financial_records_date_idx" ON "financial_records"("date");
CREATE INDEX "financial_records_createdById_idx" ON "financial_records"("createdById");
CREATE INDEX "financial_records_deletedAt_idx" ON "financial_records"("deletedAt");
