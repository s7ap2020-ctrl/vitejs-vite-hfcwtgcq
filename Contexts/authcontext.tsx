'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { supabase, UserRole } from '@/lib/supabase';
import { AuthUser, getCurrentUser } from '@/lib/auth';

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  signOut: () => Promise<void>;
  guestLogin: (role: UserRole) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DEMO_USER: Record<UserRole, AuthUser> = {
  CLIENT: {
    id: 'guest-client',
    email: 'client@demo.local',
    full_name: 'عميل تجريبي',
    role: 'CLIENT'
  },
  PROVIDER: {
    id: 'guest-provider',
    email: 'provider@demo.local',
    full_name: 'مقدم خدمة تجريبي',
    role: 'PROVIDER'
  },
  PLATFORM: {
    id: 'guest-platform',
    email: 'admin@demo.local',
    full_name: 'مدير المنصة التجريبي',
    role: 'PLATFORM'
  }
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const currentUser = await getCurrentUser();
        setUser(currentUser);
      } catch (error) {
        const demoUser = localStorage.getItem('demoUser');
        if (demoUser) {
          setUser(JSON.parse(demoUser));
        }
      } finally {
        setLoading(false);
      }
    };

    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      (async () => {
        try {
          const currentUser = await getCurrentUser();
          setUser(currentUser);
          localStorage.removeItem('demoUser');
        } catch (error) {
          const demoUser = localStorage.getItem('demoUser');
          if (demoUser) {
            setUser(JSON.parse(demoUser));
          }
        }
      })();
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
    } catch (error) {
      // Ignore errors for demo users
    }
    localStorage.removeItem('demoUser');
    setUser(null);
  };

  const handleGuestLogin = (role: UserRole) => {
    const demoUser = DEMO_USER[role];
    localStorage.setItem('demoUser', JSON.stringify(demoUser));
    setUser(demoUser);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signOut: handleSignOut, guestLogin: handleGuestLogin }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}