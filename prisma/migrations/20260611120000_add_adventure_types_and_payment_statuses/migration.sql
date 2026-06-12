CREATE TABLE "AdventureType" (
    "id" SERIAL NOT NULL,
    "slug" TEXT NOT NULL,
    "nameCRO" TEXT NOT NULL,
    "nameENG" TEXT NOT NULL,

    CONSTRAINT "AdventureType_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "TourAdventureType" (
    "tourId" INTEGER NOT NULL,
    "adventureTypeId" INTEGER NOT NULL,

    CONSTRAINT "TourAdventureType_pkey" PRIMARY KEY ("tourId","adventureTypeId")
);

CREATE UNIQUE INDEX "AdventureType_slug_key" ON "AdventureType"("slug");
CREATE UNIQUE INDEX "Booking_stripeSessionId_key" ON "Booking"("stripeSessionId");

ALTER TABLE "Booking"
ADD COLUMN "stripePaymentIntentId" TEXT;

CREATE UNIQUE INDEX "Booking_stripePaymentIntentId_key" ON "Booking"("stripePaymentIntentId");

ALTER TYPE "PaymentStatus" RENAME TO "PaymentStatus_old";

CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'DECLINED', 'COMPLETED');

ALTER TABLE "Booking"
ALTER COLUMN "paymentStatus" DROP DEFAULT,
ALTER COLUMN "paymentStatus" TYPE "PaymentStatus"
USING (
    CASE
        WHEN "paymentStatus"::text = 'COMPLETED' THEN 'COMPLETED'::"PaymentStatus"
        WHEN "paymentStatus"::text IN ('FAILED', 'REFUNDED') THEN 'DECLINED'::"PaymentStatus"
        ELSE 'PENDING'::"PaymentStatus"
    END
),
ALTER COLUMN "paymentStatus" SET DEFAULT 'PENDING';

DROP TYPE "PaymentStatus_old";

ALTER TABLE "TourAdventureType"
ADD CONSTRAINT "TourAdventureType_tourId_fkey"
FOREIGN KEY ("tourId") REFERENCES "Tour"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "TourAdventureType"
ADD CONSTRAINT "TourAdventureType_adventureTypeId_fkey"
FOREIGN KEY ("adventureTypeId") REFERENCES "AdventureType"("id") ON DELETE CASCADE ON UPDATE CASCADE;
