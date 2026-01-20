-- Migration: Add entity_tags and watchlist tables
-- Run this on Supabase to enable watchlist feature
-- Date: 2026-01-13

-- ============================================
-- ENTITY TAGS: User-defined labels
-- ============================================

CREATE TABLE IF NOT EXISTS entity_tags (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    entity_id UUID NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
    tag VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(entity_id, tag)
);

CREATE INDEX IF NOT EXISTS idx_entity_tags_entity ON entity_tags(entity_id);
CREATE INDEX IF NOT EXISTS idx_entity_tags_tag ON entity_tags(tag);

-- ============================================
-- WATCHLIST: Track entities of interest
-- ============================================

CREATE TABLE IF NOT EXISTS watchlist (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    entity_id UUID NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
    notes TEXT,
    priority VARCHAR(20) DEFAULT 'medium',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(entity_id)
);

CREATE INDEX IF NOT EXISTS idx_watchlist_entity ON watchlist(entity_id);
CREATE INDEX IF NOT EXISTS idx_watchlist_priority ON watchlist(priority);

-- Trigger for watchlist updated_at (safe: drops if exists first)
DROP TRIGGER IF EXISTS update_watchlist_timestamp ON watchlist;
CREATE TRIGGER update_watchlist_timestamp
    BEFORE UPDATE ON watchlist
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

-- Verification query
SELECT 'Migration complete. Tables created:' as status;
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public'
AND table_name IN ('entity_tags', 'watchlist');
