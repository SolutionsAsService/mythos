-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "ReviewStatus" AS ENUM ('unreviewed', 'approved', 'rejected');

-- CreateEnum
CREATE TYPE "Visibility" AS ENUM ('private', 'public');

-- CreateTable
CREATE TABLE "entities" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "subcategory" TEXT,
    "origin_date" INTEGER,
    "end_date" INTEGER,
    "creator_id" TEXT,
    "historical_period" TEXT,
    "geographical_origin" TEXT,
    "cultural_context" TEXT,
    "tags" TEXT[],
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "image_url" TEXT,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "entities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "relationships" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "source_entity_id" TEXT NOT NULL,
    "target_entity_id" TEXT NOT NULL,
    "relationship_type" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "evidence_level" TEXT NOT NULL,
    "confidence_score" DOUBLE PRECISION NOT NULL,
    "historical_period" TEXT,
    "source_reference" TEXT,
    "review_status" "ReviewStatus" NOT NULL DEFAULT 'unreviewed',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "relationships_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "creators" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "birth_date" INTEGER,
    "death_date" INTEGER,
    "biography" TEXT,
    "nationality" TEXT,
    "professions" TEXT[],

    CONSTRAINT "creators_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sources" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "author" TEXT NOT NULL,
    "publication_date" INTEGER,
    "source_type" TEXT NOT NULL,
    "publisher" TEXT,
    "url" TEXT,
    "isbn" TEXT,
    "description" TEXT,
    "reliability_notes" TEXT,

    CONSTRAINT "sources_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "evidence" (
    "id" TEXT NOT NULL,
    "relationship_id" TEXT NOT NULL,
    "source_id" TEXT NOT NULL,
    "evidence_description" TEXT NOT NULL,
    "quotation_reference" TEXT,
    "page_reference" TEXT,
    "evidence_type" TEXT NOT NULL,

    CONSTRAINT "evidence_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "collections" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "visibility" "Visibility" NOT NULL DEFAULT 'private',

    CONSTRAINT "collections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "collection_entities" (
    "collection_id" TEXT NOT NULL,
    "entity_id" TEXT NOT NULL,
    "notes" TEXT NOT NULL DEFAULT '',
    "position" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "collection_entities_pkey" PRIMARY KEY ("collection_id","entity_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "entities_slug_key" ON "entities"("slug");

-- CreateIndex
CREATE INDEX "entities_category_idx" ON "entities"("category");

-- CreateIndex
CREATE INDEX "entities_origin_date_idx" ON "entities"("origin_date");

-- CreateIndex
CREATE INDEX "entities_name_idx" ON "entities"("name");

-- CreateIndex
CREATE UNIQUE INDEX "relationships_key_key" ON "relationships"("key");

-- CreateIndex
CREATE INDEX "relationships_source_entity_id_idx" ON "relationships"("source_entity_id");

-- CreateIndex
CREATE INDEX "relationships_target_entity_id_idx" ON "relationships"("target_entity_id");

-- CreateIndex
CREATE INDEX "relationships_relationship_type_idx" ON "relationships"("relationship_type");

-- CreateIndex
CREATE INDEX "relationships_review_status_idx" ON "relationships"("review_status");

-- CreateIndex
CREATE UNIQUE INDEX "creators_slug_key" ON "creators"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "evidence_relationship_id_source_id_key" ON "evidence"("relationship_id", "source_id");

-- CreateIndex
CREATE INDEX "collections_user_id_idx" ON "collections"("user_id");

-- AddForeignKey
ALTER TABLE "entities" ADD CONSTRAINT "entities_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "creators"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "relationships" ADD CONSTRAINT "relationships_source_entity_id_fkey" FOREIGN KEY ("source_entity_id") REFERENCES "entities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "relationships" ADD CONSTRAINT "relationships_target_entity_id_fkey" FOREIGN KEY ("target_entity_id") REFERENCES "entities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evidence" ADD CONSTRAINT "evidence_relationship_id_fkey" FOREIGN KEY ("relationship_id") REFERENCES "relationships"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evidence" ADD CONSTRAINT "evidence_source_id_fkey" FOREIGN KEY ("source_id") REFERENCES "sources"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collection_entities" ADD CONSTRAINT "collection_entities_collection_id_fkey" FOREIGN KEY ("collection_id") REFERENCES "collections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collection_entities" ADD CONSTRAINT "collection_entities_entity_id_fkey" FOREIGN KEY ("entity_id") REFERENCES "entities"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Full-text search over names and descriptions
CREATE INDEX "entities_search_idx" ON "entities" USING GIN (to_tsvector('english', "name" || ' ' || "description"));
