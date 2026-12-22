"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const supabase = createClient();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    setMessage("If that email has an account, a password reset link is on its way.");
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-rise-black px-6">
      <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-white/5 p-8">
        <h1 className="text-xl font-bold text-white mb-2">Reset your password</h1>
        <p className="text-sm text-white/40 mb-6">
          Enter your email address. We will send you a link to set a new password.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            required
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-white/30 outline-none focus:border-rise-red transition-colors"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-rise-red hover:opacity-90 disabled:opacity-50 transition-opacity px-6 py-3 text-white font-semibold text-sm"
          >
            {loading ? "Sending..." : "Send reset link"}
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
