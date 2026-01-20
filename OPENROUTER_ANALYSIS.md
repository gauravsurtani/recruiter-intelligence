# Recruiter Intelligence: Infrastructure & Cost Analysis

---

# Part 1: Cloud Cron Job (Already Configured!)

## Current Setup

**You already have a cloud cron job running via GitHub Actions.**

### Schedule
```yaml
cron: '0 0,6,12,18 * * *'
```

| Time (UTC) | Time (PST) | Time (EST) |
|------------|------------|------------|
| 00:00 | 4:00 PM | 7:00 PM |
| 06:00 | 10:00 PM | 1:00 AM |
| 12:00 | 4:00 AM | 7:00 AM |
| 18:00 | 10:00 AM | 1:00 PM |

**Runs every 6 hours = 4 times/day = FREE (GitHub Actions)**

### What It Does

1. **Fetches** new articles from RSS feeds (last 24 hours)
2. **Classifies** articles using keyword/regex (FREE)
3. **Extracts** entities using Gemini LLM (PAID - $0.12/month)
4. **Saves** to cloud database (Supabase PostgreSQL)

### Key Configuration

| Secret | Purpose |
|--------|---------|
| `DATABASE_URL` | Supabase PostgreSQL connection |
| `GEMINI_API_KEY` | LLM for entity extraction |

### File Location
`.github/workflows/pipeline.yml`

---

## The Local vs Cloud Issue

### Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    PRODUCTION (Cloud)                        │
│                                                              │
│  GitHub Actions (Cron)  ──────▶  Supabase PostgreSQL        │
│  - Runs every 6 hours            - kg_entities              │
│  - Uses DATABASE_URL             - kg_relationships         │
│                                  - raw_articles             │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                    DEVELOPMENT (Local)                       │
│                                                              │
│  python scripts/run_daily.py ──▶  SQLite (data/*.db)        │
│  - Manual execution              - knowledge_graph.db       │
│  - Uses local files              - recruiter_intel.db       │
│                                                              │
│  python scripts/kg_viewer.py ──▶  Reads from SQLite         │
│  - localhost:8000                                            │
└─────────────────────────────────────────────────────────────┘
```

### Why Your Local Data Was Stale (Jan 7-12)

**The cron job WAS running** but updating the CLOUD database.
Your local dashboard reads from LOCAL SQLite files.
**These are two different databases.**

### Solutions

#### Option 1: Connect Local Dashboard to Cloud DB (Recommended for Production)

```bash
# Set environment variable to use cloud DB
export DATABASE_URL="postgresql://user:pass@host/db"
python scripts/kg_viewer.py
```

Dashboard now shows live cloud data.

#### Option 2: Run Pipeline Locally for Development

```bash
# Uses local SQLite
python scripts/run_daily.py
```

Good for testing, but won't have latest production data.

#### Option 3: Sync Cloud to Local (Advanced)

Could create a script to dump cloud data to local SQLite.
Not recommended - adds complexity.

---

## Cron Schedule Options

### Current: Every 6 hours
```yaml
cron: '0 0,6,12,18 * * *'
```
- **Pros**: Good coverage, won't miss breaking news for long
- **Cons**: May use more Gemini quota

### Alternative: Every 12 hours
```yaml
cron: '0 6,18 * * *'
```
- **Pros**: Lower LLM costs
- **Cons**: Staler data

### Alternative: Every 4 hours
```yaml
cron: '0 0,4,8,12,16,20 * * *'
```
- **Pros**: Fresher data
- **Cons**: More LLM calls (but still cheap at $0.12/month)

### My Recommendation

**Keep current (every 6 hours)**. At $0.12/month, running more frequently won't significantly increase costs.

---

# Part 2: OpenRouter Integration Analysis

## OpenRouter Integration: Deep Analysis & Decision Framework

## Executive Summary

**Question**: Should we replace Gemini ($0.12/month) with OpenRouter free tier for LLM extraction?

**Short Answer**: Probably not worth it purely for cost savings, BUT there are other reasons to consider it.

---

## Current State Analysis

### Usage Metrics (Last 14 Days)

| Date | Total Articles | High-Signal | LLM Calls Needed |
|------|----------------|-------------|------------------|
| Jan 12 | 317 | 63 | ~63 |
| Jan 11 | 12 | 2 | ~2 |
| Jan 9 | 53 | 8 | ~8 |
| Jan 8 | 495 | **104** | ~104 (PEAK) |
| Jan 7 | 546 | 86 | ~86 |
| Jan 6 | 564 | 94 | ~94 |
| Jan 5 | 128 | 28 | ~28 |
| Average | ~200 | ~50 | ~50 |

**Peak day**: 104 high-signal articles needing LLM extraction
**Typical day**: 30-50 high-signal articles

### Current Costs

| Provider | Model | Cost |
|----------|-------|------|
| Gemini | gemini-2.0-flash | **$0.12/month** |
| OpenRouter | gemma-2-9b-it:free | $0/month |

**Annual savings if switched**: $1.44

### Current Implementation Status

| Component | Status |
|-----------|--------|
| `llm_client.py` - OpenRouter provider | ✅ DONE |
| `llm_client.py` - `_complete_openrouter()` | ✅ DONE |
| `settings.py` - openrouter_api_key | ❌ TODO |
| `settings.py` - openrouter_model | ❌ TODO |
| GitHub Actions - env vars | ❌ TODO |
| GitHub Secrets - API key | ❌ TODO |
| Testing | ❌ TODO |

---

## OpenRouter Free Tier Constraints

### Rate Limits
- **Requests/minute**: ~20-50 (varies by model)
- **Requests/day**: ~1000
- **Context window**: 8K tokens

### Time Analysis for Peak Day (104 articles)

| Rate | Time Required | Feasibility |
|------|---------------|-------------|
| 20 req/min | 5.2 minutes | ✅ Acceptable |
| 50 req/min | 2.1 minutes | ✅ Good |
| Current (unlimited) | ~30 seconds | ✅ Best |

### Daily Limit Check
- Peak day: 104 requests
- Daily limit: ~1000 requests
- **Verdict**: ✅ Well within limits (pipeline runs 4x/day = 400 max)

---

## Risk Analysis

### OpenRouter Risks

| Risk | Severity | Mitigation |
|------|----------|------------|
| Rate limiting causes delays | LOW | 5 min delay acceptable |
| Free model has worse JSON parsing | MEDIUM | Add better error handling |
| Model goes offline | MEDIUM | Fallback to Gemini |
| Quality degradation | MEDIUM | Test extensively first |
| API changes | LOW | OpenAI-compatible, stable |

### Gemini Risks (Current)

| Risk | Severity | Mitigation |
|------|----------|------------|
| Cost increases | LOW | Currently $0.12/month |
| Rate limits hit | LOW | Not seen yet |
| API changes | LOW | Google is stable |

---

## Decision Framework

### Option A: Keep Gemini (RECOMMENDED for cost-only decision)

**Pros:**
- Working perfectly now
- $0.12/month is negligible
- Better JSON output quality
- No rate limiting concerns

**Cons:**
- Costs money (minimal)
- Single provider dependency

**When to choose**: If your only concern is cost

### Option B: Switch to OpenRouter Free

**Pros:**
- $0 cost
- Multiple model fallback options
- Learning experience
- Provider redundancy

**Cons:**
- Implementation time (~1 hour)
- Potential quality degradation
- Rate limiting adds latency
- More failure modes

**When to choose**: If you want redundancy or principle of using free options

### Option C: Hybrid (OpenRouter primary, Gemini fallback)

**Pros:**
- Best of both worlds
- Zero cost normally
- Gemini backup for failures

**Cons:**
- Most complex implementation
- Two providers to maintain
- ~2 hours implementation

**When to choose**: If reliability is critical AND you want cost optimization

---

## Implementation Plan (If Proceeding)

### Phase 1: Settings Update (15 minutes)

Update `src/config/settings.py`:

```python
# Add after line 35 (openai_api_key)
openrouter_api_key: Optional[str] = None
openrouter_model: str = "google/gemma-2-9b-it:free"
```

### Phase 2: Rate Limit Handler (30 minutes)

Add to `llm_client.py`:

```python
import time

class RateLimiter:
    def __init__(self, requests_per_minute: int = 20):
        self.rpm = requests_per_minute
        self.interval = 60.0 / requests_per_minute
        self.last_request = 0

    async def wait(self):
        now = time.time()
        elapsed = now - self.last_request
        if elapsed < self.interval:
            await asyncio.sleep(self.interval - elapsed)
        self.last_request = time.time()
```

### Phase 3: Local Testing (30 minutes)

```bash
# 1. Get API key from https://openrouter.ai/keys
export RI_OPENROUTER_API_KEY="sk-or-..."
export RI_LLM_PROVIDER="openrouter"

# 2. Test single extraction
python -c "
import asyncio
from src.extraction.llm_client import LLMClient
from src.extraction.llm_extractor import LLMExtractor

async def test():
    client = LLMClient(provider='openrouter')
    extractor = LLMExtractor(llm_client=client)
    result = await extractor.extract(
        'OpenAI acquires startup',
        'OpenAI announced the acquisition of Convogo today.'
    )
    print(f'Entities: {[e.name for e in result.entities]}')
    print(f'Relationships: {len(result.relationships)}')

asyncio.run(test())
"

# 3. Compare quality with Gemini
export RI_LLM_PROVIDER="gemini"
# Run same test, compare results
```

### Phase 4: GitHub Actions Update (10 minutes)

Update `.github/workflows/pipeline.yml`:

```yaml
env:
  RI_LLM_PROVIDER: openrouter  # or keep gemini
  RI_OPENROUTER_API_KEY: ${{ secrets.OPENROUTER_API_KEY }}
```

### Phase 5: Add GitHub Secret (5 minutes)

1. Go to repo Settings → Secrets
2. Add `OPENROUTER_API_KEY`
3. Value: Get from https://openrouter.ai/keys

---

## Quality Comparison Test Plan

Before switching, test both on same 10 articles:

| Article | Gemini Entities | OpenRouter Entities | Match? |
|---------|-----------------|---------------------|--------|
| 1 | | | |
| 2 | | | |
| ... | | | |

Acceptance criteria:
- ≥90% entity name match
- ≥85% relationship match
- No JSON parse failures

---

## Recommendation

### For Your Situation ($0.12/month)

**Do NOT switch** unless:
1. You want the learning experience
2. You want provider redundancy
3. You expect 10x growth in usage

The ROI math:
- Implementation time: 1-2 hours
- Your hourly value: $X
- Annual savings: $1.44
- Break-even: Never (if your time is worth anything)

### When OpenRouter WOULD Make Sense

- Gemini bill exceeds $5-10/month
- Processing 1000+ articles/day
- Need to reduce vendor dependency
- Want to experiment with different models

---

## Quick Decision Checklist

- [ ] Is Gemini cost a problem? ($0.12 = NO)
- [ ] Do you need provider redundancy? (Probably NO)
- [ ] Do you want to learn OpenRouter? (Personal choice)
- [ ] Is 5-minute extraction delay acceptable? (YES)
- [ ] Do you have time to debug potential issues? (?)

If you checked 0-1 boxes: **Keep Gemini**
If you checked 2+ boxes: **Consider OpenRouter**

---

## Files to Modify (If Proceeding)

| File | Change |
|------|--------|
| `src/config/settings.py` | Add openrouter_api_key, openrouter_model |
| `src/extraction/llm_client.py` | Add rate limiter (optional) |
| `.github/workflows/pipeline.yml` | Add env vars |
| GitHub Secrets | Add OPENROUTER_API_KEY |

---

## Rollback Plan

If OpenRouter doesn't work well:
```bash
# Just change one env var
export RI_LLM_PROVIDER=gemini
```

No code changes needed - instant rollback.

---

# Part 3: Summary & Action Items

## Current System Status

| Component | Status | Notes |
|-----------|--------|-------|
| Cloud Cron Job | ✅ RUNNING | Every 6 hours via GitHub Actions |
| Cloud Database | ✅ WORKING | Supabase PostgreSQL |
| Local Development | ✅ WORKING | SQLite, needs manual pipeline runs |
| LLM Extraction | ✅ WORKING | Gemini 2.0 Flash, $0.12/month |
| Frontend Dashboard | ✅ WORKING | React + FastAPI |

## Recommendations Summary

### 1. Cron Job: NO CHANGES NEEDED
- Already running every 6 hours
- FREE via GitHub Actions
- Working correctly

### 2. OpenRouter: NOT RECOMMENDED (for now)
- Current cost: $0.12/month
- Savings don't justify complexity
- Keep the plan for future if costs grow

### 3. Local vs Cloud: UNDERSTAND THE ARCHITECTURE
- Cloud DB updated by cron job
- Local DB updated by manual runs
- For production viewing, consider connecting to cloud DB

---

## Action Items for Next Session

### If you want FRESH LOCAL DATA:
```bash
# Run pipeline locally
python scripts/run_daily.py

# Start dashboard
python scripts/kg_viewer.py
# Open http://localhost:8000
```

### If you want to VIEW PRODUCTION DATA:
```bash
# Set cloud database URL
export DATABASE_URL="your-supabase-connection-string"

# Start dashboard (will read from cloud)
python scripts/kg_viewer.py
```

### If you decide to TRY OpenRouter later:
1. Get API key from https://openrouter.ai/keys
2. Update `src/config/settings.py` (add openrouter settings)
3. Test locally first
4. If good, update GitHub workflow

---

## Quick Reference Commands

```bash
# Check cron job status
gh workflow view pipeline

# Check recent workflow runs
gh run list --workflow=pipeline.yml --limit=5

# Trigger manual pipeline run
gh workflow run pipeline

# Check local database stats
sqlite3 data/knowledge_graph.db "SELECT COUNT(*) FROM kg_entities"
sqlite3 data/knowledge_graph.db "SELECT COUNT(*) FROM kg_relationships"

# Run local pipeline
python scripts/run_daily.py

# Start local dashboard
python scripts/kg_viewer.py
```

---

## Document History

- **Created**: January 12, 2026
- **Purpose**: Document infrastructure and cost analysis for Recruiter Intelligence
- **Key Decisions**:
  - Keep Gemini ($0.12/month is acceptable)
  - Keep 6-hour cron schedule
  - Understand local vs cloud architecture
