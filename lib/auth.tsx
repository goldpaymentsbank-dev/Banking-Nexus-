'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { insforge } from './insforge';
import type { UserSchema } from '@insforge/shared-schemas';

interface AuthContextType {
  user: UserSchema | null;
  loading: boolean;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({ 
  user: null, 
  loading: true,
  refresh: async () => {}
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserSchema | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = React.useCallback(async () => {
    try {
      const { data, error } = await insforge.auth.getCurrentUser();
      if (error) {
        console.error('Error fetching user:', error);
        setUser(null);
      } else {
        setUser(data?.user || null);
      }
    } catch (err) {
      console.error('Unexpected error fetching user:', err);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    
    const initAuth = async () => {
      if (isMounted) {
        await fetchUser();
      }
    };

    initAuth();

    return () => {
      isMounted = false;
    };
  }, [fetchUser]);

  return (
    <AuthContext.Provider value={{ user, loading, refresh: fetchUser }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
