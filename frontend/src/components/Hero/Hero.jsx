import { useNavigate } from "react-router-dom";
import Scene from "../avatar/Scene";
import "./Hero.css";

function Hero() {
  const navigate = useNavigate();

  const openRegistration = () => {
    navigate("/register");
  };

  const scrollToFeatures = () => {
    const featuresSection =
      document.getElementById("features");

    featuresSection?.scrollIntoView({
      behavior: "smooth",
    });
  };

  return (
    <section className="hero">
      <div className="hero-left">
        <h1>
          The Future of
          <br />
          Intelligent
          <br />
          <span>Healthcare</span>
        </h1>

        <p>
          MediGenie AI brings intelligent healthcare tools
          into one platform, helping users explore symptoms,
          organize medical reports, create medicine
          reminders, and manage demonstration appointments.
        </p>

        <div className="hero-buttons">
          <button
            className="primary-btn"
            type="button"
            onClick={openRegistration}
          >
            Get Started
          </button>

          <button
            className="secondary-btn"
            type="button"
            onClick={scrollToFeatures}
          >
            Learn More
          </button>
        </div>
      </div>

      <div className="hero-right">
        <div className="robot-placeholder">
          <div className="glow"></div>

          <div
            className="hero-medi-avatar"
            aria-label="Medi 3D healthcare assistant"
          >
            <Scene state="idle" />
          </div>

          <div className="hero-medi-info">
            <h2>Medi</h2>

            <p>Your AI Healthcare Companion</p>

            <span>
              Login to talk with Medi and explore your
              healthcare dashboard
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;