import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { apiRequest } from "../utils/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import AuthLayout from "../components/AuthLayout.jsx";
import InputField from "../components/InputField.jsx";
import { UserIcon, MailIcon, LockIcon, ArrowRightIcon, AlertIcon } from "../components/Icons.jsx";

// Very simple password strength: 1 = weak, 2 = medium, 3 = strong
function getStrength(password) {
  if (!password) return { level: 0, label: "" };

  let score = 0;
  if (password.length >= 6) score++;
  if (password.length >= 10) score++;
  if (/[A-Za-z]/.test(password) && /\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (password.length < 6 || score <= 1) return { level: 1, label: "Weak" };
  if (score === 2) return { level: 2, label: "Medium" };
  return { level: 3, label: "Strong" };
}

function Register() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const { token, login } = useAuth();
  const navigate = useNavigate();

  // Already logged in? Go to the dashboard.
  if (token) {
    return <Navigate to="/dashboard" replace />;
  }

  function handleChange(event) {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const name = formData.name.trim();
    const email = formData.email.trim();

    if (!name || !email || !formData.password) {
      setError("Name, email and password are required");
      return;
    }
    if (name.length < 2) {
      setError("Name must be at least 2 characters");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError("Please enter a valid email address");
      return;
    }
    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setSaving(true);
    try {
      const data = await apiRequest("/auth/register", "POST", {
        name,
        email,
        password: formData.password,
      });
      login(data); // save token and user
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  const strength = getStrength(formData.password);

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Your medicine list is visible only to you."
      showIllustration={false}
    >
      <form onSubmit={handleSubmit} noValidate>
        {error && (
          <p className="alert alert-error" role="alert">
            <AlertIcon size={18} /> {error}
          </p>
        )}

        <InputField
          name="name"
          label="Name"
          icon={<UserIcon size={18} />}
          value={formData.name}
          onChange={handleChange}
          placeholder="Your name"
          autoComplete="name"
        />

        <InputField
          name="email"
          label="Email"
          type="email"
          icon={<MailIcon size={18} />}
          value={formData.email}
          onChange={handleChange}
          placeholder="you@example.com"
          autoComplete="email"
        />

        <InputField
          name="password"
          label="Password"
          type="password"
          icon={<LockIcon size={18} />}
          value={formData.password}
          onChange={handleChange}
          placeholder="Choose a password (min 6 characters)"
          autoComplete="new-password"
        />

        {strength.level > 0 && (
          <div className={"strength strength-" + strength.level}>
            <span className="strength-bars">
              <span></span>
              <span></span>
              <span></span>
            </span>
            <small>{strength.label}</small>
          </div>
        )}

        <InputField
          name="confirmPassword"
          label="Confirm password"
          type="password"
          icon={<LockIcon size={18} />}
          value={formData.confirmPassword}
          onChange={handleChange}
          placeholder="Type the password again"
          autoComplete="new-password"
        />

        <button className="btn btn-block" type="submit" disabled={saving}>
          {saving ? "Creating account..." : "Create account"} {!saving && <ArrowRightIcon size={18} />}
        </button>
      </form>

      <p className="auth-switch">
        Have an account? <Link to="/login">Log in</Link>
      </p>
    </AuthLayout>
  );
}

export default Register;
