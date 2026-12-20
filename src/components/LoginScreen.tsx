"use client";
import { useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Eye,
  EyeOff,
  HeartPulse,
  LockKeyhole,
  ShieldCheck,
  Stethoscope,
  Users,
} from "lucide-react";
import { api } from "@/lib/api";
export default function LoginScreen({
  onLogin,
}: {
  onLogin: () => Promise<void>;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await api("/api/auth/login", { email, password });
      await onLogin();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="login-layout min-h-screen bg-white">
      <section className="login-story relative flex flex-col overflow-hidden bg-[#0c252c] p-8 text-white lg:p-14">
        <div className="absolute -right-48 top-36 h-[650px] w-[650px] rounded-full border border-teal-100/5" />
        <div className="absolute -right-28 top-56 h-[490px] w-[490px] rounded-full border border-teal-100/10" />
        <div className="absolute -right-8 top-80 h-[330px] w-[330px] rounded-full bg-teal-300/5" />
        <Link
          href="/"
          className="relative flex items-center gap-3 w-fit"
          aria-label="MedFlow home"
        >
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#48d7b0] text-[#0c252c]">
            <Activity size={25} />
          </span>
          <span className="text-2xl font-bold tracking-tight">
            medflow<span className="text-[#48d7b0]">.</span>
            <span className="mt-0.5 block text-[9px] font-medium uppercase tracking-[.3em] text-white/45">
              Hospital management
            </span>
          </span>
        </Link>
        <div className="relative my-auto py-10 lg:py-12">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] text-teal-100">
            <span className="h-1.5 w-1.5 rounded-full bg-[#48d7b0]" />
            Built around better care
          </span>
          <h1 className="mt-7 max-w-xl text-4xl font-semibold leading-[1.12] tracking-[-.04em] xl:text-[62px]">
            Care comes first.
            <br />
            <span className="text-[#67dbb9]">
              Everything else,
              <br />
              connected.
            </span>
          </h1>
          <p className="mt-6 max-w-sm text-sm leading-7 text-slate-300">
            One thoughtful workspace for the people, decisions, and everyday
            details that keep your hospital moving.
          </p>
          <div className="mt-10 max-w-md rounded-2xl border border-white/10 bg-white/[.045] p-5 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-teal-100">
                A connected care journey
              </span>
              <HeartPulse size={17} className="text-[#67dbb9]" />
            </div>
            <svg
              viewBox="0 0 350 65"
              className="my-4 w-full text-[#67dbb9]"
              aria-hidden="true"
            >
              <path
                d="M0 35H68L80 24L94 44L111 5L130 59L146 26L158 35H350"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <circle cx="280" cy="35" r="4" fill="currentColor" />
            </svg>
            <div className="grid grid-cols-3 border-t border-white/10 pt-4 text-[10px] text-slate-300">
              <span className="flex items-center gap-2">
                <Users size={14} />
                Patients
              </span>
              <span className="flex items-center gap-2">
                <Stethoscope size={14} />
                Clinical care
              </span>
              <span className="flex items-center justify-end gap-2">
                <Activity size={14} />
                Operations
              </span>
            </div>
          </div>
        </div>
        <div className="relative flex items-center justify-between text-[10px] text-white/40">
          <span>Purpose-built for your hospital.</span>
          <span className="flex items-center gap-1">
            MedFlow HMS <ArrowUpRight size={12} />
          </span>
        </div>
      </section>
      <section className="flex min-h-screen flex-col px-6 py-8 sm:px-14 xl:px-24">
        <div className="flex justify-end text-xs text-slate-500">
          <ShieldCheck size={15} className="mr-1.5 text-teal-700" />
          Private hospital workspace
        </div>
        <div className="mx-auto my-auto w-full max-w-[390px] py-10">
          <div className="mb-7 grid h-12 w-12 place-items-center rounded-2xl border border-teal-100 bg-teal-50 text-teal-800">
            <LockKeyhole size={22} />
          </div>
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[.22em] text-teal-700">
            Welcome to MedFlow
          </p>
          <h2 className="text-[32px] font-semibold tracking-tight text-slate-900">
            Your day starts here.
          </h2>
          <p className="mb-9 mt-3 text-sm leading-6 text-slate-500">
            Sign in to your account to access your hospital workspace.
          </p>
          <form onSubmit={submit} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-xs font-semibold text-slate-700"
              >
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="username"
                maxLength={254}
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@hospital.com"
                className="login-input"
              />
            </div>
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-xs font-semibold text-slate-700"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={visible ? "text" : "password"}
                  autoComplete="current-password"
                  maxLength={128}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="login-input pr-12"
                />
                <button
                  type="button"
                  aria-label={visible ? "Hide password" : "Show password"}
                  onClick={() => setVisible(!visible)}
                  className="absolute right-3 top-3.5 text-slate-400"
                >
                  {visible ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            {error && (
              <p
                role="alert"
                className="rounded-xl border border-red-100 bg-red-50 p-3 text-xs leading-5 text-red-700"
              >
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={busy}
              className="flex h-12 w-full items-center justify-center gap-3 rounded-xl bg-[#0F766E] text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 disabled:opacity-60"
            >
              {busy ? "Signing in…" : "Sign in to workspace"}
              {!busy && <ArrowRight size={17} />}
            </button>
          </form>
          <div className="mt-7 flex items-start gap-2.5 rounded-xl bg-slate-50 p-4 text-[11px] leading-5 text-slate-500">
            <ShieldCheck size={16} className="mt-0.5 shrink-0 text-teal-700" />
            <p>
              Your access is assigned by your hospital administrator. Contact
              them if you need an account or a password reset.
            </p>
          </div>
        </div>
        <p className="text-center text-[10px] text-slate-400">
          © {new Date().getFullYear()} MedFlow. Care, thoughtfully connected.
        </p>
      </section>
    </main>
  );
}
