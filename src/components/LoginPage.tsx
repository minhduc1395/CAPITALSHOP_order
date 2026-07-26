import React, { useState } from 'react';
import { Lock, User, CheckCircle2, AlertCircle, ShieldCheck, ArrowRight } from 'lucide-react';
import { getSupabaseClient } from '../lib/supabase';

interface LoginPageProps {
  onAuthSuccess: (email: string, userId: string) => void;
  onCancel?: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onAuthSuccess }) => {
  const [usernameId, setUsernameId] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    const cleanId = usernameId.trim().toLowerCase();
    const cleanPass = password.trim();

    // Check custom credentials: id: admin, pas: 0204
    if (cleanId === 'admin' && cleanPass === '0204') {
      setTimeout(() => {
        setSuccessMsg('Đăng nhập Quản trị viên thành công!');
        setTimeout(() => {
          onAuthSuccess('admin@capital.vn', 'admin-user-0204');
          setLoading(false);
        }, 400);
      }, 300);
      return;
    }

    // Try Supabase auth if user entered an email address or other credential
    const supabase = getSupabaseClient();
    if (supabase && cleanId.includes('@')) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanId,
          password: cleanPass,
        });
        if (error) {
          setErrorMsg(error.message || 'ID hoặc mật khẩu không chính xác');
        } else if (data.user) {
          onAuthSuccess(data.user.email || cleanId, data.user.id);
        }
      } catch (err: any) {
        setErrorMsg('Tên đăng nhập hoặc mật khẩu không chính xác');
      } finally {
        setLoading(false);
      }
      return;
    }

    // Failure if not matching admin/0204 and not a valid Supabase email
    setTimeout(() => {
      setErrorMsg('Tên đăng nhập hoặc mật khẩu không chính xác');
      setLoading(false);
    }, 400);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md liquid-glass-card p-6 sm:p-8 rounded-3xl relative shadow-[0_16px_40px_rgba(0,0,0,0.08)] border border-white/90">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-white/80 backdrop-blur-xl border border-white/95 text-[#0a84ff] mx-auto flex items-center justify-center mb-3 font-bold text-xl shadow-md">
            <ShieldCheck className="w-7 h-7 text-[#0a84ff]" />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#1c1c2e] uppercase tracking-wide">
            Đăng Nhập Hệ Thống
          </h1>
          <p className="text-xs sm:text-[13px] text-[#1c1c2e]/60 font-medium mt-1">
            CAPITAL SHOP • Quản lý bán hàng & Kho hàng
          </p>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="mb-5 p-3.5 bg-rose-500/10 backdrop-blur-md border border-rose-300/80 rounded-2xl text-rose-950 text-xs flex items-center gap-2.5 font-medium animate-in fade-in">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Success Alert */}
        {successMsg && (
          <div className="mb-5 p-3.5 bg-emerald-500/15 backdrop-blur-md border border-emerald-300/80 rounded-2xl text-emerald-950 text-xs flex items-center gap-2.5 font-medium animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Username / ID field */}
          <div>
            <label className="block text-xs font-bold text-[#1c1c2e]/70 mb-1.5 uppercase tracking-wider">
              Tên đăng nhập / ID
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#1c1c2e]/45 absolute left-3.5 top-3 z-10" />
              <input
                type="text"
                required
                value={usernameId}
                onChange={(e) => setUsernameId(e.target.value)}
                placeholder="Nhập tên đăng nhập hoặc ID"
                className="w-full liquid-glass-input pl-10 pr-3.5 py-2.5 rounded-2xl text-xs sm:text-sm text-[#1c1c2e] font-medium"
                autoCapitalize="none"
              />
            </div>
          </div>

          {/* Password field */}
          <div>
            <label className="block text-xs font-bold text-[#1c1c2e]/70 mb-1.5 uppercase tracking-wider">
              Mật khẩu
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#1c1c2e]/45 absolute left-3.5 top-3 z-10" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Nhập mật khẩu"
                className="w-full liquid-glass-input pl-10 pr-3.5 py-2.5 rounded-2xl text-xs sm:text-sm text-[#1c1c2e] font-medium"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 sm:py-3.5 mt-2 liquid-glass-button-primary text-xs sm:text-sm font-bold flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-50 cursor-pointer shadow-sm"
          >
            {loading ? (
              <span>Đang kiểm tra...</span>
            ) : (
              <>
                <span>Đăng nhập hệ thống</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
