import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    let authEventSeen = false;
    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (!active) return;
        authEventSeen = true;
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);

        // Create profile when user signs up
        if (event === 'SIGNED_IN' && session?.user) {
          setTimeout(() => {
            if (active) void ensureUserProfile(session.user);
          }, 0);
        }
      }
    );

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (!active || authEventSeen) return;
      if (error) { setLoading(false); return; }
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    }).catch(() => {
      if (active && !authEventSeen) setLoading(false);
    });

    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  const ensureUserProfile = async (user: User) => {
    try {
      // Check if profile already exists before inserting
      const { data: existing, error: lookupError } = await supabase
        .from('profiles')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (lookupError) return; // Never insert after a failed lookup.

      const { error } = existing ? { error: null } : await supabase
        .from('profiles')
        .insert([
          {
            user_id: user.id,
            name: user.user_metadata?.name || user.email?.split('@')[0] || 'Spiritual Seeker',
            preferred_language: 'hi',
            spiritual_level: 'beginner'
          }
        ]);

      if (error && error.code !== '23505') {
        console.error('Error creating profile:', error);
      }

      // Progress rows are server-owned (anti-spoofing): created via trusted RPC only
      const { error: journeyError } = await supabase.rpc('ensure_spiritual_journey');
      if (journeyError) {
        console.error('Error creating spiritual journey:', journeyError);
      }

    } catch (error) {
      console.error('Error creating profile:', error);
    }
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error('Could not sign out. Please try again.');
    }
  };

  const value = {
    user,
    session,
    loading,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};