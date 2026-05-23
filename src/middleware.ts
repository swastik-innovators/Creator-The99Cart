import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Extract token and role from cookies
  const userToken = request.cookies.get('auth_token')?.value;
  const userRole = request.cookies.get('user_role')?.value; // MASTER_ADMIN, SELLER, CUSTOMER

  const isAuthRoute = pathname.startsWith('/login') || pathname.startsWith('/register');
  const isDashboardRoute = pathname.startsWith('/dashboard') || pathname.startsWith('/onboarding');

  // If already logged in as SELLER or MASTER_ADMIN, send to Seller Dashboard
  if (userToken && (userRole === 'SELLER' || userRole === 'MASTER_ADMIN')) {
    if (isAuthRoute || pathname === '/') {
      const onboardingCompleted = request.cookies.get('onboarding_completed')?.value === 'true';
      if (userRole === 'SELLER' && !onboardingCompleted) {
        return NextResponse.redirect(new URL('/onboarding', request.url));
      }
      return NextResponse.redirect(new URL('/dashboard/seller', request.url));
    }
  }

  // Protect Seller Routes - only allow SELLER or MASTER_ADMIN
  if (isDashboardRoute) {
    if (!userToken || (userRole !== 'SELLER' && userRole !== 'MASTER_ADMIN')) {
      // Clear potential invalid cookies and redirect to login
      const response = NextResponse.redirect(new URL('/login', request.url));
      response.cookies.delete('auth_token');
      response.cookies.delete('user_role');
      response.cookies.delete('onboarding_completed');
      return response;
    }
    
    // Block seller dashboard access if onboarding is not completed
    const onboardingCompleted = request.cookies.get('onboarding_completed')?.value === 'true';
    if (pathname.startsWith('/dashboard') && userRole === 'SELLER' && !onboardingCompleted) {
      return NextResponse.redirect(new URL('/onboarding', request.url));
    }
  }

  // Direct root access to login page
  if (pathname === '/') {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/login',
    '/register',
    '/onboarding',
    '/',
  ],
};
