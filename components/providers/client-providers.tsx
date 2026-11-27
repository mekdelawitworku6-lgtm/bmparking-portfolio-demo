"use client";

import { AuthProvider } from "@/app/context/auth-context";
import { SystemLivenessWrapper } from "@/components/auth/system-liveness-wrapper";
import { Toaster } from "sonner";
import { useEffect } from "react";


function ServiceWorkerRegistration() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Registration failed silently
      });
    }
  }, []);
  return null;
}

export function ClientProviders({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <ServiceWorkerRegistration />
      <SystemLivenessWrapper>
        <Toaster position="top-right" richColors closeButton />
        {children}
      </SystemLivenessWrapper>
    </AuthProvider>
  );
}
