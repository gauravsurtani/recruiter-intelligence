# OpenRouter Integration Plan

## Goal
Replace paid Gemini API calls with FREE OpenRouter models for entity extraction to reduce costs to $0.

## Current State

### LLM Usage Analysis
| Task | Current | LLM Cost | Can Use Free? |
|------|---------|----------|---------------|
| Classification | Keyword/regex | FREE | N/A (already free) |
| Entity Extraction | Gemini 2.0 Flash | PAID | YES |
| Enrichment (optional) | Gemini | PAID | YES |

### Files That Use LLM
1. `src/extraction/llm_client.py` - LLM API wrapper (PARTIALLY UPDATED)
2. `src/extraction/llm_extractor.py` - Entity extraction prompts
3. `src/config/settings.py` - Configuration
4. `src/enrichment/enrichment_service.py` - Web search enrichment

## OpenRouter Free Models (Best Options)

| Model | Context | Speed | Quality |
|-------|---------|-------|---------|
| `google/gemma-2-9b-it:free` | 8K | Fast | Good for JSON |
| `meta-llama/llama-3.1-8b-instruct:free` | 8K | Fast | Good |
| `mistralai/mistral-7b-instruct:free` | 8K | Fast | Good |
| `qwen/qwen-2-7b-instruct:free` | 8K | Fast | Good for structured |

**Recommended**: `google/gemma-2-9b-it:free` - best for structured JSON output

## Implementation Steps

### Step 1: Update Settings (src/config/settings.py)

Add these new settings:

```python
# OpenRouter settings
openrouter_api_key: Optional[str] = None
openrouter_model: str = "google/gemma-2-9b-it:free"

# In the __init__ or post_init:
# Load from environment
self.openrouter_api_key = os.getenv("RI_OPENROUTER_API_KEY")
```

### Step 2: Complete LLM Client Update (src/extraction/llm_client.py)

The file was PARTIALLY updated. Current state:
- ✅ Added OpenRouter to `_get_client()`
- ✅ Added `_complete_openrouter()` method
- ✅ Added routing in `complete()` method

Need to verify the implementation works.

### Step 3: Update GitHub Actions Workflow (.github/workflows/pipeline.yml)

Add OpenRouter API key to env vars:

```yaml
env:
  DATABASE_URL: ${{ secrets.DATABASE_URL }}
  RI_GEMINI_API_KEY: ${{ secrets.GEMINI_API_KEY }}
  RI_OPENROUTER_API_KEY: ${{ secrets.OPENROUTER_API_KEY }}  # NEW
  RI_LLM_PROVIDER: openrouter  # NEW - switch to OpenRouter
```

### Step 4: Add GitHub Secret

In GitHub repo settings, add:
- Name: `OPENROUTER_API_KEY`
- Value: Get from https://openrouter.ai/keys

### Step 5: Test Locally

```bash
# Set environment variables
export RI_OPENROUTER_API_KEY="your-key-here"
export RI_LLM_PROVIDER="openrouter"

# Test extraction on one article
python -c "
import asyncio
from src.extraction.llm_client import LLMClient
from src.extraction.llm_extractor import LLMExtractor

async def test():
    client = LLMClient(provider='openrouter')
    extractor = LLMExtractor(llm_client=client)

    result = await extractor.extract(
        title='OpenAI acquires startup Convogo for AI capabilities',
        content='OpenAI has acquired Convogo, a small AI startup focused on conversational AI. The deal was announced today by CEO Sam Altman.'
    )
    print(f'Entities: {[e.name for e in result.entities]}')
    print(f'Relationships: {[(r.subject, r.predicate, r.object) for r in result.relationships]}')

asyncio.run(test())
"
```

### Step 6: Optional - Fallback Strategy

For maximum reliability, implement fallback:

```python
# In llm_extractor.py or create new hybrid approach
class SmartExtractor:
    def __init__(self):
        self.free_client = LLMClient(provider='openrouter')
        self.paid_client = LLMClient(provider='gemini')

    async def extract(self, title, content):
        try:
            # Try free model first
            return await self._extract_with(self.free_client, title, content)
        except Exception as e:
            logger.warning("free_model_failed", error=str(e))
            # Fallback to paid
            return await self._extract_with(self.paid_client, title, content)
```

## Configuration Options

### Option A: Full OpenRouter (Recommended for cost savings)
```bash
RI_LLM_PROVIDER=openrouter
RI_OPENROUTER_API_KEY=your-key
RI_OPENROUTER_MODEL=google/gemma-2-9b-it:free
```

### Option B: Keep Gemini (Current - costs money)
```bash
RI_LLM_PROVIDER=gemini
RI_GEMINI_API_KEY=your-key
```

### Option C: Hybrid (Free with paid fallback)
Requires code changes to implement fallback logic.

## OpenRouter API Key

1. Go to https://openrouter.ai/
2. Sign up / Log in
3. Go to Keys: https://openrouter.ai/keys
4. Create new key
5. Free tier includes free models with rate limits (~20 req/min)

## Rate Limits for Free Models

- ~20-50 requests per minute
- ~1000 requests per day
- If exceeded, returns 429 error

Current pipeline processes ~50-100 articles per run, so should be fine.

## Testing Checklist

- [ ] Settings load OpenRouter API key from env
- [ ] LLMClient connects to OpenRouter
- [ ] Extraction works with free model
- [ ] JSON parsing works (free models sometimes add markdown)
- [ ] Rate limiting handled gracefully
- [ ] GitHub Actions workflow updated
- [ ] GitHub secret added
- [ ] Full pipeline run succeeds

## Rollback Plan

If OpenRouter doesn't work well:
1. Change `RI_LLM_PROVIDER` back to `gemini`
2. No code changes needed - just env var

## Files Modified (Summary)

| File | Status | Changes |
|------|--------|---------|
| `src/config/settings.py` | TODO | Add openrouter_api_key, openrouter_model |
| `src/extraction/llm_client.py` | PARTIAL | OpenRouter provider added, needs testing |
| `.github/workflows/pipeline.yml` | TODO | Add env vars |
| GitHub Secrets | TODO | Add OPENROUTER_API_KEY |

## Commands for Next Session

```bash
# 1. First, get the current state
cat src/extraction/llm_client.py

# 2. Update settings.py
# Add openrouter_api_key and openrouter_model

# 3. Test locally
export RI_OPENROUTER_API_KEY="sk-or-..."
export RI_LLM_PROVIDER="openrouter"
python scripts/run_daily.py

# 4. If works, update GitHub workflow and add secret
```
