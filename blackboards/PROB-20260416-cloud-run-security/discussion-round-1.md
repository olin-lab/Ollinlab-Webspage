# Discussion: Securing Olinlab Cloud Run Services

**Problem ID**: PROB-20260416
**Date**: 2026-04-16
**Status**: in_progress
**Round**: 1
**Participants**: Cloud-Infrastructure-Expert, API-Security-Expert, Frontend-Security-Expert, Cost-Protection-Expert

---

## Problem Statement

Two Cloud Run services (Next.js frontend + Python FastAPI backend) run a free receipt analyzer tool. The backend calls Google Gemini API for each request. The services are publicly accessible with no authentication or rate limiting. We need to secure them against:
- Direct backend API abuse (bypassing frontend)
- Brute force / DDoS attacks
- Cost runaway from Gemini API abuse
- Data exfiltration or injection attacks
- General web security best practices

---

## Context Summary

See `context-summary.md` for full details.

---

## Mandatory Reading for All Participants

Before writing, every agent MUST read:
- `backend/api/main.py` - The FastAPI backend
- `src/app/receipt-analyzer/page.tsx` - Frontend page calling backend
- `deploy.sh` - Deployment configuration
- `Dockerfile` - Container setup
- `backend/config.py` - Backend configuration
- `next.config.ts` - Next.js config

---

## Discussion

*Moderated discussion begins below. All proposals must cite evidence.*

---

### Cloud-Infrastructure-Expert - Opening Statement

#### Files Investigated

| File | Key Findings |
|---|---|
| `backend/api/main.py` | FastAPI app with `--allow-unauthenticated` implied; CORS permits `allow_methods=["*"]`, `allow_headers=["*"]`; no auth middleware; debug `print()` statements in production code (lines 84-85); error messages leak internal exception strings (line 109) |
| `deploy.sh` | Deploys frontend Cloud Run service with `--allow-unauthenticated`, `--max-instances 10`, `--memory 512Mi`, `--cpu 1`; no `--ingress` flag (defaults to `all`); no `--service-account` flag (uses default compute SA); no VPC connector; hardcoded project ID `testproject-486322` |
| `Dockerfile` | Multi-stage build, runs as non-root `nextjs` user (good); `NEXT_PUBLIC_RECEIPTS_API_URL` baked at build time via build arg, meaning the backend URL is embedded in client-side JS bundles |
| `cloudbuild.yaml` | Passes backend URL as substitution `_RECEIPTS_API_URL` into Docker build; uses `gcr.io` (deprecated, should migrate to Artifact Registry) |
| `backend/config.py` | `GOOGLE_API_KEY` loaded from `.env` via `python-dotenv`; no Secret Manager integration |
| `backend/.env.example` | Shows `GOOGLE_API_KEY`, `HOST`, `PORT`, `DEBUG=True`; indicates the backend likely has a `.env` file deployed with the container or set as env vars |
| `backend/services/gemini_agent.py` | API key passed directly to `genai.Client(api_key=self.api_key)`; no key rotation or scoping |
| `apphosting.yaml` | Firebase App Hosting config with `maxInstances: 1` -- but this is for a separate Firebase deployment, not the Cloud Run deployment in `deploy.sh` |
| `src/app/receipt-analyzer/page.tsx` | Client-side `fetch()` directly to backend URL (line 34-35); backend URL fully exposed in browser |

#### Additional Exploration

Searched for rate limiting libraries (`slowapi`, `RateLimiter`, `throttl`) -- **zero results**. No rate limiting exists anywhere.

Searched for `service-account`, `ingress`, `cloud-armor` -- only found references in existing context docs and `deploy.sh`. **No infrastructure security configuration exists.**

Searched for `.env` files -- `backend/.env` exists on disk (should be in `.gitignore`). No Secret Manager references found anywhere.

No backend Dockerfile or deployment script was found in the repository, meaning the `receipts-api` Cloud Run service is deployed from a separate repo (`~/Workspaces/Personal/Active/Receipts` per deploy.sh line 42). This is a blind spot -- we cannot audit its deployment configuration from this repo.

---

#### Infrastructure Security Assessment: Critical Findings

**CRITICAL-1: Backend is fully public with no authentication**

Both services use `--allow-unauthenticated`. The backend `receipts-api` is directly reachable at `receipts-api-p4f7k2vgia-uc.a.run.app/analyze-receipt`. Anyone can POST images to it, consuming Gemini API credits. There is no IAM gating, no API key requirement, and no service-to-service auth.

**CRITICAL-2: No ingress restriction on backend**

The `deploy.sh` script does not set `--ingress`. Cloud Run defaults to `--ingress all`, meaning the backend accepts traffic from the entire internet. Since the frontend calls the backend from the browser (client-side fetch), the backend *cannot* use `--ingress internal` without an architecture change.

**CRITICAL-3: Gemini API key managed as plain environment variable**

`GOOGLE_API_KEY` is loaded via `python-dotenv` from a `.env` file or environment variable. If set as a Cloud Run env var, it is visible in the GCP Console, Cloud Logging, and to anyone with `run.services.get` IAM permission. No Secret Manager integration exists.

**CRITICAL-4: Default Compute Engine service account**

No `--service-account` flag in `deploy.sh`. Both services run under the default Compute Engine service account, which typically has `roles/editor` -- far too permissive. This SA can access BigQuery, Cloud Storage, Pub/Sub, and other resources in the project.

**HIGH-1: No scaling-based cost protection**

Frontend: `--max-instances 10`. Backend: unknown (deployed elsewhere). With no rate limiting and no authentication, an attacker can trigger 10 concurrent frontend instances and an unknown number of backend instances, each making Gemini API calls. At ~$0.075/1M input tokens for Gemini 2.5 Flash, sustained abuse could generate significant costs.

**HIGH-2: No Cloud Armor or WAF protection**

Neither service sits behind a Global External Application Load Balancer, so Cloud Armor policies cannot be applied. No DDoS protection beyond Cloud Run's built-in infrastructure exists.

**MEDIUM-1: Container Registry is deprecated**

`cloudbuild.yaml` pushes to `gcr.io/$PROJECT_ID/olinlab:latest`. Google has deprecated Container Registry in favor of Artifact Registry. GCR will stop serving images eventually.

---

#### Specific Infrastructure Recommendations

**Recommendation 1: Proxy backend calls through Next.js API route (Architecture Change)**

The single most impactful change. Instead of the browser calling `receipts-api` directly, route traffic through a Next.js server-side API route:

```
Browser -> Cloud Run (frontend) -> /api/analyze-receipt (Next.js API route) -> Cloud Run (backend)
```

This enables:
- Setting backend to `--ingress internal-and-cloud-load-balancing` or using IAM auth
- Hiding the backend URL from the client
- Adding server-side rate limiting at the frontend layer

Implementation: Create `src/app/api/analyze-receipt/route.ts` as a Next.js Route Handler that proxies the request to the backend using the service URL from a server-only env var (not `NEXT_PUBLIC_*`).

**Recommendation 2: Enable IAM-based service-to-service auth on the backend**

Once the architecture change in Rec. 1 is done:

```bash
# Remove public access from backend
gcloud run services remove-iam-policy-binding receipts-api \
  --region=us-central1 \
  --member="allUsers" \
  --role="roles/run.invoker"

# Grant the frontend's service account permission to invoke backend
gcloud run services add-iam-policy-binding receipts-api \
  --region=us-central1 \
  --member="serviceAccount:olinlab-frontend@testproject-486322.iam.gserviceaccount.com" \
  --role="roles/run.invoker"
```

The Next.js API route would fetch an identity token automatically via the metadata server:

```typescript
const tokenResponse = await fetch(
  'http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/identity?audience=BACKEND_URL',
  { headers: { 'Metadata-Flavor': 'Google' } }
);
const token = await tokenResponse.text();
// Use as: Authorization: Bearer ${token}
```

**Recommendation 3: Create dedicated service accounts with least-privilege**

```bash
# Create frontend SA
gcloud iam service-accounts create olinlab-frontend \
  --display-name="Olinlab Frontend"

# Create backend SA
gcloud iam service-accounts create olinlab-backend \
  --display-name="Olinlab Backend"

# Backend only needs Secret Manager access (for API key)
gcloud projects add-iam-policy-binding testproject-486322 \
  --member="serviceAccount:olinlab-backend@testproject-486322.iam.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"

# Deploy with dedicated SAs
gcloud run deploy olinlab --service-account=olinlab-frontend@testproject-486322.iam.gserviceaccount.com ...
gcloud run deploy receipts-api --service-account=olinlab-backend@testproject-486322.iam.gserviceaccount.com ...
```

**Recommendation 4: Migrate Gemini API key to Secret Manager**

```bash
# Create secret
echo -n "ACTUAL_KEY" | gcloud secrets create gemini-api-key \
  --replication-policy="automatic" \
  --data-file=-

# Grant access to backend SA only
gcloud secrets add-iam-policy-binding gemini-api-key \
  --member="serviceAccount:olinlab-backend@testproject-486322.iam.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"

# Mount as env var in Cloud Run
gcloud run deploy receipts-api \
  --set-secrets="GOOGLE_API_KEY=gemini-api-key:latest" ...
```

This removes the API key from `.env` files, container images, and plain environment variables.

**Recommendation 5: Set backend ingress to internal-only**

After Rec. 1 (proxying through frontend):

```bash
gcloud run deploy receipts-api \
  --ingress=internal-and-cloud-load-balancing \
  --no-allow-unauthenticated \
  ...
```

This makes the backend unreachable from the public internet entirely.

**Recommendation 6: Tighten scaling limits as cost guardrails**

```bash
# Backend: low max instances since each triggers Gemini API calls
gcloud run deploy receipts-api \
  --max-instances=3 \
  --concurrency=10 \
  --timeout=60 \
  ...

# Frontend: keep reasonable limit
gcloud run deploy olinlab \
  --max-instances=5 \
  --concurrency=80 \
  ...
```

Also set a GCP budget alert:
```bash
# Via gcloud or Console: set budget at $50/month with alerts at 50%, 80%, 100%
```

**Recommendation 7: Add Cloud Armor via Global Load Balancer (if traffic warrants it)**

For a free tool, this may be over-engineered initially. But if abuse occurs:

1. Create a Serverless NEG pointing to the frontend Cloud Run service
2. Create a Global External Application Load Balancer
3. Attach Cloud Armor policy with rate limiting:

```bash
gcloud compute security-policies create olinlab-policy \
  --description="Rate limiting for Olinlab"

gcloud compute security-policies rules create 1000 \
  --security-policy=olinlab-policy \
  --expression="true" \
  --action=throttle \
  --rate-limit-threshold-count=20 \
  --rate-limit-threshold-interval-sec=60 \
  --conform-action=allow \
  --exceed-action=deny-429 \
  --enforce-on-key=IP
```

This adds IP-based rate limiting at the edge, before requests hit Cloud Run.

**Recommendation 8: Migrate from GCR to Artifact Registry**

```bash
# Create repo
gcloud artifacts repositories create olinlab \
  --repository-format=docker \
  --location=us-central1

# Update cloudbuild.yaml image reference:
# FROM: gcr.io/$PROJECT_ID/olinlab:latest
# TO:   us-central1-docker.pkg.dev/$PROJECT_ID/olinlab/frontend:latest
```

---

#### Priority Order for Implementation

| Priority | Recommendation | Effort | Impact |
|---|---|---|---|
| P0 | Rec. 1: Proxy through Next.js API route | Medium | Enables all other backend protections |
| P0 | Rec. 4: Secret Manager for API key | Low | Eliminates plaintext credential exposure |
| P0 | Rec. 3: Dedicated service accounts | Low | Eliminates over-privileged default SA |
| P1 | Rec. 2: IAM service-to-service auth | Low (after Rec. 1) | Locks down backend completely |
| P1 | Rec. 5: Internal-only backend ingress | Low (after Rec. 1) | Defense in depth |
| P1 | Rec. 6: Scaling limits + budget alerts | Low | Cost protection |
| P2 | Rec. 7: Cloud Armor | Medium-High | DDoS/rate limiting at edge |
| P2 | Rec. 8: Migrate to Artifact Registry | Low | Future-proofing |

---

#### Open Questions for Other Experts

1. **API-Security-Expert**: What rate limiting approach do you recommend at the application layer? I suggest we need both infrastructure-level (Cloud Armor) and application-level (middleware) rate limiting.
2. **Frontend-Security-Expert**: The `NEXT_PUBLIC_RECEIPTS_API_URL` being baked into client JS is the root cause of many issues. Can the Next.js API route proxy approach work cleanly with the current file upload flow (FormData forwarding)?
3. **Cost-Protection-Expert**: Should we set a hard spending cap via GCP billing, or is budget alerts + max-instances sufficient? A billing cap would take the service offline if hit.

---

### API-Security-Expert - Opening Statement

#### Files Investigated

| File | Key Findings |
|------|-------------|
| `backend/api/main.py` | CORS wildcard methods/headers, no auth, no rate limiting, debug prints in production, raw exception messages leaked to clients, filename used unsanitized in temp file suffix |
| `backend/config.py` | Bare config with `GEMINI_API_KEY` from env var, no API key for *our own* service |
| `backend/services/gemini_agent.py` | Gemini API key loaded at module level, error strings from Gemini exceptions returned verbatim, no request-scoped isolation (single shared `GeminiClient` instance across all requests) |
| `backend/pipelines/receipt_pipeline.py` | Calls `start_session()` / `end_session()` per request -- but on a **shared** `GeminiClient` instance, creating a race condition under concurrent requests |
| `backend/prompts/receipt_prompts.py` | Static prompts -- no injection surface here |
| `backend/schemas/receipt_schemas.py` | Pydantic schemas for validation/extraction -- good use of structured output |
| `backend/utils/file_utils.py` | `get_file_mime_type` uses naive extension splitting, not used by the API endpoint |
| `backend/requirements.txt` | No rate-limiting, security, or CORS-hardening libraries present |
| `src/app/receipt-analyzer/page.tsx` | Frontend calls backend directly from browser via `fetch()`, no auth headers sent, backend URL baked in at build time via `NEXT_PUBLIC_RECEIPTS_API_URL` |
| `src/components/receipt-analyzer/receipt-uploader.tsx` | Client-side type validation only (allowlist of MIME types), no size enforcement before upload |
| `src/app/actions.ts` | Server action for contact form -- uses Zod validation (good), but unrelated to receipt API |
| `deploy.sh` | Both services deployed with `--allow-unauthenticated` |
| `Dockerfile` | Runs as non-root user (good), but no security headers configured |
| `next.config.ts` | TypeScript and ESLint errors ignored during build -- masks potential security issues |

#### Additional Exploration

Searched all Python files for `auth|token|api.key|middleware|rate.limit|throttl|session|cookie|csrf|secret` -- **zero security middleware exists**. The only "middleware" is the CORS middleware. Searched all TypeScript/TSX files for `x-api-key|authorization|bearer|token|api.key|secret` -- **zero auth headers are ever sent from the frontend**.

---

#### Critical Vulnerability Assessment

**V1. Completely Open Backend API (CRITICAL)**

Anyone can `curl -X POST https://receipts-api-p4f7k2vgia-uc.a.run.app/analyze-receipt -F "file=@receipt.jpg"` and trigger a Gemini API call. There is zero access control. This is the single biggest risk -- it enables cost abuse, data harvesting of the Gemini API key's quota, and potential denial of service.

**V2. No Rate Limiting Anywhere (CRITICAL)**

No rate limiter at the application level, no Cloud Run-level throttling configured. An attacker can send thousands of concurrent requests. Each triggers a Gemini API session with file upload + two LLM calls (validation + extraction). At Gemini 2.5 Flash pricing, this could exhaust quota or rack up significant cost quickly.

**V3. CORS Configuration Too Permissive (HIGH)**

```python
# Current in backend/api/main.py:28-41
allow_methods=["*"],  # Allows DELETE, PUT, PATCH -- only POST is needed
allow_headers=["*"],  # Allows any header -- should be restricted
```

While the origin list is reasonably scoped, wildcard methods and headers weaken the protection. Additionally, `allow_credentials=True` combined with broad headers is a risky combination per CORS spec.

**V4. Error Messages Leak Internal Details (HIGH)**

```python
# backend/api/main.py:107-110
raise HTTPException(
    status_code=500,
    detail=f"Error analyzing receipt: {str(e)}"
)
```

This passes raw Python exception strings to the client, potentially revealing file paths, Gemini API error details, library versions, or stack information.

**V5. Filename Injection in Temp File Path (MEDIUM)**

```python
# backend/api/main.py:81
with tempfile.NamedTemporaryFile(delete=False, suffix=f"_{file.filename}") as temp_file:
```

`file.filename` comes directly from the HTTP request and is used unsanitized as a file suffix. A malicious filename like `../../etc/passwd` or one containing null bytes could cause path traversal or unexpected behavior on certain OS/filesystem combinations.

**V6. Debug Prints in Production (MEDIUM)**

```python
# backend/api/main.py:84-85
print("###...###")
print(temp_file_path)
```

These leak server-side temp file paths into Cloud Run logs, which could be useful for an attacker with log access. Also in `receipt_pipeline.py:21-22` and throughout `gemini_agent.py`.

**V7. Shared GeminiClient Race Condition (MEDIUM)**

```python
# backend/api/main.py:43-47
gemini_agent = GeminiClient(...)  # Single instance
receipt_pipeline = ReceiptPipeline(gemini_agent)  # Shared across all requests
```

`receipt_pipeline.execute()` calls `start_session()` / `end_session()` on the shared agent. Under concurrent requests, one request could overwrite another's session state, causing data leakage between requests or crashes.

**V8. File Size Check After Full Read (LOW)**

```python
# backend/api/main.py:71-78
file_content = await file.read()  # Reads entire file into memory FIRST
if len(file_content) > 10 * 1024 * 1024:  # THEN checks size
```

A 100MB upload will be fully read into memory before rejection. This should be a streaming check or enforced at the web server level.

---

#### Specific Recommendations with Implementation Details

**R1. Add API Key Authentication for Backend (CRITICAL -- implement first)**

Use a shared secret between frontend and backend. The frontend Next.js server can proxy requests (preferred) or include the key as a build-time constant (less ideal but simpler).

Option A -- Shared API key via middleware (simplest for current architecture):

```python
# backend/api/main.py -- add dependency
from fastapi import Depends, Security
from fastapi.security import APIKeyHeader

API_KEY = os.getenv("OLINLAB_API_KEY")  # Set in Cloud Run env vars
api_key_header = APIKeyHeader(name="X-API-Key", auto_error=False)

async def verify_api_key(api_key: str = Security(api_key_header)):
    if not api_key or api_key != API_KEY:
        raise HTTPException(status_code=403, detail="Invalid or missing API key")
    return api_key

# Apply to the endpoint:
@app.post("/analyze-receipt")
async def analyze_receipt(
    file: UploadFile = File(...),
    api_key: str = Depends(verify_api_key)
):
```

Option B (preferred long-term) -- Proxy through Next.js API route so the backend URL and key are never exposed to the browser. Create `src/app/api/analyze-receipt/route.ts` that forwards to the backend with the API key server-side. I strongly agree with the Cloud-Infrastructure-Expert's Recommendation 1 on this point.

**R2. Add Rate Limiting with slowapi (CRITICAL)**

```bash
# Add to backend/requirements.txt:
slowapi==0.1.9
```

```python
# backend/api/main.py
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

@app.post("/analyze-receipt")
@limiter.limit("5/minute")  # 5 requests per minute per IP
async def analyze_receipt(request: Request, file: UploadFile = File(...)):
```

Note: Behind Cloud Run's load balancer, the real client IP is in `X-Forwarded-For`. Configure the limiter accordingly:

```python
def get_real_ip(request: Request) -> str:
    forwarded = request.headers.get("X-Forwarded-For")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host or "unknown"

limiter = Limiter(key_func=get_real_ip)
```

For production with multiple Cloud Run instances, use Redis as a backend for the limiter instead of in-memory storage. However, for a low-traffic free tool with max 3 backend instances, in-memory rate limiting per instance still provides meaningful protection (an attacker hitting instance A at 5/min and instance B at 5/min is still limited to 15/min total across 3 instances, versus unlimited).

**R3. Harden CORS Configuration (HIGH)**

```python
# Replace the current CORS middleware in backend/api/main.py:
import os

ALLOWED_ORIGINS_PROD = [
    "https://olinlab.pages.dev",
    "https://olinlab.com",
    "https://www.olinlab.com",
]
ALLOWED_ORIGINS_DEV = [
    "http://localhost:3000",
    "http://localhost:9002",
]

is_dev = os.getenv("DEBUG", "false").lower() == "true"

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS_PROD + (ALLOWED_ORIGINS_DEV if is_dev else []),
    allow_credentials=False,  # Not needed -- no cookies/sessions
    allow_methods=["POST", "GET"],  # Only methods actually used
    allow_headers=["Content-Type", "X-API-Key"],  # Only headers actually needed
    max_age=3600,  # Cache preflight for 1 hour
)
```

Remove `allow_credentials=True` since no cookies or sessions are used. Restrict methods to only `GET` (for health checks) and `POST` (for analyze-receipt). Restrict headers to `Content-Type` and `X-API-Key` (if implementing R1 Option A). Conditionally include localhost origins based on environment.

**R4. Sanitize Error Messages (HIGH)**

```python
# backend/api/main.py -- replace the catch-all exception handler:
import logging

logger = logging.getLogger(__name__)

# In the endpoint:
except Exception as e:
    logger.exception("Error analyzing receipt")  # Log full details server-side
    raise HTTPException(
        status_code=500,
        detail="An error occurred while processing your receipt. Please try again."
    )
```

**R5. Sanitize Filename and Enforce Upload Limits at Server Level (MEDIUM)**

```python
import re
from pathlib import PurePosixPath

def sanitize_filename(filename: str) -> str:
    """Strip path components and limit to safe characters."""
    name = PurePosixPath(filename).name
    name = re.sub(r'[^\w.\-]', '_', name)
    return name[:100] if name else "upload"

# In the endpoint:
safe_name = sanitize_filename(file.filename or "upload")
with tempfile.NamedTemporaryFile(delete=False, suffix=f"_{safe_name}") as temp_file:
```

Additionally, enforce request body size *before* reading the full content into memory:

```python
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse as StarletteJSONResponse

class LimitUploadSizeMiddleware(BaseHTTPMiddleware):
    MAX_SIZE = 10 * 1024 * 1024  # 10MB

    async def dispatch(self, request, call_next):
        content_length = request.headers.get("content-length")
        if content_length and int(content_length) > self.MAX_SIZE:
            return StarletteJSONResponse(
                status_code=413,
                content={"detail": "Request body too large. Maximum size is 10MB."}
            )
        return await call_next(request)

app.add_middleware(LimitUploadSizeMiddleware)
```

**R6. Fix Shared GeminiClient Race Condition (MEDIUM)**

Create a new `GeminiClient` instance per request instead of sharing one:

```python
# backend/api/main.py -- change from shared instance to per-request
@app.post("/analyze-receipt")
async def analyze_receipt(file: UploadFile = File(...)):
    # ... validation ...
    gemini_agent = GeminiClient(model="gemini-2.5-flash-preview-05-20", temperature=0)
    pipeline = ReceiptPipeline(gemini_agent)
    result = pipeline.execute(file_path=temp_file_path)
```

This eliminates the race condition where concurrent requests corrupt each other's session state. The `genai.Client` is lightweight; per-request instantiation has negligible overhead compared to the Gemini API call itself.

**R7. Remove Debug Prints (LOW but easy)**

Replace all `print()` calls with proper `logging` module usage at appropriate levels:
- `backend/api/main.py:84-85` -- remove the `###` print and temp path print
- `backend/pipelines/receipt_pipeline.py:21,22,27,31` -- change to `logger.debug()`
- `backend/services/gemini_agent.py` -- multiple `print()` calls throughout, change to `logger.debug()` or `logger.warning()` as appropriate

**R8. Add Request Timeout at FastAPI Level (MEDIUM)**

The `GeminiClient` has per-call timeouts (default 30s), but the overall request has no hard cap. Add one:

```python
import asyncio

@app.post("/analyze-receipt")
async def analyze_receipt(file: UploadFile = File(...)):
    # ... validation and temp file creation ...
    try:
        result = await asyncio.wait_for(
            asyncio.to_thread(receipt_pipeline.execute, file_path=temp_file_path),
            timeout=60.0  # 60 second hard timeout
        )
    except asyncio.TimeoutError:
        raise HTTPException(status_code=504, detail="Processing timed out. Please try again.")
```

---

#### Priority Implementation Order

| Priority | Recommendation | Effort | Impact |
|----------|---------------|--------|--------|
| P0 | R1 - API Key auth | 1-2 hours | Blocks direct API abuse |
| P0 | R2 - Rate limiting | 1 hour | Prevents automated flooding |
| P1 | R3 - CORS hardening | 15 min | Reduces attack surface |
| P1 | R4 - Error sanitization | 30 min | Stops info leakage |
| P1 | R6 - Fix race condition | 30 min | Prevents data leakage between users |
| P2 | R5 - Filename sanitization + size limits | 30 min | Prevents path traversal |
| P2 | R7 - Remove debug prints | 15 min | Stops log leakage |
| P2 | R8 - Request timeout | 30 min | Prevents resource exhaustion |

---

#### Responses to Cloud-Infrastructure-Expert

1. **On rate limiting approach**: I fully agree we need defense at both layers. Application-level rate limiting (slowapi) provides immediate protection and is simple to deploy. Cloud Armor provides edge-level protection but requires a load balancer -- better as a Phase 2 improvement. For the immediate fix, slowapi with in-memory storage handles the "free tool with low traffic" scenario well. If the service scales, migrate to Redis-backed rate limiting.

2. **On the proxy architecture**: Strongly support Rec. 1. The proxy through Next.js API route is the single most impactful architectural change. It enables backend lockdown via IAM auth (their Rec. 2) and ingress restriction (their Rec. 5), and eliminates the need to expose API keys to the browser. My R1 Option A (API key header) should be treated as a quick stopgap until the proxy is in place.

3. **On the content-type validation gap**: The current `file.content_type.startswith('image/')` check (line 64) relies on the `Content-Type` header from the multipart upload, which is fully client-controlled. An attacker can send a ZIP file with `Content-Type: image/png`. Consider adding magic byte validation:

```python
import imghdr

# After reading file_content:
detected_type = imghdr.what(None, h=file_content)
if detected_type not in ('jpeg', 'png', 'gif', 'bmp', 'webp'):
    raise HTTPException(status_code=400, detail="File does not appear to be a valid image.")
```

(Note: `imghdr` is deprecated in Python 3.11+. Use `python-magic` or `filetype` library for production.)

#### Open Questions for Other Experts

1. **Frontend-Security-Expert**: Is there any client-side rate limiting or debouncing on the "Analyze" button? I see no `disabled` state during processing beyond the stage transition. A user could potentially trigger multiple concurrent uploads by racing the UI state change.
2. **Cost-Protection-Expert**: Each receipt analysis triggers two Gemini API calls (validation + extraction). With rate limiting at 5/min/IP, a single attacker is limited to 10 Gemini calls/min. Is that within acceptable cost bounds? What daily spending threshold should trigger an alert?

---

### Cost-Protection-Expert - Opening Statement

#### Files Investigated and Key Findings

| File | Key Findings |
|---|---|
| `backend/api/main.py` | No rate limiting, no usage tracking, no authentication. Any client can POST to `/analyze-receipt` unlimited times. 10MB file size limit is the only guard (checked after full read into memory). |
| `backend/services/gemini_agent.py` | Each API call retries up to `DEFAULT_MAX_RETRIES = 3` with exponential backoff. A single user request can trigger up to **6 Gemini API calls** worst case (3 retries x validation + 3 retries x extraction). Files uploaded to Gemini File API per session. |
| `backend/pipelines/receipt_pipeline.py` | Every receipt triggers **2 sequential Gemini API calls**: (1) `receipt_validation` classifies the document, (2) `extract_info` parses the receipt. Both use the same chat session with an uploaded file. If validation determines "not a receipt", extraction is skipped (saving 1 call). |
| `backend/config.py` | `DEFAULT_TIMEOUT = 30` seconds, `DEFAULT_MAX_RETRIES = 3`. No quotas, no usage counters, no cost controls. |
| `backend/prompts/receipt_prompts.py` | Two prompts of moderate length. The validation prompt is short; the extraction prompt is longer. Neither is excessively token-heavy. |
| `backend/requirements.txt` | No rate-limiting libraries (`slowapi`, `redis`, `cachetools` absent). |
| `deploy.sh` | Frontend Cloud Run: `--max-instances 10`, `--allow-unauthenticated`, no `--concurrency` flag (defaults to 80). |
| `apphosting.yaml` | Firebase App Hosting `maxInstances: 1` -- separate deployment, not the Cloud Run services. |
| `src/app/receipt-analyzer/page.tsx` | Client-side `fetch()` to backend (line 35). Page advertises "100% Free" and "No Registration" -- marketing language that invites high usage with no friction. |
| `src/components/receipt-analyzer/receipt-uploader.tsx` | Offers **4 sample receipts** (lines 12-17) that users click to test. Each click triggers a full Gemini round-trip with zero caching. These samples are likely the most frequently analyzed images. |
| `cloudbuild.yaml` | Standard build config, no cost controls. |

#### Additional Exploration

- **Searched `rate.?limit|throttl|quota|cache|billing|budget|cost`** across entire codebase -- **zero matches in application code**. Only found in blackboard docs, static HTML marketing copy, and README.
- **Searched `max.?instances|min.?instances|concurrency|scaling`** -- only in `deploy.sh` and `apphosting.yaml`.
- **Searched `retry|backoff|max_retries`** in `backend/` -- confirmed retry logic in `gemini_agent.py` with up to 3 retries and exponential backoff (`2^attempt` seconds).
- **No `middleware.ts`** exists in `src/` -- no frontend-level request throttling.
- **No caching layer exists anywhere** -- every identical image triggers fresh Gemini API calls.
- **The `receipts-api` backend deployment script is not in this repo** (referenced at `~/Workspaces/Personal/Active/Receipts/deploy.sh` per `deploy.sh` line 42). Its Cloud Run scaling config is a blind spot.

---

#### Cost-Per-Request Analysis

**Model:** `gemini-2.5-flash-preview-05-20`

Gemini 2.5 Flash pricing (approximate):
- Input: ~$0.15 per 1M tokens (text); images ~258 tokens each
- Output: ~$0.60 per 1M tokens
- Thinking tokens: ~$3.50 per 1M tokens (2.5 Flash uses thinking by default; this preview model does not allow disabling it)

**Per successful request (happy path -- 2 Gemini calls):**
1. File upload to Gemini File API (free, uses storage quota)
2. Validation call: image + short prompt in, small JSON out (~100-300 output tokens, ~500-2000 thinking tokens)
3. Extraction call: image + longer prompt in, structured JSON out (~300-800 output tokens, ~1000-4000 thinking tokens)

**Estimated cost per successful request: $0.005 - $0.02** (dominated by thinking tokens)

**Per failed request with full retries (up to 6 Gemini calls):**
**Estimated cost: $0.015 - $0.06**

---

#### Maximum Daily Exposure Calculation (Current State: Zero Controls)

- Cloud Run frontend: 10 instances x 80 default concurrency = 800 concurrent request slots
- Backend (`receipts-api`): scaling limits unknown (deployed from separate repo)
- Each request takes ~5-30 seconds (Gemini API latency)
- Theoretical sustained throughput: ~100-500 requests/minute
- **Worst case daily (automated script):** ~100 req/min x 1440 min = **144,000 requests**
- **Worst case daily cost: 144,000 x $0.02 = ~$2,880/day**
- With retries on deliberately malformed input: **potentially $5,000-8,000/day**

Even moderate abuse (1,000 requests from a script): $20-40/day, significant for a zero-revenue free tool.

---

#### Critical Cost Vulnerabilities

**COST-CRITICAL-1: No rate limiting at any layer**

The backend has zero request throttling. A `curl` loop can fire unlimited requests at `receipts-api-*.run.app/analyze-receipt`. Evidence: `backend/api/main.py` has no middleware beyond CORS; `backend/requirements.txt` contains no rate-limiting libraries.

**COST-CRITICAL-2: No Gemini API key quota limits configured**

The `GOOGLE_API_KEY` in `backend/config.py` (line 9) likely has generous default GCP quotas (hundreds or thousands of RPM for Gemini Flash). No evidence of custom quota restrictions.

**COST-HIGH-1: Retry amplification multiplies cost per request**

`GeminiClient.process_with_session()` retries up to 3 times per call (`gemini_agent.py` line 203). An attacker sending images that trigger Gemini errors causes 6 API calls per request instead of 2. The exponential backoff also holds Cloud Run instances longer, potentially triggering more auto-scaling.

**COST-HIGH-2: Unknown backend Cloud Run scaling limits**

The `receipts-api` deployment config is not in this repo. If it has high `--max-instances` or default concurrency, traffic spikes auto-scale to many instances, each making parallel Gemini calls. This is a **cost blind spot**.

**COST-HIGH-3: No GCP budget alerts or billing caps**

No evidence of budget alerts, billing caps, or spending notifications anywhere. Charges could accumulate for days before detection.

**COST-MEDIUM-1: No response caching -- duplicate images cost full price every time**

Identical images uploaded multiple times trigger fresh Gemini calls. The 4 sample receipts on the UI (`receipt-uploader.tsx` lines 12-17) will be analyzed repeatedly by different visitors, each at full cost.

**COST-MEDIUM-2: Orphaned Gemini file uploads**

`gemini_agent.py` uploads files to Gemini File API (line 86) and deletes in `end_session()` (lines 365-377). Process crashes between upload and cleanup leave orphaned files. `cleanup_all_files()` exists (line 415) but is never called automatically.

---

#### Specific Cost Protection Recommendations

**R1: Set Gemini API key quota limits in GCP Console (CRITICAL -- 5 minutes)**

The single fastest and most impactful action. In Google Cloud Console:
- Navigate to APIs & Services > Generative Language API > Quotas
- Set "Requests per minute per user" to **20** (sufficient for legitimate use)
- Set "Requests per day" to **1,000**

This is the **ultimate backstop**. Even if all application-level controls fail, the API key rejects excess calls with 429 errors. At 1,000 requests/day x 2 calls/request x $0.02/request, maximum daily cost is capped at approximately **$20/day**.

**R2: Cloud Run `--max-instances 1 --concurrency 5` on backend (CRITICAL -- 5 minutes)**

```bash
gcloud run deploy receipts-api \
  --max-instances 1 \
  --concurrency 5 \
  --timeout 60 \
  --memory 512Mi \
  --cpu 1
```

- `--max-instances 1`: Single instance, naturally limits parallelism and cost
- `--concurrency 5`: At most 5 simultaneous requests; excess requests queue or get 503
- Caps maximum parallel Gemini API calls to ~10 (5 concurrent x 2 calls each)
- Combined with R1 quota limits, this creates two independent cost ceilings

**R3: Application-level rate limiting with `slowapi` (HIGH -- 30 minutes)**

Add to `backend/requirements.txt`:
```
slowapi==0.1.9
```

In `backend/api/main.py`:
```python
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from starlette.requests import Request

def get_real_ip(request: Request) -> str:
    forwarded = request.headers.get("X-Forwarded-For")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host or "unknown"

limiter = Limiter(key_func=get_real_ip)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

@app.post("/analyze-receipt")
@limiter.limit("10/hour;50/day")
async def analyze_receipt(request: Request, file: UploadFile = File(...)):
    ...
```

Suggested limits: **10 requests/IP/hour**, **50 requests/IP/day**. These are generous for a demo tool but block scripted abuse.

**R4: GCP budget alerts with automatic backend shutdown (HIGH -- 30 minutes)**

```bash
# Create budget with alerts at $5, $10, $25
gcloud billing budgets create \
  --billing-account=BILLING_ACCOUNT_ID \
  --display-name="Olinlab API Budget" \
  --budget-amount=25USD \
  --threshold-rules-percent=20,40,80,100 \
  --notifications-rule-pubsub-topic=projects/testproject-486322/topics/billing-alerts
```

For automatic shutdown: deploy a Cloud Function triggered by the billing alert Pub/Sub topic that sets `--max-instances 0` on `receipts-api` when spending exceeds $50. This stops Gemini API costs while keeping the frontend/marketing site online.

**Answering the Cloud-Infrastructure-Expert's question directly:** Do **NOT** use a GCP project-level billing cap -- it would shut down the entire project including the frontend and DNS. Instead use layered defense: (1) Gemini API key quotas as the hard backstop, (2) budget alerts at $5/$10/$25, (3) a Pub/Sub-triggered Cloud Function that disables only `receipts-api` at $50. This preserves the marketing site while stopping API costs.

**R5: Global daily request counter with hard cutoff (HIGH -- 30 minutes)**

```python
from datetime import date
from fastapi import HTTPException

class DailyQuota:
    def __init__(self, max_requests: int = 500):
        self.max_requests = max_requests
        self.count = 0
        self.reset_date = date.today()

    def check_and_increment(self) -> bool:
        if date.today() != self.reset_date:
            self.count = 0
            self.reset_date = date.today()
        if self.count >= self.max_requests:
            return False
        self.count += 1
        return True

daily_quota = DailyQuota(max_requests=500)

@app.post("/analyze-receipt")
async def analyze_receipt(file: UploadFile = File(...)):
    if not daily_quota.check_and_increment():
        raise HTTPException(
            status_code=429,
            detail="Daily analysis limit reached. Please try again tomorrow."
        )
    ...
```

Works reliably with `--max-instances 1` (R2). For multi-instance deployments, use Firestore or Redis as a shared counter.

**R6: Response caching with content hashing (MEDIUM -- 1 hour)**

```python
import hashlib
from typing import Optional, Any
from collections import OrderedDict

class ResponseCache:
    def __init__(self, max_size: int = 500):
        self._cache: OrderedDict[str, Any] = OrderedDict()
        self._max_size = max_size

    def get(self, file_content: bytes) -> Optional[dict]:
        key = hashlib.sha256(file_content).hexdigest()
        result = self._cache.get(key)
        if result:
            self._cache.move_to_end(key)  # LRU refresh
        return result

    def set(self, file_content: bytes, result: dict):
        key = hashlib.sha256(file_content).hexdigest()
        if len(self._cache) >= self._max_size:
            self._cache.popitem(last=False)  # Evict LRU
        self._cache[key] = result
```

Integrate in the `/analyze-receipt` endpoint: hash file content before calling the pipeline, check cache, return cached result if hit.

This is especially valuable for the **4 sample receipts** offered in the UI. Pre-seeding the cache with these samples at startup would eliminate the most common Gemini API calls entirely. Rough estimate: if 60% of traffic is sample receipt clicks, caching eliminates 60% of API costs.

**R7: Reduce retry count from 3 to 2 (MEDIUM -- 1 minute)**

In `backend/config.py`:
```python
DEFAULT_MAX_RETRIES = 2  # was 3
```

Reduces worst-case Gemini calls per request from 6 to 4 (~33% reduction in worst-case cost). For a free tool, 2 attempts (1 original + 1 retry) is sufficient.

**R8: Usage tracking and structured logging (MEDIUM -- 30 minutes)**

```python
import logging
import json
from datetime import datetime

logger = logging.getLogger("usage_tracker")

def log_api_usage(client_ip: str, file_size: int, success: bool,
                  gemini_calls: int, cached: bool):
    logger.info(json.dumps({
        "timestamp": datetime.utcnow().isoformat(),
        "client_ip": client_ip,
        "file_size_bytes": file_size,
        "success": success,
        "gemini_api_calls": gemini_calls,
        "cached": cached,
        "estimated_cost_usd": 0 if cached else gemini_calls * 0.01
    }))
```

These structured logs feed into Cloud Logging, where you can:
- Create log-based metrics (total `gemini_api_calls` per day)
- Set alerting policies (alert when daily calls exceed 800)
- Build dashboards showing cost trends over time

---

#### Prioritized Implementation Order

| Step | Action | Effort | Impact on Max Daily Cost |
|------|--------|--------|--------------------------|
| 1 | R1: Gemini API key quotas (20 RPM, 1000/day) | 5 min (Console) | Caps to ~$20/day |
| 2 | R2: Cloud Run `--max-instances 1 --concurrency 5` | 5 min (deploy) | Limits parallel abuse |
| 3 | R3: `slowapi` rate limiting (10/hr/IP) | 30 min (code) | Blocks per-IP scripted abuse |
| 4 | R4: Budget alerts at $5/$10/$25 + auto-shutdown at $50 | 30 min (CLI + Function) | Early warning + emergency stop |
| 5 | R5: Global daily counter (500/day) | 30 min (code) | Hard daily cutoff |
| 6 | R6: Response caching + sample pre-seeding | 1 hr (code) | Eliminates ~60% of demo traffic costs |
| 7 | R7: Reduce retries to 2 | 1 min (config) | ~33% worst-case cost reduction |
| 8 | R8: Usage logging | 30 min (code) | Ongoing cost visibility |

**Steps 1 and 2 can be done in 10 minutes and reduce maximum daily exposure from ~$2,880 to ~$20.** This should be the immediate priority.

---

#### Responses to Other Experts

**To API-Security-Expert (re: rate limit cost bounds):** With your proposed `5/min/IP` rate limit, a single attacker generates 10 Gemini calls/min = 14,400 calls/day = ~$144-288/day. That is still too high for a free tool. I recommend the tighter `10/hour/IP` limit I proposed, which caps a single attacker to ~480 calls/day = ~$5-10/day. Combined with the Gemini API key quota of 1,000 calls/day (R1), total daily exposure caps at ~$20 regardless of how many attackers participate.

**To API-Security-Expert (re: daily spending alert threshold):** Set alerts at $5 (investigation trigger), $10 (elevated concern), $25 (take immediate action). Auto-shutdown the backend at $50. For a free tool with no revenue, $50/month should be the absolute maximum acceptable cost.

**To Cloud-Infrastructure-Expert:** I strongly support your Recommendation 1 (proxy through Next.js API route). From a cost perspective, this is critical because it enables `--ingress internal` on the backend, which means the backend cannot be directly called from the internet. Combined with `--max-instances 1`, this creates an architecture where cost abuse requires going through the frontend, which can enforce its own rate limits and quota checks server-side before proxying to the backend.

**To all experts:** The **defense-in-depth cost model** I recommend has four independent layers, each of which alone prevents catastrophic cost:
1. **Gemini API quotas** (1000/day) -- hard cap at the API level
2. **Cloud Run scaling limits** (1 instance, 5 concurrency) -- infrastructure cap
3. **Application rate limiting** (10/hr/IP, 500/day global) -- application cap
4. **Budget alerts + auto-shutdown** ($50 threshold) -- financial cap

Any single layer failing still leaves three others protecting against runaway costs.

---

### Frontend-Security-Expert - Opening Statement

#### Files Investigated

| File | Key Finding |
|------|-------------|
| `src/app/receipt-analyzer/page.tsx` | Client-side `fetch()` directly to backend URL; backend URL baked into JS bundle via `NEXT_PUBLIC_RECEIPTS_API_URL`; error messages echoed verbatim into UI |
| `src/app/layout.tsx` | No security headers configured; no CSP meta tags |
| `src/components/receipt-analyzer/receipt-uploader.tsx` | Client-side MIME type validation only (no file size enforcement on client); `alert()` for invalid type |
| `src/components/receipt-analyzer/simple-results.tsx` | Parses API response JSON and renders into DOM via React text nodes (safe); XML download builds strings from API data without escaping (injection risk in downloaded files) |
| `next.config.ts` | Zero security headers configured; no `headers()` function; TypeScript and ESLint errors ignored during builds |
| `src/app/actions.ts` | Server action for contact form with Zod validation (good pattern, not used for receipt flow) |
| `src/app/example_breakdown/page.tsx` | Embeds `/example_breakdown.html` in a full-viewport iframe with no `sandbox` attribute |
| `Dockerfile` | `NEXT_PUBLIC_RECEIPTS_API_URL` baked into build as env var, meaning the backend URL is embedded in the client JS bundle |
| `deploy.sh` | `--allow-unauthenticated` on frontend; no security flags |
| `backend/api/main.py` | CORS `allow_methods=["*"]`, `allow_headers=["*"]`; Cloud Run frontend URL (`olinlab-*.run.app`) is **missing** from `allow_origins` |

**Additional exploration performed:**
- Searched for `middleware.ts` / `middleware.js` in project root: **None found**. No Next.js middleware exists.
- Searched for `dangerouslySetInnerHTML`: Found only in `src/components/ui/chart.tsx` (shadcn/ui theme CSS injection -- low risk, hardcoded themes).
- Searched for `csrf` / `CSRF` / `xsrf`: **Zero results** in application code.
- Searched for `Content-Security-Policy`, `X-Frame-Options`, `Strict-Transport-Security`: **Zero results** anywhere in the codebase.
- Searched for `src/app/api/**/*`: **No API routes exist**. The frontend has no server-side proxy layer.
- Searched for `headers` in `next.config.ts`: **No matches**. The `headers()` async function is not defined.

---

#### Finding 1: Backend URL Exposed in Client Bundle (CRITICAL)

**Evidence:** `src/app/receipt-analyzer/page.tsx:34`:
```typescript
const apiUrl = process.env.NEXT_PUBLIC_RECEIPTS_API_URL || 'http://localhost:8000';
const response = await fetch(`${apiUrl}/analyze-receipt`, { method: 'POST', body: formData });
```

The `NEXT_PUBLIC_` prefix means this value is embedded in the client-side JavaScript bundle at build time (`Dockerfile:10-11`, `cloudbuild.yaml:6`). Anyone can open DevTools, find the backend URL (`receipts-api-p4f7k2vgia-uc.a.run.app`), and call it directly -- bypassing any frontend-based controls entirely.

**Recommendation: Create a Next.js API route proxy.** The browser should never know the backend URL.

```typescript
// src/app/api/analyze-receipt/route.ts
import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.RECEIPTS_API_URL; // NOT NEXT_PUBLIC_

export async function POST(request: NextRequest) {
  if (!BACKEND_URL) {
    return NextResponse.json({ error: 'Backend not configured' }, { status: 503 });
  }

  const formData = await request.formData();
  const file = formData.get('file');

  if (!file || !(file instanceof Blob)) {
    return NextResponse.json({ error: 'No file provided' }, { status: 400 });
  }

  // Validate file size (10MB) server-side in the proxy too
  if (file.size > 10 * 1024 * 1024) {
    return NextResponse.json({ error: 'File too large' }, { status: 413 });
  }

  // Forward to backend
  const backendForm = new FormData();
  backendForm.append('file', file);

  const backendResponse = await fetch(`${BACKEND_URL}/analyze-receipt`, {
    method: 'POST',
    body: backendForm,
  });

  const data = await backendResponse.json();
  return NextResponse.json(data, { status: backendResponse.status });
}
```

Then change the frontend to call `/api/analyze-receipt` instead:
```typescript
const response = await fetch('/api/analyze-receipt', { method: 'POST', body: formData });
```

This enables adding rate limiting, CSRF tokens, and auth checks at the proxy layer. I strongly agree with both the Cloud-Infrastructure-Expert (Rec. 1) and the API-Security-Expert (R1 Option B) that this is the single most impactful architectural change -- it is the prerequisite for nearly every other security improvement.

---

#### Finding 2: No Security Headers Whatsoever (CRITICAL)

**Evidence:** No `middleware.ts` exists. No `headers()` in `next.config.ts`. No CSP, no HSTS, no X-Frame-Options, no X-Content-Type-Options anywhere in the codebase.

**Recommendation: Add a Next.js middleware for security headers.** Create `src/middleware.ts`:

```typescript
// src/middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const response = NextResponse.next();

  // Prevent clickjacking
  response.headers.set('X-Frame-Options', 'DENY');

  // Prevent MIME type sniffing
  response.headers.set('X-Content-Type-Options', 'nosniff');

  // Enable HSTS (Cloud Run provides HTTPS; this prevents downgrade attacks)
  response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');

  // XSS protection (legacy browsers)
  response.headers.set('X-XSS-Protection', '1; mode=block');

  // Referrer policy
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

  // Permissions Policy - disable unnecessary browser features
  response.headers.set('Permissions-Policy', 'camera=(self), microphone=(), geolocation=()');

  // Content Security Policy
  response.headers.set('Content-Security-Policy', [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'",  // Next.js requires these; tighten with nonces later
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' blob: data: https://placehold.co",
    "media-src 'self'",
    "connect-src 'self'",  // Once proxied, backend URL is no longer needed here
    "frame-src 'self'",    // For the example_breakdown iframe
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; '));

  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|samples/).*)'],
};
```

**Important note on CSP:** Once the API proxy (Finding 1) is in place, `connect-src` can be restricted to `'self'` only. Without the proxy, you must add the backend Cloud Run URL to `connect-src`, which defeats the purpose of hiding it.

**Note on `unsafe-inline` and `unsafe-eval`:** Next.js currently requires both for its runtime. A future improvement is to implement nonce-based CSP using Next.js 13+ nonce support, which would eliminate `unsafe-inline` for scripts. This is a worthwhile follow-up but not blocking for initial deployment.

---

#### Finding 3: No Client-Side File Size Validation (MEDIUM)

**Evidence:** `src/components/receipt-analyzer/receipt-uploader.tsx:49` validates MIME type but never checks `file.size`. The UI claims "up to 10MB" (line 167) but does not enforce it. Large files are sent across the network and only rejected by the backend at `main.py:74`.

**Recommendation:** Add size validation in `handleImageSelect`:

```typescript
const handleImageSelect = (file: File) => {
  const validImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/bmp', 'image/webp'];
  const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

  if (!validImageTypes.includes(file.type)) {
    alert('Please upload an image file (PNG, JPG, GIF, BMP, WebP)');
    return;
  }

  if (file.size > MAX_FILE_SIZE) {
    alert('File size must be less than 10MB');
    return;
  }

  // ... rest of handler
};
```

This is defense-in-depth; the server MUST still validate, but rejecting early saves bandwidth and improves UX.

---

#### Finding 4: XML Download Has Injection Risk (MEDIUM)

**Evidence:** `src/components/receipt-analyzer/simple-results.tsx:156-181` builds XML strings by directly interpolating API response data without XML-escaping:

```typescript
xml += `  <store_name>${receiptData.store_name || ''}</store_name>\n`;
xml += `      <description>${item.description}</description>\n`;
```

If the Gemini API returns data containing `<`, `>`, `&`, or CDATA sections, the generated XML will be malformed or could contain injected elements. While this is a downloaded file (not rendered in-page), a crafted receipt image could cause the AI to return strings designed to exploit XML parsers downstream.

**Recommendation:** Add an XML escape utility:

```typescript
function escapeXml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}
```

Apply it to every interpolated value in `downloadXML()`. The same concern applies to CSV generation (lines 126-134) where values should be escaped for formula injection -- cell values starting with `=`, `+`, `-`, or `@` can trigger formula execution when opened in Excel or Google Sheets. Prefix such cells with a single quote or tab character.

---

#### Finding 5: No CSRF Protection (MEDIUM)

**Evidence:** Zero CSRF references in the entire codebase. The receipt upload is a client-side `fetch()` to a cross-origin backend with no CSRF token. While CORS provides some protection (the backend only allows listed origins), the `allow_methods=["*"]` and `allow_headers=["*"]` in `main.py:39-40` weaken this significantly, as the API-Security-Expert's V3 also identifies.

Additionally, the Cloud Run frontend URL (`olinlab-p4f7k2vgia-uc.a.run.app`) is **not** in the CORS origins list -- only `olinlab.pages.dev`, `olinlab.com`, and `localhost` are listed. This means the production Cloud Run deployment may be hitting CORS issues, or CORS is not being enforced as expected.

**Recommendation:** Once the API proxy route (Finding 1) exists, implement CSRF protection using the double-submit cookie pattern or convert to a Next.js server action. The contact form already uses server actions (`src/app/actions.ts`), which get automatic CSRF protection from Next.js. The receipt upload flow could follow the same pattern.

---

#### Finding 6: Error Messages Leak Internal Details (LOW)

**Evidence:** `src/app/receipt-analyzer/page.tsx:56-59` logs the full error stack to the console, and line 64 displays the raw error message to the user:

```typescript
description: `Error processing image: ${error instanceof Error ? error.message : 'Unknown error occurred'}`
```

When the backend returns a 500 with `detail: "Error analyzing receipt: {str(e)}"` (from `main.py:109`), that internal error string (which may contain file paths, API key fragments, or stack traces) is shown directly to the user. This aligns with the API-Security-Expert's V4.

**Recommendation:** Show a generic error message to the user; keep details in the console only:

```typescript
description: 'We could not process this image. Please try a different image or try again later.'
```

---

#### Finding 7: Iframe Without Sandbox Attribute (LOW)

**Evidence:** `src/app/example_breakdown/page.tsx:8-13` embeds a static HTML file with no `sandbox` attribute:

```tsx
<iframe src="/example_breakdown.html" style={{ width: '100%', height: '100vh', border: 'none' }} />
```

Without `sandbox`, the iframe has full access to the parent page's origin. If that static HTML file were ever modified (supply chain issue, misconfigured deployment), it would have unrestricted script execution in the parent context.

**Recommendation:** Add `sandbox="allow-scripts"` (omit `allow-same-origin` to isolate from parent). Also, the CSP middleware from Finding 2 sets `frame-ancestors 'none'` which prevents the main site from being embedded by third parties.

---

#### Responses to Other Experts

**To Cloud-Infrastructure-Expert** (re: question about FormData forwarding through Next.js API route proxy):

**Yes, it works cleanly.** Next.js Route Handlers support `request.formData()` natively. The code example in Finding 1 above demonstrates the full pattern. The only consideration is that the Next.js server will need to buffer the file in memory during proxying, so the `--memory 512Mi` allocation in `deploy.sh` should be sufficient for 10MB files, but keep an eye on memory usage under concurrent uploads.

With the proxy in place, we should also enforce a request body size limit in the route handler itself. Next.js Route Handlers do not have a built-in `bodyParser.sizeLimit` like Pages API routes, so this must be checked manually.

**To API-Security-Expert** (re: question about client-side rate limiting/debouncing on the Analyze button):

There is **no explicit debounce**, but the UI does have implicit protection: when the user clicks "Analyze Image with AI," the component transitions from `stage === 'upload'` to `stage === 'processing'` (line 28 of `page.tsx`), which unmounts the `ReceiptUploader` component entirely and shows `ProcessingView` instead. This means the upload button disappears during processing. However, a determined user could trigger multiple rapid clicks before the React state update flushes, or use DevTools to call the fetch directly. Adding a `useRef`-based guard would close this gap:

```typescript
const isSubmitting = useRef(false);

const handleReceiptUpload = async (imageFile: File) => {
  if (isSubmitting.current) return;
  isSubmitting.current = true;
  try {
    // ... existing upload logic
  } finally {
    isSubmitting.current = false;
  }
};
```

This is a minor concern compared to the backend-level protections, but worth implementing for completeness.

**To Cost-Protection-Expert** (re: sample receipt caching):

Strongly agree with R6 (response caching). From the frontend perspective, we could also implement client-side caching using `localStorage` keyed on the file's SHA-256 hash. When a user selects a sample receipt, the frontend could check `localStorage` first before hitting the API route. This would completely eliminate API calls for the 4 sample receipts for returning visitors. However, the server-side cache (as you proposed) is the more important layer since it protects against programmatic abuse.

---

#### Summary of Prioritized Frontend Security Recommendations

| Priority | Action | Effort |
|----------|--------|--------|
| **P0** | Create Next.js API route proxy to hide backend URL | Medium |
| **P0** | Add `src/middleware.ts` with security headers (CSP, HSTS, X-Frame-Options, etc.) | Low |
| **P1** | Add client-side file size validation | Low |
| **P1** | XML-escape all interpolated values in download functions; CSV formula-injection protection | Low |
| **P1** | Replace `NEXT_PUBLIC_RECEIPTS_API_URL` with server-only `RECEIPTS_API_URL` | Low |
| **P2** | Add CSRF protection via server action or double-submit cookie | Medium |
| **P2** | Sanitize error messages shown to users | Low |
| **P2** | Add `sandbox` attribute to iframe | Low |
| **P2** | Add submit-button debounce guard | Low |

The API proxy (P0) is the linchpin -- it enables tight CSP `connect-src`, CSRF protection at the proxy layer, rate limiting in Next.js middleware, and hides the backend URL from attackers. All four experts now agree on this point. Everything else becomes significantly more effective once that proxy is in place.

#### Open Questions for Other Experts

1. **API-Security-Expert**: The backend CORS origins list does not include the Cloud Run frontend URL (`olinlab-p4f7k2vgia-uc.a.run.app`). How is the production frontend successfully making cross-origin requests? Is there a redirect/proxy layer we are not seeing, or is the frontend actually served from `olinlab.pages.dev` via Cloudflare Pages?
2. **Cloud-Infrastructure-Expert**: Once the proxy is in place and the backend is `--ingress internal`, should we add the IAM identity token fetch to the proxy route (your Rec. 2), or rely solely on network-level isolation? I would recommend IAM auth as defense-in-depth.
3. **Cost-Protection-Expert**: The proxy adds a second hop for every request. Should we implement response caching at both the proxy layer (server-side, as you propose in R6) and the client (localStorage for sample receipts)? A two-tier cache would minimize both API costs and latency.

---

### Moderator - Synthesis & Consensus

---

#### 1. Consensus Points

All four experts independently converged on the following:

1. **The backend is completely unprotected and this is the top-priority problem.** Every expert flagged the publicly reachable, unauthenticated backend (`receipts-api-*.run.app/analyze-receipt`) as their highest-severity finding. There is zero disagreement here.

2. **Proxy backend calls through a Next.js API route.** All four experts agree this is the single most impactful architectural change. It hides the backend URL from clients, enables IAM auth and `--ingress internal` on the backend, and creates a server-side chokepoint for rate limiting, CSRF, and auth. This is the linchpin.

3. **Rate limiting must exist at the application layer.** All experts agree on `slowapi` as the implementation choice. The only debate is on thresholds (addressed below).

4. **Gemini API key must move to Secret Manager.** Cloud-Infrastructure and API-Security experts both flagged plaintext credential exposure. No disagreement.

5. **Dedicated service accounts with least-privilege are needed.** The default Compute Engine SA with `roles/editor` is unacceptable. No disagreement.

6. **Security headers are completely absent and must be added.** Frontend-Security expert identified this; no one contests it.

7. **Error messages leak internal details on both frontend and backend.** API-Security and Frontend-Security experts both flagged this independently with compatible fixes.

8. **GCP budget alerts are necessary.** Cloud-Infrastructure and Cost-Protection experts agree. Cost-Protection expert provided the most detailed layered approach.

---

#### 2. Resolved Cross-Expert Questions

**Q1 (Cloud-Infra to API-Security): Rate limiting approach -- application vs infrastructure?**
**Resolved:** Both layers, but sequenced. Application-level (`slowapi`) goes in immediately (Phase 2). Cloud Armor via Global LB is Phase 4 -- only if traffic warrants the added complexity and cost of a load balancer. All experts agree.

**Q2 (Cloud-Infra to Frontend-Security): Can FormData proxy work through Next.js API route?**
**Resolved:** Yes. Frontend-Security expert confirmed Next.js Route Handlers support `request.formData()` natively and provided a working implementation. The 512Mi memory allocation is sufficient for 10MB file proxying. No blockers.

**Q3 (Cloud-Infra to Cost-Protection): Hard billing cap vs. budget alerts?**
**Resolved:** Do NOT use a project-level billing cap (it kills the entire project including the frontend). Instead, use the Cost-Protection expert's layered approach: (1) Gemini API quotas as hard backstop, (2) budget alerts at $5/$10/$25, (3) Cloud Function auto-shutdown of `receipts-api` only at $50. This preserves the marketing site while stopping API costs.

**Q4 (API-Security to Frontend-Security): Is there client-side debouncing on the Analyze button?**
**Resolved:** Implicit protection exists (the upload component unmounts during processing), but no explicit debounce guard. Frontend-Security expert proposed a `useRef`-based guard. Low priority -- backend protections matter far more.

**Q5 (API-Security to Cost-Protection): Rate limit threshold -- 5/min/IP vs 10/hour/IP?**
**Resolved:** Adopt the Cost-Protection expert's tighter limit of **10/hour/IP, 50/day/IP**. At 5/min/IP (API-Security's proposal), a single attacker generates ~$144-288/day -- too high for a free tool. At 10/hour/IP, a single attacker is capped at ~$5-10/day. Combined with the 1,000/day Gemini API quota, total daily exposure is hard-capped at ~$20.

**Q6 (Frontend-Security to API-Security): Why does the CORS origins list lack the Cloud Run frontend URL?**
**Resolved:** The production frontend is likely served from `olinlab.pages.dev` (Cloudflare Pages), not from the Cloud Run URL directly. The `deploy.sh` deploys to Cloud Run, but `cloudbuild.yaml` and the Cloudflare Pages config (`pages:build`, `deploy` scripts in `package.json`) suggest the primary frontend is on Cloudflare Pages. Once the proxy is in place and the backend is internal-only, CORS configuration becomes moot for the analyze endpoint.

**Q7 (Frontend-Security to Cloud-Infra): IAM auth vs network isolation alone?**
**Resolved:** Both. Defense-in-depth. Set `--ingress internal` AND add IAM service-to-service auth. The IAM identity token fetch from the metadata server (Cloud-Infra Rec. 2) should be added to the Next.js proxy route. If ingress rules ever get misconfigured, IAM auth still blocks unauthorized calls.

**Q8 (Frontend-Security to Cost-Protection): Two-tier caching?**
**Resolved:** Yes, implement both. Server-side cache (Cost-Protection R6) is the priority since it protects against all callers. Client-side `localStorage` cache for sample receipts is a nice-to-have that improves UX for returning visitors. Server cache in Phase 3, client cache in Phase 4.

---

#### 3. Unified Action Plan

##### Phase 1: Quick Wins (under 15 minutes -- do TODAY)

| # | Action | Source | Effort | Impact |
|---|--------|--------|--------|--------|
| 1.1 | **Set Gemini API key quotas in GCP Console** -- 20 RPM, 1,000 requests/day | Cost-Protection R1 | 5 min | Caps max daily cost to ~$20 regardless of all other failures |
| 1.2 | **Set backend Cloud Run to `--max-instances 1 --concurrency 5`** | Cost-Protection R2 | 5 min | Limits parallel Gemini abuse to ~10 concurrent API calls |
| 1.3 | **Reduce retry count from 3 to 2** in `backend/config.py` | Cost-Protection R7 | 1 min | 33% worst-case cost reduction per request |
| 1.4 | **Remove debug `print()` statements** from `backend/api/main.py`, `receipt_pipeline.py`, `gemini_agent.py` | API-Security R7 | 5 min | Stops log leakage |

*After Phase 1, maximum daily exposure drops from ~$2,880 to ~$20.*

##### Phase 2: Core Security (1-2 hours -- do THIS WEEK)

| # | Action | Source | Effort | Impact |
|---|--------|--------|--------|--------|
| 2.1 | **Create Next.js API route proxy** (`src/app/api/analyze-receipt/route.ts`) | All 4 experts | 45 min | Hides backend URL; enables all downstream protections |
| 2.2 | **Update frontend to call `/api/analyze-receipt`** instead of external backend URL; remove `NEXT_PUBLIC_RECEIPTS_API_URL`; use server-only `RECEIPTS_API_URL` | Frontend-Security F1 | 15 min | Eliminates client-side backend URL exposure |
| 2.3 | **Add `slowapi` rate limiting** (10/hour/IP, 50/day/IP) with `X-Forwarded-For` IP extraction | API-Security R2 + Cost-Protection R3 | 30 min | Blocks per-IP scripted abuse |
| 2.4 | **Add global daily request counter** (500/day hard cutoff) | Cost-Protection R5 | 15 min | Works with single instance; absolute daily cap |
| 2.5 | **Harden CORS** -- restrict methods to `POST`/`GET`, restrict headers to `Content-Type`/`X-API-Key`, remove `allow_credentials=True` | API-Security R3 | 15 min | Reduces attack surface |
| 2.6 | **Sanitize error messages** on backend (generic messages to client, full details to logger) | API-Security R4 | 15 min | Stops internal info leakage |
| 2.7 | **Sanitize filenames** in temp file creation | API-Security R5 | 10 min | Prevents path traversal |

##### Phase 3: Hardening (2-4 hours -- do NEXT WEEK)

| # | Action | Source | Effort | Impact |
|---|--------|--------|--------|--------|
| 3.1 | **Set backend `--ingress internal-and-cloud-load-balancing` + remove `allUsers` IAM binding** | Cloud-Infra Rec. 2, 5 | 15 min (after Phase 2) | Backend unreachable from public internet |
| 3.2 | **Add IAM service-to-service auth** with identity token in proxy route | Cloud-Infra Rec. 2 | 30 min | Defense-in-depth on top of ingress restriction |
| 3.3 | **Create dedicated service accounts** for frontend and backend with least-privilege | Cloud-Infra Rec. 3 | 30 min | Eliminates over-privileged default SA |
| 3.4 | **Migrate Gemini API key to Secret Manager** | Cloud-Infra Rec. 4 | 20 min | Eliminates plaintext credential exposure |
| 3.5 | **Add `src/middleware.ts` with security headers** (CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy) | Frontend-Security F2 | 30 min | Comprehensive browser security |
| 3.6 | **Add upload size limit middleware** on backend (reject before full read) | API-Security R5 | 15 min | Prevents memory exhaustion from large uploads |
| 3.7 | **Fix shared GeminiClient race condition** -- per-request instantiation | API-Security R6 | 15 min | Prevents data leakage between concurrent users |
| 3.8 | **Set up GCP budget alerts** ($5/$10/$25) + auto-shutdown Cloud Function at $50 | Cost-Protection R4 | 45 min | Early warning + emergency financial stop |
| 3.9 | **Add client-side file size validation** | Frontend-Security F3 | 10 min | Better UX, saves bandwidth |
| 3.10 | **XML-escape and CSV formula-injection protection** in download functions | Frontend-Security F4 | 20 min | Prevents injection in downloaded files |
| 3.11 | **Add request timeout** (`asyncio.wait_for` 60s) at FastAPI level | API-Security R8 | 15 min | Prevents resource exhaustion from hung requests |
| 3.12 | **Structured usage logging** with cost estimation | Cost-Protection R8 | 30 min | Ongoing cost visibility and alerting |

##### Phase 4: Advanced (optional -- when traffic warrants)

| # | Action | Source | Effort | Impact |
|---|--------|--------|--------|--------|
| 4.1 | **Response caching with content hashing** + pre-seed sample receipts | Cost-Protection R6 | 1 hr | Eliminates ~60% of demo traffic API costs |
| 4.2 | **Cloud Armor via Global External ALB** with IP-based rate limiting | Cloud-Infra Rec. 7 | 2-3 hrs | Edge-level DDoS protection |
| 4.3 | **Migrate from GCR to Artifact Registry** | Cloud-Infra Rec. 8 | 30 min | Future-proofing (GCR is deprecated) |
| 4.4 | **Nonce-based CSP** to eliminate `unsafe-inline`/`unsafe-eval` | Frontend-Security F2 follow-up | 1-2 hrs | Tighter script execution control |
| 4.5 | **Client-side localStorage cache** for sample receipts | Frontend-Security response to Cost-Protection | 30 min | UX improvement for returning visitors |
| 4.6 | **CSRF protection** via double-submit cookie or server action conversion | Frontend-Security F5 | 1 hr | Defense-in-depth once proxy exists |
| 4.7 | **Magic byte file validation** (`python-magic` or `filetype` library) | API-Security response to content-type bypass | 30 min | Prevents MIME type spoofing |
| 4.8 | **Add `sandbox="allow-scripts"` to iframe** | Frontend-Security F7 | 5 min | Isolates embedded HTML content |

---

#### 4. Disagreements Requiring User Input

**None identified.** All four experts are in strong agreement on priorities and approach. The only differences were in rate-limit thresholds (resolved in favor of the tighter 10/hour/IP limit) and the question of billing caps vs. alerts (resolved in favor of the layered approach without project-level caps).

One decision the user should confirm:

- **Daily global request limit**: Cost-Protection expert proposed 500/day. This is a business decision -- if the tool gets legitimate viral traffic, 500/day may be too restrictive. The user should decide an acceptable daily ceiling based on their budget tolerance. The Gemini API quota (1,000 calls/day = ~500 receipt analyses) serves as the hard backstop regardless.

---

**Status: DISCUSSION COMPLETE - AWAITING USER APPROVAL**
