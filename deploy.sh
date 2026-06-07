#!/bin/bash
set -e

# Configuration
PROJECT_ID="ollinlab"
REGION="us-west1"
SERVICE_NAME="ollinlab-webpage"
# BACKEND_SERVICE_NAME="receipts-api"
IMAGE_NAME="us-west1-docker.pkg.dev/${PROJECT_ID}/ollinlab-webpage-repo/${SERVICE_NAME}"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  Deploying ${SERVICE_NAME} to Cloud Run${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""

if ! command -v gcloud &> /dev/null; then
    echo -e "${RED}Error: gcloud CLI is not installed${NC}"
    exit 1
fi

echo -e "${GREEN}Project:${NC} ${PROJECT_ID}"
echo -e "${GREEN}Region:${NC} ${REGION}"
echo -e "${GREEN}Service:${NC} ${SERVICE_NAME}"
echo ""

# ═══════════════════════════════════════════════════════════════════════════════
# ONE-TIME SETUP (safe to re-run)
# ═══════════════════════════════════════════════════════════════════════════════

echo -e "${YELLOW}Ensuring Artifact Registry repository exists...${NC}"
if ! gcloud artifacts repositories describe ollinlab-webpage-repo --location="${REGION}" --project="${PROJECT_ID}" >/dev/null 2>&1; then
    gcloud artifacts repositories create ollinlab-webpage-repo \
        --repository-format=docker \
        --location="${REGION}" \
        --description="Docker repository for ollinlab-webpage" \
        --project="${PROJECT_ID}"
    echo -e "${GREEN}Created repository: ollinlab-webpage-repo${NC}"
fi

CBA="402989873041@cloudbuild.gserviceaccount.com"
COMPUTE_SA="402989873041-compute@developer.gserviceaccount.com"
CLOUDBUILD_AGENT="service-402989873041@gcp-sa-cloudbuild.iam.gserviceaccount.com"

echo -e "${YELLOW}Ensuring IAM permissions are set...${NC}"

gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
    --member="serviceAccount:${CBA}" \
    --role="roles/cloudbuild.builds.builder" --condition=None >/dev/null 2>&1 || true

gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
    --member="serviceAccount:${CBA}" \
    --role="roles/editor" --condition=None >/dev/null 2>&1 || true

gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
    --member="serviceAccount:${CBA}" \
    --role="roles/storage.admin" --condition=None >/dev/null 2>&1 || true

gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
    --member="serviceAccount:${CBA}" \
    --role="roles/artifactregistry.writer" --condition=None >/dev/null 2>&1 || true

gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
    --member="serviceAccount:${COMPUTE_SA}" \
    --role="roles/storage.objectViewer" --condition=None >/dev/null 2>&1 || true

gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
    --member="serviceAccount:${COMPUTE_SA}" \
    --role="roles/logging.logWriter" --condition=None >/dev/null 2>&1 || true

gcloud artifacts repositories add-iam-policy-binding ollinlab-webpage-repo \
    --location="${REGION}" \
    --member="serviceAccount:${CBA}" \
    --role="roles/artifactregistry.repoAdmin" --project="${PROJECT_ID}" >/dev/null 2>&1 || true

gcloud artifacts repositories add-iam-policy-binding ollinlab-webpage-repo \
    --location="${REGION}" \
    --member="serviceAccount:${COMPUTE_SA}" \
    --role="roles/artifactregistry.reader" --project="${PROJECT_ID}" >/dev/null 2>&1 || true

gcloud artifacts repositories add-iam-policy-binding ollinlab-webpage-repo \
    --location="${REGION}" \
    --member="serviceAccount:${CLOUDBUILD_AGENT}" \
    --role="roles/artifactregistry.reader" --project="${PROJECT_ID}" >/dev/null 2>&1 || true

echo -e "${GREEN}Permissions OK${NC}"
echo ""

# ═══════════════════════════════════════════════════════════════════════════════
# BACKEND LOOKUP (disabled — standalone webpage)
# ═══════════════════════════════════════════════════════════════════════════════

# # Get the backend API URL from Cloud Run
# echo -e "${YELLOW}Looking up backend service URL...${NC}"
# RECEIPTS_API_URL=$(gcloud run services describe "${BACKEND_SERVICE_NAME}" \
#   --region "${REGION}" \
#   --project "${PROJECT_ID}" \
#   --platform managed \
#   --format='value(status.url)' 2>/dev/null || echo "")
#
# if [ -z "$RECEIPTS_API_URL" ]; then
#     echo -e "${RED}Error: Backend service '${BACKEND_SERVICE_NAME}' not found.${NC}"
#     echo -e "${YELLOW}Deploy the backend first: cd ~/Workspaces/Personal/Active/Receipts && ./deploy.sh${NC}"
#     exit 1
# fi
#
# echo -e "${GREEN}Backend URL:${NC} ${RECEIPTS_API_URL}"
# echo ""

# ═══════════════════════════════════════════════════════════════════════════════
# BUILD & DEPLOY
# ═══════════════════════════════════════════════════════════════════════════════

# Enable required APIs
echo -e "${YELLOW}Ensuring required APIs are enabled...${NC}"
gcloud services enable cloudbuild.googleapis.com run.googleapis.com containerregistry.googleapis.com --project "${PROJECT_ID}"

# Build image
echo -e "${YELLOW}[1/2] Building image...${NC}"
gcloud builds submit \
  --config=cloudbuild.yaml \
  --region "${REGION}" \
  --project "${PROJECT_ID}"

# Deploy to Cloud Run
echo -e "${YELLOW}[2/2] Deploying to Cloud Run...${NC}"
gcloud run deploy "${SERVICE_NAME}" \
  --image "${IMAGE_NAME}:latest" \
  --region "${REGION}" \
  --project "${PROJECT_ID}" \
  --platform managed \
  --allow-unauthenticated \
  --min-instances 0 \
  --max-instances 5 \
  --memory 512Mi \
  --cpu 1 \
  --port 8080 \
  --timeout=60

echo ""
echo -e "${YELLOW}[2b/2] Making service public (unauthenticated)...${NC}"
gcloud run services add-iam-policy-binding "${SERVICE_NAME}" \
  --region "${REGION}" \
  --project "${PROJECT_ID}" \
  --member="allUsers" \
  --role="roles/run.invoker" \
  --platform managed || true

echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  Deployment complete!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo -e "Service URL:"
gcloud run services describe "${SERVICE_NAME}" \
  --region "${REGION}" \
  --project "${PROJECT_ID}" \
  --platform managed \
  --format='value(status.url)'
echo ""
# echo -e "${YELLOW}Next step: update your frontend env var:${NC}"
# echo -e "  RECEIPTS_API_URL=${RECEIPTS_API_URL}"
echo ""
