import { useState } from "react";
import {
  Link,
  useNavigate,
} from "react-router-dom";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const handleLogin = (event) => {
    event.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (!email.includes("@")) {
      setError(
        "Please enter a valid email address."
      );
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    if (password.length < 6) {
      setError(
        "Password must contain at least 6 characters."
      );
      return;
    }

    setIsSubmitting(true);

    let existingUser = {};

    try {
      existingUser =
        JSON.parse(
          localStorage.getItem("mediUser")
        ) || {};
    } catch {
      existingUser = {};
    }

    /*
      Demonstration authentication.
      The password is not stored.
    */
    localStorage.setItem(
      "mediUser",
      JSON.stringify({
        ...existingUser,
        email: email.trim(),
        loggedIn: true,
      })
    );

    /*
      This flag allows Medi to speak once
      when the dashboard opens.
    */
    sessionStorage.setItem(
      "mediSpeakWelcome",
      "true"
    );

    navigate("/dashboard");
  };

  return (
    <div className="auth-page">
      <form
        className="auth-card"
        onSubmit={handleLogin}
      >
        <h1>Welcome Back</h1>

        <p>
          Login to continue your MediGenie AI
          journey.
        </p>

        <label htmlFor="login-email">
          Email address
        </label>

        <input
          id="login-email"
          type="email"
          placeholder="Email address"
          autoComplete="email"
          value={email}
          onChange={(event) =>
            setEmail(event.target.value)
          }
        />

        <label htmlFor="login-password">
          Password
        </label>

        <input
          id="login-password"
          type="password"
          placeholder="Password"
          autoComplete="current-password"
          value={password}
          onChange={(event) =>
            setPassword(event.target.value)
          }
        />

        {error && (
          <p
            className="auth-error"
            role="alert"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting
            ? "Logging in..."
            : "Login"}
        </button>

        <p className="auth-link">
          Don’t have an account?{" "}
          <Link to="/register">
            Register
          </Link>
        </p>

        <p className="auth-demo-note">
          This project currently uses demonstration
          authentication.
        </p>
      </form>
    </div>
  );
}

export default Login;