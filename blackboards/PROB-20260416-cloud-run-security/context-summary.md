# Context Summary: Securing Olinlab Cloud Run Services

## Architecture

Two Cloud Run services deployed in `us-central1` on project `testproject-486322`:

1. **Frontend** (`olinlab`): Next.js app at `olinlab-p4f7k2vgia-uc.a.run.app`
   - Deployed with `--allow-unauthenticated`
   - Max 10 instances, 512Mi memory, 1 CPU
   - Serves receipt analyzer UI at `/receipt-analyzer`

2. **Backend** (`receipts-api`): FastAPI at `receipts-api-p4f7k2vgia-uc.a.run.app`
   - Deployed separately (likely also `--allow-unauthenticated`)
   - Endpoint: `POST /analyze-receipt` - accepts image, calls Gemini 2.5 Flash API
   - No authentication, no rate limiting

## Key Files

- `backend/api/main.py` - FastAPI app, CORS config, analyze-receipt endpoint
- `src/app/receipt-analyzer/page.tsx` - Frontend page, calls backend API directly from browser
- `src/components/receipt-analyzer/receipt-uploader.tsx` - File upload component
- `deploy.sh` - Cloud Run deployment script
- `Dockerfile` - Frontend container build
- `backend/config.py` - Backend config with API keys
- `backend/services/gemini_agent.py` - Gemini API client
- `next.config.ts` - Next.js configuration

## Initial Security Observations

1. **CORS allows wildcard methods/headers**: `allow_methods=["*"]`, `allow_headers=["*"]`
2. **No rate limiting** on any endpoint
3. **Backend directly accessible** - anyone can POST to `receipts-api-*.run.app/analyze-receipt` without going through frontend
4. **Error messages leak details**: `detail=f"Error analyzing receipt: {str(e)}"`
5. **Debug prints in production**: `print("###...###")` and `print(temp_file_path)`
6. **No CSRF protection** on the API
7. **Frontend calls backend from browser** (client-side fetch), exposing backend URL
8. **10MB file upload limit** only enforced server-side, no client enforcement beyond file type
9. **CORS origins list**: includes localhost, Cloudflare Pages, custom domain — but NOT the Cloud Run URL itself
10. **`--allow-unauthenticated`** on both services

## WARNING TO ALL AGENTS

This context-summary is a STARTING POINT, not complete context.
You MUST independently explore using grep/glob to find:
- Code that CALLS the functions mentioned here
- Code that INVOKES the skills/commands mentioned here
- Entry points and full execution paths
- Files in src/ and backend/ that relate to security but weren't listed

DO NOT limit your investigation to these files.
