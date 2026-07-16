import { useState } from "react";
import {
  Link,
  useNavigate,
} from "react-router-dom";

function Register() {
  const navigate = useNavigate();

  const [fullName, setFullName] =
    useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] =
    useState("");
  const [
    confirmPassword,
    setConfirmPassword,
  ] = useState("");

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const handleRegister = (event) => {
    event.preventDefault();
    setError("");

    if (!fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!email.trim()) {
      setError(
        "Please enter your email address."
      );
      return;
    }

    if (!email.includes("@")) {
      setError(
        "Please enter a valid email address."
      );
      return;
    }

    if (password.length < 6) {
      setError(
        "Password must contain at least 6 characters."
      );
      return;
    }

    if (password !== confirmPassword) {
      setError(
        "The passwords do not match."
      );
      return;
    }

    setIsSubmitting(true);

    /*
      Demonstration registration.
      The password is not stored.
    */
    localStorage.setItem(
      "mediUser",
      JSON.stringify({
        name: fullName.trim(),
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
        onSubmit={handleRegister}
      >
        <h1>Create Account</h1>

        <p>
          Join MediGenie AI and start your
          intelligent healthcare journey.
        </p>

        <label htmlFor="register-name">
          Full name
        </label>

        <input
          id="register-name"
          type="text"
          placeholder="Full name"
          autoComplete="name"
          value={fullName}
          onChange={(event) =>
            setFullName(event.target.value)
          }
        />

        <label htmlFor="register-email">
          Email address
        </label>

        <input
          id="register-email"
          type="email"
          placeholder="Email address"
          autoComplete="email"
          value={email}
          onChange={(event) =>
            setEmail(event.target.value)
          }
        />

        <label htmlFor="register-password">
          Password
        </label>

        <input
          id="register-password"
          type="password"
          placeholder="At least 6 characters"
          autoComplete="new-password"
          value={password}
          onChange={(event) =>
            setPassword(event.target.value)
          }
        />

        <label htmlFor="register-confirm-password">
          Confirm password
        </label>

        <input
          id="register-confirm-password"
          type="password"
          placeholder="Enter the password again"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(event) =>
            setConfirmPassword(
              event.target.value
            )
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
            ? "Creating Account..."
            : "Create Account"}
        </button>

        <p className="auth-link">
          Already have an account?{" "}
          <Link to="/login">
            Login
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

export default Register;