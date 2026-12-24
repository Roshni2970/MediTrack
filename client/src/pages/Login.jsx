import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { apiRequest } from "../utils/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import AuthLayout from "../components/AuthLayout.jsx";
import InputField from "../components/InputField.jsx";
import { MailIcon, LockIcon, ArrowRightIcon, AlertIcon } from "../components/Icons.jsx";

function Login() {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const { token, login } = useAuth();
  const navigate = useNavigate();

  if (token) {
    return <Navigate to="/dashboard" replace />;
  }

  function handleChange(event) {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const email = formData.email.trim();
    if (!email || !formData.password) {
      setError("Email and password are required");
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError("Please enter a valid email address");
      return;
    }

    setSaving(true);
    try {
      const data = await apiRequest("/auth/login", "POST", {
        email,
        password: formData.password,
      });
      login(data);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to see today's medicines."
      showIllustration={true}
    >
      <form onSubmit={handleSubmit} noValidate>
        {error && (
          <p className="alert alert-error" role="alert">
            <AlertIcon size={18} /> {error}
          </p>
        )}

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
          placeholder="Your password"
          autoComplete="current-password"
        />

        <button className="btn btn-block" type="submit" disabled={saving}>
          {saving ? "Logging in..." : "Log in"} {!saving && <ArrowRightIcon size={18} />}
        </button>
      </form>

      <p className="auth-switch">
        New here? <Link to="/register">Create an account</Link>
      </p>
    </AuthLayout>
  );
}

export default Login;
