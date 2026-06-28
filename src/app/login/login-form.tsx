"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import LandingNav from "@/components/features/login/landing-nav";
import LandingHero from "@/components/features/login/landing-hero";
import LandingFeatureSections from "@/components/features/login/landing-feature-sections";
import LandingFooterCta from "@/components/features/login/landing-footer-cta";
import LoginModal from "@/components/features/login/login-modal";

type ModalMode = "signin" | "signup";

const ERROR_MESSAGES: Record<string, string> = {
  invalid_domain: "Chỉ chấp nhận email @gm.uit.edu.vn. Vui lòng đăng nhập bằng email UIT.",
  auth_failed: "Đăng nhập thất bại. Vui lòng thử lại.",
};

export default function LoginForm() {
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<ModalMode>("signin");
  const searchParams = useSearchParams();

  useEffect(() => {
    const code = searchParams.get("error");
    if (code && ERROR_MESSAGES[code]) {
      setError(ERROR_MESSAGES[code]);
    }
  }, [searchParams]);

  function openSignIn() {
    setModalMode("signin");
    setModalOpen(true);
  }

  function openSignUp() {
    setModalMode("signup");
    setModalOpen(true);
  }

  return (
    <div className="lp-root">
      <LandingNav onSignIn={openSignIn} onSignUp={openSignUp} />

      {error && (
        <div role="alert" className="lp-global-error">
          {error}
        </div>
      )}

      <main>
        <LandingHero onSignIn={openSignIn} onSignUp={openSignUp} />
        <LandingFeatureSections />
        <LandingFooterCta onSignIn={openSignIn} onSignUp={openSignUp} />
      </main>

      <LoginModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        initialMode={modalMode}
      />
    </div>
  );
}
