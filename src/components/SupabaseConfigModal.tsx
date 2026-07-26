import React, { useState } from 'react';
import { Database, Check, AlertCircle, X, Key, Globe } from 'lucide-react';
import { SupabaseConfig } from '../types';
import { saveSupabaseConfig, getSavedSupabaseConfig, isValidHttpUrl } from '../lib/supabase';

interface SupabaseConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfigSaved: () => void;
}

export const SupabaseConfigModal: React.FC<SupabaseConfigModalProps> = ({
  isOpen,
  onClose,
  onConfigSaved
}) => {
  const current = getSavedSupabaseConfig();
  const [url, setUrl] = useState(current.url);
  const [anonKey, setAnonKey] = useState(current.anonKey);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedUrl = url.trim();
    const trimmedKey = anonKey.trim();

    if (trimmedUrl && !isValidHttpUrl(trimmedUrl)) {
      setErrorMsg('Project URL phải là địa chỉ HTTP/HTTPS hợp lệ (ví dụ: https://xyz.supabase.co)');
      return;
    }

    const newConfig: SupabaseConfig = {
      url: trimmedUrl,
      anonKey: trimmedKey
    };
    saveSupabaseConfig(newConfig);
    setSavedSuccess(true);
    onConfigSaved();
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-md">
      <div className="liquid-glass-modal w-full max-w-lg rounded-3xl p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-full hover:bg-white/60 text-[#1c1c2e]/60 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-2xl bg-white/80 border border-white/95 text-[#1c1c2e]/80 flex items-center justify-center font-bold shadow-2xs">
            <Database className="w-5 h-5 text-[#1c1c2e]/80" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-[#1c1c2e]">Kết nối Supabase (Postgres)</h2>
            <p className="text-xs text-[#1c1c2e]/60 font-medium">
              Nhập thông tin Project URL & Anon Key từ Supabase Dashboard của bạn
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="p-3 bg-white/60 border border-white/90 rounded-2xl text-[#1c1c2e] text-xs mb-4 flex items-center gap-2 font-bold">
            <AlertCircle className="w-4 h-4 shrink-0 text-[#1c1c2e]/80" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="p-3.5 bg-white/50 border border-white/80 rounded-2xl text-[#1c1c2e]/80 text-xs mb-5 space-y-1 shadow-2xs">
          <div className="flex items-center gap-1.5 font-bold">
            <AlertCircle className="w-4 h-4 shrink-0 text-[#1c1c2e]/70" />
            <span>Chỉ dùng Anon Public Key</span>
          </div>
          <p className="text-[11px] font-medium text-[#1c1c2e]/60">
            Mọi quyền đọc/ghi sẽ đi qua Row Level Security (RLS). Tuyệt đối không dùng Service Role Key trong ứng dụng này.
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#1c1c2e]/70 mb-1.5 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-[#1c1c2e]/70" />
              <span>Project URL</span>
            </label>
            <input
              type="text"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://xyzcompany.supabase.co"
              className="w-full liquid-glass-input rounded-2xl px-3.5 py-2.5 text-xs text-[#1c1c2e] font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1c1c2e]/70 mb-1.5 flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-[#1c1c2e]/70" />
              <span>Anon Public Key</span>
            </label>
            <textarea
              required
              rows={3}
              value={anonKey}
              onChange={(e) => setAnonKey(e.target.value)}
              placeholder="eyJhY2NvdW50Ijo... (anon public key)"
              className="w-full liquid-glass-input rounded-2xl px-3.5 py-2 text-xs text-[#1c1c2e] font-mono resize-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-bold text-[#1c1c2e]/60 hover:bg-white/60 rounded-2xl transition-all"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 liquid-glass-button-primary text-xs font-bold flex items-center gap-2 cursor-pointer"
            >
              {savedSuccess ? (
                <>
                  <Check className="w-4 h-4 text-white" />
                  <span>Đã lưu!</span>
                </>
              ) : (
                <span>Lưu cấu hình</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
