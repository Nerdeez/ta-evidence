import { auth } from '@ta/auth/next';
import { getPublicOrigin } from '@ta/workspace';
import { toNextJsHandler } from 'better-auth/next-js';

const handler = toNextJsHandler(auth);
export const GET = handler.GET;

function isSignOut(request: Request): boolean {
  return new URL(request.url).pathname === '/api/auth/sign-out';
}

function allowStrategiesOrigin(request: Request, headers: Headers): boolean {
  headers.append('Vary', 'Origin');
  const origin = request.headers.get('Origin');
  if (!origin || origin !== getPublicOrigin('SITE')) {
    return false;
  }
  headers.set('Access-Control-Allow-Origin', origin);
  headers.set('Access-Control-Allow-Credentials', 'true');
  return true;
}

// The shared site header signs out through IAM. Other auth endpoints do not need CORS.
export function OPTIONS(request: Request): Response {
  const headers = new Headers();
  if (
    !isSignOut(request) ||
    request.headers.get('Access-Control-Request-Method') !== 'POST' ||
    !allowStrategiesOrigin(request, headers)
  ) {
    return new Response(null, { status: 403, headers });
  }
  headers.set('Access-Control-Allow-Methods', 'POST');
  headers.set('Access-Control-Allow-Headers', 'Content-Type');
  return new Response(null, { status: 204, headers });
}

export async function POST(request: Request): Promise<Response> {
  const response = await handler.POST(request);
  if (isSignOut(request)) {
    allowStrategiesOrigin(request, response.headers);
  }
  return response;
}
