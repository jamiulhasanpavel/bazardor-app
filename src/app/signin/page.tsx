"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useRef, useState } from "react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { SocialSignInButtons } from "@/components/social-sign-in-buttons";
import { PasswordInput } from "@/components/password-input";

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isPending: sessionPending } = authClient.useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const validationToastShown = useRef(false);

  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const result = await authClient.signIn.email({ email, password });
      if (result.error) throw new Error(result.error.message ?? "সাইন ইন করা যায়নি");
      const callbackUrl = searchParams.get("callbackUrl");
      const destination = new URL(
        callbackUrl?.startsWith("/") && !callbackUrl.startsWith("//") ? callbackUrl : "/",
        window.location.origin,
      );
      destination.searchParams.set("authNotice", "login");
      router.push(`${destination.pathname}${destination.search}${destination.hash}`);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "সাইন ইন করা যায়নি");
    } finally {
      setBusy(false);
    }
  }

  if (sessionPending) {
    return <main className="auth-page"><div className="skeleton auth-skeleton" role="status" aria-label="সাইন ইন পৃষ্ঠা লোড হচ্ছে" /></main>;
  }

  return <main className="auth-page"><section className="auth-card"><Link className="auth-brand" href="/">🛒 বাজার দর</Link><span className="eyebrow">আপনার বাজার, আপনার হাতেই</span><h1>আবার স্বাগতম</h1><p className="auth-intro">আপনার অ্যাকাউন্টে সাইন ইন করুন</p><form onSubmit={signIn} onInvalidCapture={() => { if (!validationToastShown.current) { validationToastShown.current = true; toast.error("ইমেইল ও পাসওয়ার্ড সঠিকভাবে পূরণ করুন"); } }} onInputCapture={() => { validationToastShown.current = false; }} className="auth-form"><label>ইমেইল<input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="আপনার ইমেইল" /></label><label>পাসওয়ার্ড<PasswordInput autoComplete="current-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="কমপক্ষে ৮ অক্ষর" /></label><button className="button auth-submit" disabled={busy}>{busy ? "সাইন ইন হচ্ছে…" : "সাইন ইন"}</button></form><div className="auth-divider"><span>অথবা</span></div><SocialSignInButtons /><p className="auth-switch">অ্যাকাউন্ট নেই? <Link href="/signup">সাইন আপ করুন</Link></p></section></main>;
}

export default function SignInPage() {
  return <Suspense fallback={<main className="auth-page"><div className="skeleton auth-skeleton" /></main>}><SignInForm /></Suspense>;
}
