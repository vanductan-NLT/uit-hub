"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ALLOWED_EMAIL_DOMAIN, isUitEmail } from "@/lib/validation-utils";

type Mode = "signin" | "signup";

interface Props {
  open: boolean;
  onClose: () => void;
  initialMode?: Mode;
}

export default function LoginModal({ open, onClose, initialMode = "signin" }: Props) {
  const supabase = createClient();
  const router = useRouter();

  const [mode, setMode] = useState<Mode>(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setError("");
      setInfo("");
    }
  }, [open, initialMode]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, loading, onClose]);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setInfo("");

    const trimmedEmail = email.trim().toLowerCase();
    if (!isUitEmail(trimmedEmail)) {
      setError(`Chỉ chấp nhận email @${ALLOWED_EMAIL_DOMAIN}.`);
      return;
    }
    if (password.length < 6) {
      setError("Mật khẩu phải có ít nhất 6 ký tự.");
      return;
    }
    if (mode === "signup" && password !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp.");
      return;
    }

    setLoading(true);
    try {
      if (mode === "signin") {
        const { error: authErr } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });
        if (authErr) {
          setError(translateAuthError(authErr.message));
          return;
        }
        router.push("/dashboard");
        router.refresh();
      } else {
        const { data, error: authErr } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            emailRedirectTo: `${location.origin}/auth/callback`,
          },
        });
        if (authErr) {
          setError(translateAuthError(authErr.message));
          return;
        }
        if (data.session) {
          router.push("/dashboard");
          router.refresh();
        } else {
          setInfo(
            "Tài khoản đã được tạo. Vui lòng kiểm tra email để xác nhận trước khi đăng nhập."
          );
          setMode("signin");
          setPassword("");
          setConfirmPassword("");
        }
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setError("");
    setInfo("");
    setLoading(true);
    const { error: authErr } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${location.origin}/auth/callback`,
        queryParams: { hd: ALLOWED_EMAIL_DOMAIN },
      },
    });
    if (authErr) {
      setError(authErr.message);
      setLoading(false);
    }
  }

  return (
    <div
      className="lp-modal-overlay"
      onClick={() => !loading && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="lp-modal-title"
    >
      <div className="lp-modal-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="lp-modal-close"
          onClick={onClose}
          disabled={loading}
          aria-label="Đóng"
        >
          ×
        </button>

        <h2 id="lp-modal-title" className="lp-modal-title">
          {mode === "signin" ? "Đăng nhập" : "Đăng ký"}
        </h2>
        <p className="lp-modal-sub">
          Chỉ chấp nhận email <strong>@{ALLOWED_EMAIL_DOMAIN}</strong>
        </p>

        {error && <div className="lp-modal-error" role="alert">{error}</div>}
        {info && <div className="lp-modal-info">{info}</div>}

        <form className="lp-modal-form" onSubmit={handleSubmit}>
          <label className="lp-modal-field">
            <span>Email</span>
            <input
              type="email"
              required
              autoComplete="email"
              placeholder={`mssv@${ALLOWED_EMAIL_DOMAIN}`}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
            />
          </label>

          <label className="lp-modal-field">
            <span>Mật khẩu</span>
            <input
              type="password"
              required
              minLength={6}
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              placeholder="Ít nhất 6 ký tự"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
            />
          </label>

          {mode === "signup" && (
            <label className="lp-modal-field">
              <span>Xác nhận mật khẩu</span>
              <input
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                placeholder="Nhập lại mật khẩu"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={loading}
              />
            </label>
          )}

          <button type="submit" className="lp-btn-primary lp-btn-lg lp-modal-submit" disabled={loading}>
            {loading
              ? "Đang xử lý…"
              : mode === "signin"
              ? "ĐĂNG NHẬP"
              : "TẠO TÀI KHOẢN"}
          </button>
        </form>

        <div className="lp-modal-divider"><span>hoặc</span></div>

        <button
          type="button"
          className="lp-btn-outline lp-btn-lg lp-modal-google"
          onClick={handleGoogle}
          disabled={loading}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" />
            <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" />
            <path fill="#FBBC05" d="M3.964 10.706A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.706V4.962H.957A8.997 8.997 0 0 0 0 9c0 1.452.348 2.827.957 4.038l3.007-2.332z" />
            <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.962L3.964 7.294C4.672 5.167 6.656 3.58 9 3.58z" />
          </svg>
          Tiếp tục với Google
        </button>

        <div className="lp-modal-switch">
          {mode === "signin" ? (
            <>
              Chưa có tài khoản?{" "}
              <button type="button" onClick={() => { setMode("signup"); setError(""); setInfo(""); }} disabled={loading}>
                Đăng ký
              </button>
            </>
          ) : (
            <>
              Đã có tài khoản?{" "}
              <button type="button" onClick={() => { setMode("signin"); setError(""); setInfo(""); }} disabled={loading}>
                Đăng nhập
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function translateAuthError(msg: string): string {
  const m = msg.toLowerCase();
  if (m.includes("invalid login credentials")) return "Email hoặc mật khẩu không đúng.";
  if (m.includes("email not confirmed")) return "Email chưa được xác nhận. Vui lòng kiểm tra hộp thư.";
  if (m.includes("user already registered")) return "Email này đã được đăng ký. Vui lòng đăng nhập.";
  if (m.includes("password should be")) return "Mật khẩu chưa đủ mạnh.";
  return msg;
}
