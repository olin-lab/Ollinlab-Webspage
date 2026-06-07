import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.RECEIPTS_API_URL;
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

async function getIdentityToken(): Promise<string | null> {
  if (!BACKEND_URL) return null;

  // On Cloud Run, fetch an identity token from the metadata server
  // This authenticates the frontend service to call the backend service (IAM service-to-service auth)
  try {
    const tokenUrl = `http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/identity?audience=${BACKEND_URL}`;
    const tokenResponse = await fetch(tokenUrl, {
      headers: { 'Metadata-Flavor': 'Google' },
    });
    if (tokenResponse.ok) {
      return await tokenResponse.text();
    }
  } catch {
    // Not running on Cloud Run (local dev) — skip auth
  }
  return null;
}

export async function POST(request: NextRequest) {
  if (!BACKEND_URL) {
    return NextResponse.json(
      { error: 'Backend service not configured' },
      { status: 503 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file || !(file instanceof Blob)) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Validate file size server-side
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: 'File too large. Maximum size is 10MB.' },
        { status: 413 }
      );
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      return NextResponse.json(
        { error: 'File must be an image' },
        { status: 400 }
      );
    }

    // Get IAM identity token for service-to-service auth
    const identityToken = await getIdentityToken();

    // Forward to backend
    const backendForm = new FormData();
    backendForm.append('file', file);

    const headers: Record<string, string> = {};
    if (identityToken) {
      headers['Authorization'] = `Bearer ${identityToken}`;
    }

    const backendResponse = await fetch(`${BACKEND_URL}/analyze-receipt`, {
      method: 'POST',
      body: backendForm,
      headers,
    });

    const data = await backendResponse.json();

    if (!backendResponse.ok) {
      if (backendResponse.status === 429) {
        return NextResponse.json(
          { error: 'Daily limit reached for this service. Please come back tomorrow!' },
          { status: 429 }
        );
      }
      return NextResponse.json(
        { error: 'Failed to process receipt. Please try again.' },
        { status: 502 }
      );
    }

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: 'An unexpected error occurred. Please try again.' },
      { status: 500 }
    );
  }
}
