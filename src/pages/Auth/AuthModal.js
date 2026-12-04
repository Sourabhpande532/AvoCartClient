import { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../../contexts/AuthContext";

const BASE_URL = process.env.REACT_APP_SERVER_URL || "https://avo-cart-server.vercel.app";
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/;
const ALLOWED_TLDS = new Set([
  "com",
  "in",
  "org",
  "net",
  "edu",
  "gov",
  "io",
  "co.in",
  "co.uk",
  "ac.in",
  "org.in",
  "edu.in",
  "ai",
  "dev",
  "app",
  "me",
  "info",
  "biz",
  "us",
  "uk",
  "ca",
  "au",
  "de",
  "fr",
  "jp",
  "tech",
  "store",
  "online",
]);

const getEmailValidationError = (email) => {
  if (!EMAIL_REGEX.test(email)) {
    return "Please enter a valid email address (e.g. name@example.com).";
  }
  const domain = email.split("@")[1]?.toLowerCase() || "";
  if (domain.startsWith("gmail.") && domain !== "gmail.com") {
    return "Please enter a valid Gmail address (e.g. name@gmail.com).";
  }
  const parts = domain.split(".");
  const singleTld = parts[parts.length - 1];
  const doubleTld = parts.length >= 3 ? parts.slice(-2).join(".") : "";
  if (!ALLOWED_TLDS.has(doubleTld) && !ALLOWED_TLDS.has(singleTld)) {
    return "Please enter an email with a valid domain extension (e.g. .com, .in, .org).";
  }
  return "";
};

const AuthModal = () => {
  const [tab, setTab] = useState("signin");
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { login, showAuthModal, setShowAuthModal } = useAuth();

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") {
        setShowPassword(false);
        setShowAuthModal(false);
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [setShowAuthModal]);

  if (!showAuthModal) return null;

  const handleChange = (e) => {
    setError("");
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    setError("");
    const trimmedEmail = formData.email.trim();
    const emailError = getEmailValidationError(trimmedEmail);
    if (emailError) {
      setError(emailError);
      return;
    }
    setSubmitting(true);
    try {
      const res = await axios.post(`${BASE_URL}/auth/signin`, {
        email: trimmedEmail,
        password: formData.password,
      });
      if (res.data.success) {
        setFormData({ name: "", email: "", password: "" });
        setShowPassword(false);
        login(res.data.data.token, res.data.data.user);
        setShowAuthModal(false);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Sign in failed. Please check your credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    setError("");
    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    if (!trimmedName) {
      setError("Full name is required.");
      return;
    }
    const emailError = getEmailValidationError(trimmedEmail);
    if (emailError) {
      setError(emailError);
      return;
    }
    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await axios.post(`${BASE_URL}/auth/signup`, {
        name: trimmedName,
        email: trimmedEmail,
        password: formData.password,
      });
      if (res.data.success) {
        setFormData({ name: "", email: "", password: "" });
        setShowPassword(false);
        login(res.data.data.token, res.data.data.user);
        setShowAuthModal(false);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Sign up failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGuest = async () => {
    setError("");
    setSubmitting(true);
    try {
      const res = await axios.post(`${BASE_URL}/auth/guest`);
      if (res.data.success) {
        setFormData({ name: "", email: "", password: "" });
        setShowPassword(false);
        login(res.data.data.token, res.data.data.user);
        setShowAuthModal(false);
      }
    } catch (err) {
      setError("Guest login failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = () => {
    sessionStorage.setItem("redirectAfterLogin", window.location.pathname);
    window.location.href = `${BASE_URL}/auth/google`;
  };

  const closeModal = () => {
    setShowPassword(false);
    setShowAuthModal(false);
  };

  const switchTab = (nextTab) => {
    setTab(nextTab);
    setError("");
    setShowPassword(false);
  };

  const renderPasswordField = (inputId, placeholder) => (
    <div className="auth-field">
      <label htmlFor={inputId}>Password</label>
      <div className="auth-password-wrap">
        <input
          id={inputId}
          type="text"
          name="password"
          className={`auth-password-input ${showPassword ? "" : "auth-password-mask"}`}
          placeholder={placeholder}
          value={formData.password}
          onChange={handleChange}
          required
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          data-lpignore="true"
          data-form-type="other"
        />
        <button
          type="button"
          className="auth-eye-btn"
          onClick={() => setShowPassword((prev) => !prev)}
          aria-label={showPassword ? "Hide password" : "Show password"}
          title={showPassword ? "Hide password" : "Show password"}
        >
          {showPassword ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
              <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
              <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
              <line x1="1" y1="1" x2="23" y2="23" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );

  const stopPropagation = (e) => e.stopPropagation();

  return (
    <div className="auth-modal-overlay" onClick={closeModal}>
      <div className="auth-card modal-scale-in" onClick={stopPropagation}>
        <button className="auth-close-btn" onClick={closeModal} title="Close">
          ✕
        </button>

        <div className="auth-header">
          <div className="auth-logo">🥑</div>
          <h2 className="auth-title">AvoCart</h2>
          <p className="auth-subtitle">Sign in to your account</p>
        </div>

        <div className="auth-tabs">
          <button
            id="tab-signin"
            className={`auth-tab ${tab === "signin" ? "active" : ""}`}
            onClick={() => switchTab("signin")}
          >
            Sign In
          </button>
          <button
            id="tab-signup"
            className={`auth-tab ${tab === "signup" ? "active" : ""}`}
            onClick={() => switchTab("signup")}
          >
            Sign Up
          </button>
        </div>

        {error && <div className="auth-error">{error}</div>}

        {tab === "signin" && (
          <form onSubmit={handleSignIn} className="auth-form" id="form-signin" autoComplete="off">
            <div className="auth-field">
              <label htmlFor="signin-email">Email Address</label>
              <input
                id="signin-email"
                type="email"
                name="email"
                placeholder="name@example.com"
                value={formData.email}
                onChange={handleChange}
                required
                autoComplete="off"
              />
            </div>
            {renderPasswordField("signin-password", "Enter password")}
            <button id="btn-signin" type="submit" className="auth-btn-primary" disabled={submitting}>
              {submitting ? <span className="auth-spinner" /> : "Sign In"}
            </button>
          </form>
        )}

        {tab === "signup" && (
          <form onSubmit={handleSignUp} className="auth-form" id="form-signup" autoComplete="off">
            <div className="auth-field">
              <label htmlFor="signup-name">Full Name</label>
              <input
                id="signup-name"
                type="text"
                name="name"
                placeholder="John Doe"
                value={formData.name}
                onChange={handleChange}
                required
                autoComplete="off"
              />
            </div>
            <div className="auth-field">
              <label htmlFor="signup-email">Email Address</label>
              <input
                id="signup-email"
                type="email"
                name="email"
                placeholder="name@example.com"
                value={formData.email}
                onChange={handleChange}
                required
                autoComplete="off"
              />
            </div>
            {renderPasswordField("signup-password", "Minimum 6 characters")}
            <button id="btn-signup" type="submit" className="auth-btn-primary" disabled={submitting}>
              {submitting ? <span className="auth-spinner" /> : "Create Account"}
            </button>
          </form>
        )}

        <div className="auth-divider"><span>or continue with</span></div>

        <div className="auth-social-grid">
          <button id="btn-google" className="auth-social-btn google" onClick={handleGoogle} disabled={submitting}>
            <svg width="18" height="18" viewBox="0 0 48 48">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
            </svg>
            Google
          </button>
        </div>

        <button id="btn-guest" className="auth-guest-btn" onClick={handleGuest} disabled={submitting}>
          👤 Continue as Guest
        </button>

        <p className="auth-terms">
          By continuing, you agree to our <span>Terms of Service</span> and <span>Privacy Policy</span>.
        </p>
      </div>
    </div>
  );
};

export default AuthModal;
