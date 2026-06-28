"use client";

import { useEffect, useState } from "react";

interface Props {
  onSignIn: () => void;
  onSignUp: () => void;
}

/** Sticky nav — animates smoothly from centered stack to top row on scroll */
export default function LandingNav({ onSignIn, onSignUp }: Props) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    // Increased scroll threshold slightly to avoid triggering instantly on tiny bumps
    const handler = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handler, { passive: true });
    // Run once on mount to check initial position
    handler();
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <>
      {/* Reserves the unscrolled nav footprint (height driven by --lp-nav-h) so content starts below the fixed header without jumping */}
      <div className="lp-nav-spacer" aria-hidden="true" />

      <nav className={`lp-nav${scrolled ? " lp-nav--scrolled" : ""}`}>
        <a href="#" className="lp-nav-logo" aria-label="UIT Hub trang chủ">
          <img src="/UITHUBLOGO.png" alt="" className="lp-nav-logo-img" />
          <span className="lp-nav-logo-text">UIT Hub</span>
        </a>

        <div className="lp-nav-actions">
          <button className="lp-btn-outline" onClick={onSignIn}>
            Đăng nhập
          </button>
          <button className="lp-btn-primary" onClick={onSignUp}>
            Bắt đầu
          </button>
        </div>
      </nav>
    </>
  );
}
