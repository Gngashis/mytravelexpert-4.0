import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Sparkles, ArrowRight, LogOut, Eye, Layers, Palette, Package } from 'lucide-react';
import { useCms } from '../cms/CmsContext';
import { SITE_DOMAIN } from '../config/site';

export const AdminPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, authChecked, login, logout, setEditMode, setPreviewMode, hasDraftChanges } = useCms();
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  React.useEffect(() => {
    document.title = 'Administrator Studio | MyTravelExpert';
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res = await login(password);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || 'Authentication failed.');
      return;
    }
    setPassword('');
    navigate('/');
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#0E1318] text-[#F4F0E8] flex items-center justify-center">
        <span className="font-mono-tech text-xs uppercase tracking-[0.24em] text-[#B88B4A]">
          Verifying Administrator Session…
        </span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0E1318] text-[#F4F0E8] flex items-center justify-center px-5 py-24">
        <div className="w-full max-w-md rounded-3xl border border-[#B88B4A]/35 bg-[#131B22] p-8 sm:p-10 shadow-2xl space-y-6">
          <div className="flex items-center gap-3 text-[#B88B4A]">
            <Lock className="w-5 h-5" />
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.22em]">
              MyTravelExpert · Live Studio
            </span>
          </div>

          <div className="space-y-2">
            <h1 className="font-serif-display text-3xl sm:text-4xl font-light text-[#F4F0E8]">
              Administrator Access
            </h1>
            <p className="text-sm text-[#F4F0E8]/70 leading-relaxed">
              Sign in to edit text, media, sections, pricing, and styling directly on{' '}
              <span className="text-[#E9D7B7]">{SITE_DOMAIN}</span> and publish to GitHub.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="admin-password"
                className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#F4F0E8]/75"
              >
                Administrator Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter administrator password"
                className="w-full px-4 py-3 rounded-xl bg-[#0E1318] border border-[#F4F0E8]/20 text-[#F4F0E8] placeholder:text-[#F4F0E8]/35 focus:outline-none focus:border-[#B88B4A]"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="px-4 py-3 rounded-xl bg-[#C85A32]/15 border border-[#C85A32]/50 text-sm text-[#F4F0E8]"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-5 rounded-full bg-[#C85A32] hover:bg-[#b54e29] disabled:opacity-60 text-[#F4F0E8] font-mono-tech text-xs uppercase tracking-[0.18em] font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <span>{submitting ? 'Authenticating…' : 'Enter Live Website Editor'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0E1318] text-[#F4F0E8] px-5 py-28">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F4F0E8]/15 pb-6">
          <div>
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#B88B4A]">
              Authenticated · Live Visual Editor
            </span>
            <h1 className="font-serif-display text-4xl font-light mt-1">
              MyTravelExpert Studio
            </h1>
          </div>
          <button
            type="button"
            onClick={() => logout()}
            className="px-4 py-2 rounded-full border border-[#F4F0E8]/20 hover:border-[#C85A32] text-xs font-mono-tech uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>

        {hasDraftChanges && (
          <div className="p-4 rounded-2xl bg-[#B88B4A]/15 border border-[#B88B4A]/40 text-sm text-[#E9D7B7]">
            You have unpublished draft changes saved locally. Open the Visual Editor to preview or publish them to GitHub.
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <button
            type="button"
            onClick={() => {
              setPreviewMode(false);
              setEditMode(true);
              navigate('/');
            }}
            className="text-left p-6 rounded-2xl bg-[#131B22] border border-[#B88B4A]/35 hover:border-[#B88B4A] transition space-y-3 cursor-pointer"
          >
            <Sparkles className="w-6 h-6 text-[#B88B4A]" />
            <h2 className="font-serif-display text-2xl">Edit Live Homepage</h2>
            <p className="text-sm text-[#F4F0E8]/70">
              Click any heading, description, image, video, or button directly on the live site to edit it.
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              setEditMode(false);
              setPreviewMode(true);
              navigate('/');
            }}
            className="text-left p-6 rounded-2xl bg-[#131B22] border border-[#F4F0E8]/15 hover:border-[#B88B4A] transition space-y-3 cursor-pointer"
          >
            <Eye className="w-6 h-6 text-[#B88B4A]" />
            <h2 className="font-serif-display text-2xl">Preview Draft Changes</h2>
            <p className="text-sm text-[#F4F0E8]/70">
              Inspect the website exactly as ordinary visitors will see it before publishing to GitHub.
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              setPreviewMode(false);
              setEditMode(true);
              navigate('/packages');
            }}
            className="text-left p-6 rounded-2xl bg-[#131B22] border border-[#F4F0E8]/15 hover:border-[#B88B4A] transition space-y-3 cursor-pointer"
          >
            <Package className="w-6 h-6 text-[#B88B4A]" />
            <h2 className="font-serif-display text-2xl">Edit Packages &amp; Pricing</h2>
            <p className="text-sm text-[#F4F0E8]/70">
              Manage tour packages, destinations, hotels, fleet rates, and itineraries.
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              setPreviewMode(false);
              setEditMode(true);
              navigate('/destinations');
            }}
            className="text-left p-6 rounded-2xl bg-[#131B22] border border-[#F4F0E8]/15 hover:border-[#B88B4A] transition space-y-3 cursor-pointer"
          >
            <div className="flex items-center gap-2 text-[#B88B4A]">
              <Layers className="w-5 h-5" />
              <Palette className="w-5 h-5" />
            </div>
            <h2 className="font-serif-display text-2xl">Sections, Theme &amp; Effects</h2>
            <p className="text-sm text-[#F4F0E8]/70">
              Reorder or add sections, customize colors &amp; typography, and tune cinematic effects.
            </p>
          </button>
        </div>
      </div>
    </div>
  );
};
