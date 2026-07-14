import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { LoginView } from '../pages/LoginView';
import { Loader2 } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session) {
      // Hydrate state from Supabase once logged in
      useAppStore.getState().fetchMembers();
    }
  }, [session]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg)] text-brand-blue">
        <Loader2 size={40} className="animate-spin" />
      </div>
    );
  }

  if (!session) {
    return <LoginView />;
  }

  return <>{children}</>;
}
