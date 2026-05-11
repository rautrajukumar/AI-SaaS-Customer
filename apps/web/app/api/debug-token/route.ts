import { auth } from '@clerk/nextjs/server';

export async function GET() {
  const authObject = await auth();
  try {
    const token = await authObject.getToken({ template: 'convex' });
    if (!token) return new Response(JSON.stringify({ error: "No token returned" }));
    
    // Decode JWT payload (without verification, just to inspect `iss` and `aud`)
    const base64Url = token.split('.')[1];
    if (!base64Url) return new Response(JSON.stringify({ error: "Invalid token format" }));
    
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    
    return new Response(jsonPayload, {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err: unknown) {
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : String(err) }));
  }
}
