"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, KeyRound, Lock, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"supabase" | "apikey">("supabase");
  const [supabaseReady, setSupabaseReady] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then((data) => {
        const ready = Boolean(data?.auth?.supabaseAuthReady);
        setSupabaseReady(ready);
        if (!ready) setMode("apikey");
      })
      .catch(() => {});

    fetch("/api/admin/session")
      .then((r) => {
        if (r.ok) router.replace("/admin");
      })
      .catch(() => {});
  }, [router]);

  const handleSupabaseLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const supabase = createSupabaseBrowserClient();
      const { error: signInErr } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInErr) {
        setError(signInErr.message);
        setLoading(false);
        return;
      }

      const verifyRes = await fetch("/api/admin/session");
      if (!verifyRes.ok) {
        await supabase.auth.signOut();
        const errJson = await verifyRes.json().catch(() => ({}));
        setError(errJson.message || "This account is not authorized as an administrator.");
        setLoading(false);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
      setLoading(false);
    }
  };

  const handleApiKeyLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/admin/session", {
        headers: { "x-admin-key": apiKey.trim() },
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        setError(errJson.message || "Invalid ADMIN_API_KEY.");
        setLoading(false);
        return;
      }

      sessionStorage.setItem("portfolio_admin_key", apiKey.trim());
      router.push("/admin");
    } catch {
      setError("Failed to verify API key.");
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#050509] text-[#F5F5FF] flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-md space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#A1A1B5] hover:text-[#21D4FD] transition-colors"
        >
          <ArrowLeft size={14} /> Back to Portfolio
        </Link>

        <div className="rounded-2xl border border-[#191930] bg-[#0B0B18] p-6 md:p-8 shadow-2xl space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#8B5CF6]">
              <Lock size={12} /> Restricted Access
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">Portfolio Admin Sign In</h1>
            <p className="text-xs text-[#A1A1B5] leading-relaxed">
              Sign in with your authorized administrator credentials to manage projects, skills, experience, certificates, media, and inbox messages.
            </p>
          </div>

          {supabaseReady && (
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#050509] border border-[#191930]">
              <button
                type="button"
                onClick={() => { setMode("supabase"); setError(""); }}
                className={`py-2 rounded-lg font-mono text-[10px] uppercase tracking-wider cursor-pointer transition-colors ${
                  mode === "supabase" ? "bg-[#8B5CF6] text-white" : "text-[#A1A1B5] hover:text-white"
                }`}
              >
                Supabase Auth
              </button>
              <button
                type="button"
                onClick={() => { setMode("apikey"); setError(""); }}
                className={`py-2 rounded-lg font-mono text-[10px] uppercase tracking-wider cursor-pointer transition-colors ${
                  mode === "apikey" ? "bg-[#8B5CF6] text-white" : "text-[#A1A1B5] hover:text-white"
                }`}
              >
                Admin Key
              </button>
            </div>
          )}

          {mode === "supabase" && supabaseReady ? (
            <form onSubmit={handleSupabaseLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="admin-email" className="font-mono text-[10px] uppercase tracking-wider text-[#A1A1B5] flex items-center gap-1.5">
                  <Mail size={11} className="text-[#21D4FD]" /> Admin Email
                </label>
                <Input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="soniyuvi0987@gmail.com"
                  className="border-[#191930] bg-[#050509] text-[#F5F5FF]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="admin-password" className="font-mono text-[10px] uppercase tracking-wider text-[#A1A1B5] flex items-center gap-1.5">
                  <Lock size={11} className="text-[#8B5CF6]" /> Password
                </label>
                <Input
                  id="admin-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="border-[#191930] bg-[#050509] text-[#F5F5FF]"
                />
              </div>

              {error && <p className="text-xs font-mono text-red-400">{error}</p>}

              <Button type="submit" variant="premium" disabled={loading} className="w-full cursor-pointer">
                {loading ? "Signing In..." : "Sign In with Supabase"}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleApiKeyLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="admin-key" className="font-mono text-[10px] uppercase tracking-wider text-[#A1A1B5] flex items-center gap-1.5">
                  <KeyRound size={11} className="text-[#21D4FD]" /> ADMIN_API_KEY
                </label>
                <Input
                  id="admin-key"
                  type="password"
                  required
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="Enter ADMIN_API_KEY..."
                  className="border-[#191930] bg-[#050509] text-[#F5F5FF]"
                />
              </div>

              {error && <p className="text-xs font-mono text-red-400">{error}</p>}

              <Button type="submit" variant="premium" disabled={loading} className="w-full cursor-pointer">
                {loading ? "Verifying..." : "Unlock Admin Dashboard"}
              </Button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
