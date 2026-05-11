"use client";

import { Authenticated, Unauthenticated, AuthLoading } from "convex/react";
import { useAuth } from "@clerk/nextjs";
import { AuthLayout } from "../layouts/auth-layout";
import { SignInView } from "../views/sign-in-view";

export const AuthGuard = ({ children }: { children: React.ReactNode }) => {
  const { userId, isLoaded } = useAuth();

  return (
    <>
      <AuthLoading>
        <AuthLayout>
          <p>Loading...</p>
        </AuthLayout>
      </AuthLoading>
      <Authenticated>
        {children}
      </Authenticated>
      <Unauthenticated>
        <AuthLayout>
          {isLoaded && userId ? (
            <div className="flex flex-col items-center justify-center space-y-4 p-8 text-center bg-card border rounded-xl shadow-sm max-w-md mx-auto">
              <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
              </div>
              <h2 className="text-lg font-semibold text-foreground">Backend Auth Configuration Missing</h2>
              <p className="text-sm text-muted-foreground flex-1">
                You are signed in with Google, but the database connection failed (404 Token Error). 
                <br /><br />
                To fix this, you need to open your Clerk Dashboard and create a <b>JWT Template</b> named <code>convex</code>. 
              </p>
            </div>
          ) : (
            <SignInView />
          )}
        </AuthLayout>
      </Unauthenticated>
    </>
  );
};
