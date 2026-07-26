import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { BottomNav } from './components/BottomNav';
import { CreateOrderScreen } from './components/CreateOrderScreen';
import { EditOrdersScreen } from './components/EditOrdersScreen';
import { InventoryScreen } from './components/InventoryScreen';
import { SupabaseConfigModal } from './components/SupabaseConfigModal';
import { AuthModal } from './components/AuthModal';
import { LoginPage } from './components/LoginPage';
import { getSavedSupabaseConfig, getSupabaseClient } from './lib/supabase';
import { SupabaseConfig } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<'create' | 'history' | 'inventory' | 'login'>('login');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const [configModalOpen, setConfigModalOpen] = useState<boolean>(false);
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);

  // Auth state
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  // Supabase config state
  const [supabaseConfig, setSupabaseConfig] = useState<SupabaseConfig>(getSavedSupabaseConfig());

  // Listen to Supabase session on mount
  useEffect(() => {
    const supabase = getSupabaseClient();
    if (supabase) {
      supabase.auth.getSession().then(({ data }) => {
        if (data.session?.user) {
          setUserEmail(data.session.user.email || 'nhanvien@shop.vn');
          setUserId(data.session.user.id);
        }
      });

      const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session?.user) {
          setUserEmail(session.user.email || 'nhanvien@shop.vn');
          setUserId(session.user.id);
        } else {
          setUserEmail(null);
          setUserId(null);
        }
      });

      return () => {
        authListener.subscription.unsubscribe();
      };
    } else {
      // Default fallback staff session for immediate testing
      setUserEmail('nhanvien.quay@shop.vn');
      setUserId('demo-staff-uid-123');
    }
  }, [supabaseConfig]);

  const handleConfigSaved = () => {
    setSupabaseConfig(getSavedSupabaseConfig());
  };

  const handleAuthSuccess = (email: string, uid: string) => {
    setUserEmail(email);
    setUserId(uid);
    setActiveTab('create');
  };

  const handleLogout = async () => {
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUserEmail(null);
    setUserId(null);
    setActiveTab('login');
  };

  return (
    <div className="min-h-screen text-[#1c1c2e] selection:bg-[#0a84ff]/15 selection:text-[#0a84ff] font-sans relative" style={{
      background: `
        radial-gradient(at 12% 18%, rgba(110,168,254,0.55) 0, transparent 52%),
        radial-gradient(at 88% 12%, rgba(251,123,162,0.42) 0, transparent 48%),
        radial-gradient(at 78% 82%, rgba(167,139,250,0.48) 0, transparent 55%),
        radial-gradient(at 15% 85%, rgba(52,211,153,0.35) 0, transparent 52%),
        linear-gradient(160deg,#eef2ff,#fdf2f8 60%,#eafff3)
      `
    }}>
      {/* Main App Layout */}
      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Top Header */}
        <Header
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          onOpenConfig={() => setConfigModalOpen(true)}
          onOpenAuth={() => setActiveTab('login')}
          userEmail={userEmail}
          onLogout={handleLogout}
          config={supabaseConfig}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
        />

        {/* Sidebar Drawer */}
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          onOpenConfig={() => setConfigModalOpen(true)}
          userEmail={userEmail}
          onLogout={handleLogout}
          onOpenAuth={() => setActiveTab('login')}
        />

        {/* Page Main Content Area */}
        <main className="flex-1 pt-20 px-4 md:px-6 max-w-7xl w-full mx-auto pb-20 sm:pb-24">
          {activeTab === 'create' && (
            <CreateOrderScreen
              userId={userId}
              onOpenAuth={() => setActiveTab('login')}
            />
          )}

          {activeTab === 'history' && (
            <EditOrdersScreen userId={userId} />
          )}

          {activeTab === 'inventory' && <InventoryScreen />}

          {activeTab === 'login' && (
            <LoginPage
              onAuthSuccess={handleAuthSuccess}
              onCancel={() => setActiveTab('create')}
            />
          )}
        </main>

        {/* Mobile / Tablet Bottom Navigation */}
        <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />

        {/* Permanent Version Tag in Bottom Left Corner */}
        <div className="fixed bottom-3 left-4 z-40 hidden sm:block pointer-events-none">
          <span className="text-[11px] font-mono font-medium text-[#1c1c2e]/40 bg-white/70 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/80 shadow-xs">
            v2.4.0 • Crystal Clear
          </span>
        </div>
      </div>

      {/* Modals */}
      <SupabaseConfigModal
        isOpen={configModalOpen}
        onClose={() => setConfigModalOpen(false)}
        onConfigSaved={handleConfigSaved}
      />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />
    </div>
  );
}
