import {
  useEffect,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";

import Scene from "../components/avatar/Scene";
import QuickStats from "../components/dashboard/QuickStats";
import SpeechBubble from "../components/ui/SpeechBubble";

import "./Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();

  const [listening, setListening] =
    useState(false);

  const [mediState, setMediState] =
    useState("idle");

  const [
    speechMessage,
    setSpeechMessage,
  ] = useState("");

  const [showWelcome, setShowWelcome] =
    useState(false);

  const [userName] = useState(() => {
    try {
      const savedUser = JSON.parse(
        localStorage.getItem("mediUser")
      );

      const savedName =
        savedUser?.name?.trim();

      if (savedName) {
        return savedName.split(/\s+/)[0];
      }

      return "there";
    } catch {
      return "there";
    }
  });

  /*
    Medi automatically speaks only when the
    mediSpeakWelcome flag was created by
    Login.jsx or Register.jsx.
  */
  useEffect(() => {
    const shouldSpeak =
      sessionStorage.getItem(
        "mediSpeakWelcome"
      ) === "true";

    if (!shouldSpeak) {
      return undefined;
    }

    let hideMessageTimer;

    const welcomeTimer =
      window.setTimeout(() => {
        /*
          React development mode may run effects
          twice. Checking again prevents duplicate
          welcome speech.
        */
        const stillShouldSpeak =
          sessionStorage.getItem(
            "mediSpeakWelcome"
          ) === "true";

        if (!stillShouldSpeak) {
          return;
        }

        /*
          Remove the flag before speaking.
          Returning to the dashboard will therefore
          not trigger the welcome message again.
        */
        sessionStorage.removeItem(
          "mediSpeakWelcome"
        );

        if (
          !(
            "speechSynthesis" in window &&
            "SpeechSynthesisUtterance" in window
          )
        ) {
          return;
        }

        const welcomeText =
          `Hello ${userName}! Welcome to ` +
          "MediGenie AI. How are you feeling today?";

        setMediState("speaking");
        setSpeechMessage(welcomeText);
        setShowWelcome(true);

        window.speechSynthesis.cancel();

        const utterance =
          new SpeechSynthesisUtterance(
            welcomeText
          );

        utterance.lang = "en-US";
        utterance.rate = 0.95;
        utterance.pitch = 1.1;
        utterance.volume = 1;

        utterance.onend = () => {
          setMediState("idle");

          hideMessageTimer =
            window.setTimeout(() => {
              setSpeechMessage("");
              setShowWelcome(false);
            }, 1500);
        };

        utterance.onerror = () => {
          setMediState("idle");
          setSpeechMessage("");
          setShowWelcome(false);
        };

        window.speechSynthesis.speak(
          utterance
        );
      }, 700);

    return () => {
      window.clearTimeout(welcomeTimer);

      if (hideMessageTimer) {
        window.clearTimeout(
          hideMessageTimer
        );
      }

      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [userName]);

  /*
    This function is used only when the user
    manually activates Medi.
  */
  const speak = (text) => {
    if (!text) {
      setMediState("idle");
      setSpeechMessage("");
      setShowWelcome(false);
      return;
    }

    if (
      !(
        "speechSynthesis" in window &&
        "SpeechSynthesisUtterance" in window
      )
    ) {
      window.alert(
        "Speech synthesis is not supported in this browser."
      );

      setMediState("idle");
      setSpeechMessage("");
      setShowWelcome(false);
      return;
    }

    setSpeechMessage(text);
    setMediState("speaking");
    setShowWelcome(true);

    window.speechSynthesis.cancel();

    const utterance =
      new SpeechSynthesisUtterance(text);

    utterance.lang = "en-US";
    utterance.rate = 0.95;
    utterance.pitch = 1.1;
    utterance.volume = 1;

    utterance.onend = () => {
      setMediState("idle");

      window.setTimeout(() => {
        setSpeechMessage("");
        setShowWelcome(false);
      }, 1200);
    };

    utterance.onerror = () => {
      setMediState("idle");
      setSpeechMessage("");
      setShowWelcome(false);
    };

    window.speechSynthesis.speak(
      utterance
    );
  };

  const startListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      window.alert(
        "Speech recognition is not supported in this browser."
      );
      return;
    }

    const recognition =
      new SpeechRecognition();

    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setListening(true);
    setMediState("listening");
    setSpeechMessage("I'm listening...");
    setShowWelcome(true);

    recognition.onresult = async (
      event
    ) => {
      const text =
        event.results?.[0]?.[0]?.transcript?.trim();

      if (!text) {
        setListening(false);

        speak(
          "Sorry, I could not understand that."
        );

        return;
      }

      setListening(false);
      setMediState("thinking");

      setSpeechMessage(
        "Let me check that for you."
      );

      setShowWelcome(true);

      try {
        const response = await fetch(
          "http://127.0.0.1:8000/symptom-check",
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              message: text,
            }),
          }
        );

        const data = await response.json();

        if (!response.ok) {
          const errorMessage =
            typeof data.detail === "string"
              ? data.detail
              : data.detail?.message ||
                "The symptom checker could not process the request.";

          throw new Error(errorMessage);
        }

        const reply = [
          data.advice,
          data.disclaimer,
        ]
          .filter(Boolean)
          .join(" ");

        speak(reply);
      } catch (requestError) {
        console.error(
          "Symptom checker error:",
          requestError
        );

        speak(
          "Sorry, I could not connect to the health assistant backend."
        );
      }
    };

    recognition.onerror = (event) => {
      console.error(
        "Speech recognition error:",
        event.error
      );

      setListening(false);
      setMediState("idle");
      setSpeechMessage("");
      setShowWelcome(false);

      if (event.error !== "no-speech") {
        window.alert(
          "Speech recognition could not complete. Please try again."
        );
      }
    };

    recognition.onend = () => {
      setListening(false);

      setMediState((currentState) =>
        currentState === "listening"
          ? "idle"
          : currentState
      );

      setSpeechMessage(
        (currentMessage) =>
          currentMessage ===
          "I'm listening..."
            ? ""
            : currentMessage
      );

      setShowWelcome(
        (currentValue) => {
          if (
            speechMessage ===
            "I'm listening..."
          ) {
            return false;
          }

          return currentValue;
        }
      );
    };

    recognition.start();
  };

  const cards = [
    {
      icon: "💬",
      title: "AI Health Chat",
      text:
        "Ask Medi general health questions and receive educational guidance.",
      route: "/chat",
    },
    {
      icon: "❤️",
      title: "Risk Prediction",
      text:
        "View a simple rule-based health risk estimate.",
      route: "/risk-prediction",
    },
    {
      icon: "📄",
      title: "Medical Reports",
      text:
        "Upload PDF or image reports for OCR-based information extraction.",
      route: "/medical-reports",
    },
    {
      icon: "🏥",
      title: "Find Doctors",
      text:
        "Search the demonstration doctor directory by specialty or location.",
      route: "/find-doctors",
    },
    {
      icon: "📅",
      title: "Appointments",
      text:
        "Book, view, and manage demonstration appointments.",
      route: "/appointments",
    },
    {
      icon: "💊",
      title: "Medicine Reminder",
      text:
        "Create and manage medicine schedule reminders.",
      route: "/medicine-reminder",
    },
  ];

  const openPage = (route) => {
    /*
      Stop Medi immediately when leaving
      the dashboard.
    */
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    setMediState("idle");
    setSpeechMessage("");
    setShowWelcome(false);

    navigate(route);
  };

  const handleCardKeyDown = (
    event,
    route
  ) => {
    if (
      event.key === "Enter" ||
      event.key === " "
    ) {
      event.preventDefault();
      openPage(route);
    }
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">
        <section className="dashboard-hero">
          <div>
            <span className="dashboard-tag">
              MEDIGENIE DASHBOARD
            </span>

            <h1>
              Hello {userName} 👋
            </h1>

            <p>
              Welcome to your AI healthcare
              command center. What would you
              like Medi to help you with today?
            </p>

            <div className="dashboard-actions">
              <button
                type="button"
                onClick={() =>
                  openPage("/chat")
                }
              >
                💬 Start AI Chat
              </button>

              <button
                type="button"
                className="talk-btn"
                onClick={startListening}
                disabled={listening}
              >
                {listening
                  ? "🎙️ Listening..."
                  : "🎤 Talk to Medi"}
              </button>
            </div>
          </div>

          <div className="dashboard-medi-card">
            <div className="medi-avatar">
              <Scene state={mediState} />
            </div>

            <div className="medi-info">
              <SpeechBubble
                message={speechMessage}
                visible={
                  showWelcome &&
                  Boolean(speechMessage)
                }
              />

              <h2>Medi</h2>

              <span className="status">
                {mediState === "idle" &&
                  "🟢 Ready"}

                {mediState ===
                  "listening" &&
                  "🎤 Listening..."}

                {mediState ===
                  "thinking" &&
                  "🤔 Thinking..."}

                {mediState ===
                  "speaking" &&
                  "🗣️ Speaking..."}
              </span>

              <p>
                AI Healthcare Companion
              </p>

              <small>
                Neural Engine Active
              </small>
            </div>
          </div>
        </section>

        <QuickStats />

        <section
          className="dashboard-grid"
          aria-label="MediGenie features"
        >
          {cards.map((card) => (
            <div
              className="dashboard-card"
              key={card.route}
              role="button"
              tabIndex={0}
              aria-label={`Open ${card.title}`}
              onClick={() =>
                openPage(card.route)
              }
              onKeyDown={(event) =>
                handleCardKeyDown(
                  event,
                  card.route
                )
              }
            >
              <div className="dashboard-icon">
                {card.icon}
              </div>

              <h3>{card.title}</h3>

              <p>{card.text}</p>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}

export default Dashboard;