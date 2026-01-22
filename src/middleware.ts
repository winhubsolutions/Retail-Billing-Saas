import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyJWT } from '@/lib/jwt';
import { canAccessRoute, Role } from '@/lib/permissions';

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Define public paths
  // Note: /api/auth includes login and register
  const isPublicPath = 
    path === '/login' || 
    path === '/register' || 
    path === '/' || 
    path.startsWith('/api/auth') ||
    path === '/api/saas-admin/plans';

  const token = request.cookies.get('token')?.value;
  const decoded = token ? await verifyJWT(token) : null;

  // If user is logged in and tries to access login/register, redirect to dashboard
  if (decoded && (path === '/login' || path === '/register')) {
     return NextResponse.redirect(new URL('/dashboard', request.nextUrl));
  }

  // If path is protected and user is not logged in
  if (!isPublicPath && !decoded) {
    // If it's an API route, return 401 JSON
    if (path.startsWith('/api/')) {
       return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    // If it's a page, redirect to login
    return NextResponse.redirect(new URL('/login', request.nextUrl));
  }

  // Role-Based Access Control
  if (decoded) {
    const role = decoded.role as Role;
    
    // Use the centralized canAccessRoute function
    if (!canAccessRoute(role, path)) {
        console.warn(`Middleware: Access Denied for role ${role} to ${path}`);
        return NextResponse.redirect(new URL('/dashboard', request.nextUrl));
    }

     const requestHeaders = new Headers(request.headers);
     requestHeaders.set('x-user-id', decoded.sub as string);
     requestHeaders.set('x-business-id', decoded.businessId as string);
     return NextResponse.next({
       request: {
         headers: requestHeaders,
       },
     });
  }

  return NextResponse.next();
}

// See "Matching Paths" below to learn more
export const config = {
  matcher: [
    '/dashboard/:path*',
    '/login',
    '/register',
    '/api/:path*',
  ],
};
