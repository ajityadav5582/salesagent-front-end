'use client';

import { ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AppSidebar } from '@/components/layout/AppSidebar';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2 } from 'lucide-react';

interface PortalLayoutProps {
  children: ReactNode;
  role: 'merchant' | 'admin';
}

export function PortalLayout({ children, role }: PortalLayoutProps) {
  const router = useRouter();
  const { loading, isAuthenticated, isMerchant, isAdmin } = useAuth();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push('/login');
    }
  }, [loading, isAuthenticated, router]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  if (role === 'merchant' && !isMerchant) {
    router.push('/admin/dashboard');
    return null;
  }

  if (role === 'admin' && !isAdmin) {
    router.push('/merchant/dashboard');
    return null;
  }

  return (
    <div className="flex h-screen">
      <AppSidebar role={role} />
      <main className="flex-1 overflow-auto bg-muted/30">
        <div className="container mx-auto p-6">{children}</div>
      </main>
    </div>
  );
}
