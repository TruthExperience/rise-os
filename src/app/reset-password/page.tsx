"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const supabase = createClient();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    if (password !== confirm) {
      setError("The passwords do not match.");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    setMessage("Password updated. You can now sign in with your new password.");
    setPassword("");
    setConfirm("");
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-rise-black px-6">
      <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-white/5 p-8">
        <h1 className="text-xl font-bold text-white mb-2">Choose a new password</h1>
        <p className="text-sm text-white/40 mb-6">
          Enter a new password for your account. Use at least 6 characters.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="New password"
            required
            minLength={6}
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-white/30 outline-none focus:border-rise-red transition-colors"
          />
          <input
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Confirm new password"
            required
            minLength={6}
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-white/30 outline-none focus:border-rise-red transition-colors"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-rise-red hover:opacity-90 disabled:opacity-50 transition-opacity px-6 py-3 text-white font-semibold text-sm"
          >
            {loading ? "Saving..." : "Update password"}
          </button>
        </form>

        {error && <p className="text-xs text-rise-red text-center mt-4">{error}</p>}
        {message && <p className="text-xs text-green-400 text-center mt-4">{message}</p>}

        <Link
          href="/login"
          className="w-full text-xs text-white/40 hover:text-white/60 text-center mt-6 block transition-colors"
        >
          Back to sign in
        </Link>
      </div>
    </main>
  );
}
