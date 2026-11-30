-- Білім галактикасы — feedback table (Neon PostgreSQL)
-- Run once in Neon Console → SQL Editor.
-- The schedule, teachers and settings live in the project files (src/data).
-- Later you can add tables: events, photos (gallery), users (admin) — they will reference feedback.event_id.

CREATE TABLE IF NOT EXISTS feedback (
  id                BIGSERIAL PRIMARY KEY,
  event_id          TEXT NULL
                    CHECK (event_id IS NULL OR event_id ~ '^[a-z0-9-]{2,40}$'),       -- NULL = «Жалпы апталық бойынша»
  participant_role  TEXT NOT NULL
                    CHECK (participant_role IN ('student', 'teacher', 'parent', 'guest')),
  participant_name  VARCHAR(80) NULL,                                                  -- optional, never published
  rating            SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  benefits          TEXT[] NOT NULL DEFAULT '{}'
                    CHECK (benefits <@ ARRAY['knowledge','interest','logic','creativity','ai','ideas','teamwork','other']::TEXT[]
                           AND cardinality(benefits) <= 8),
  memorable_moment  VARCHAR(1000) NULL,                                                -- never published
  suggestion        VARCHAR(1000) NULL,                                                -- never published
  client_hash       CHAR(64) NULL,                                                     -- salted hash for anti-spam, not an IP
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS feedback_created_at_idx  ON feedback (created_at);
CREATE INDEX IF NOT EXISTS feedback_event_id_idx    ON feedback (event_id);
CREATE INDEX IF NOT EXISTS feedback_role_idx        ON feedback (participant_role);
CREATE INDEX IF NOT EXISTS feedback_client_time_idx ON feedback (client_hash, created_at);
CREATE INDEX IF NOT EXISTS feedback_benefits_gin    ON feedback USING GIN (benefits);
