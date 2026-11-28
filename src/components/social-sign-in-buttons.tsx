"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";

type ProviderAvailability = { emailPassword: boolean; google: boolean; github: boolean };
type Provider = keyof ProviderAvailability;

export function SocialSignInButtons() {
  const [providers, setProviders] = useState<ProviderAvailability>();
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;

    fetch("/api/auth/providers", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load sign-in providers.");
        return (await response.json()) as ProviderAvailability;
      })
      .then((availability) => {
        if (active) setProviders(availability);
      })
      .catch(() => {
        if (active) setLoadError(true);
      });

    return () => {
      active = false;
    };
  }, []);

  async function signIn(provider: Provider) {
    try {
      const result = await authClient.signIn.social({ provider, callbackURL: "/?authNotice=login" });
      if (result.error) {
        toast.error(result.error.message ?? `${provider} দিয়ে সাইন ইন করা যায়নি`);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : `${provider} দিয়ে সাইন ইন করা যায়নি`);
    }
  }

  const options: { id: Provider; label: string }[] = [
    { id: "google", label: "G  Google দিয়ে চালিয়ে যান" },
    { id: "github", label: "⌘  GitHub দিয়ে চালিয়ে যান" },
  ];
  const unavailableProviders = providers
    ? options.filter(({ id }) => !providers[id]).map(({ id }) => id === "google" ? "Google" : "GitHub")
    : [];
  const setupLocation = process.env.NODE_ENV === "production"
    ? "Vercel Production Environment Variables"
    : "`.env.local`";

  if (!providers && !loadError) {
    return (
      <div className="social-buttons" role="status" aria-label="সোশ্যাল সাইন-ইন অপশন লোড হচ্ছে">
        <span className="skeleton social-skeleton" />
        <span className="skeleton social-skeleton" />
      </div>
    );
  }

  return (
    <>
      <div className="social-buttons">
        {options.map(({ id, label }) => (
          <button
            key={id}
            onClick={() => signIn(id)}
            type="button"
            disabled={!providers?.[id]}
            title={!providers?.[id] ? `${id} OAuth credentials are not configured` : undefined}
          >
            {label}
          </button>
        ))}
      </div>
      {loadError && <p role="status">সাইন-ইন অপশন লোড করা যায়নি। পৃষ্ঠাটি রিফ্রেশ করে আবার চেষ্টা করুন।</p>}
      {providers && !providers.emailPassword && (
        <p role="alert">Authentication চালু করতে Vercel-এর Production Environment Variables-এ `DATABASE_URL` ও `BETTER_AUTH_SECRET` সেট করুন।</p>
      )}
      {providers?.emailPassword && unavailableProviders.length > 0 && (
        <p role="status">
          {unavailableProviders.join(" ও ")} sign-in চালু করতে {setupLocation}-এ সংশ্লিষ্ট OAuth Client ID ও Client Secret যোগ করুন।
        </p>
      )}
    </>
  );
}
