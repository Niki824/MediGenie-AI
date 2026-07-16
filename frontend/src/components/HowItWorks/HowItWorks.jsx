import "./HowItWorks.css";

const steps = [
  {
    number: "01",
    icon: "💬",
    title: "Describe Your Symptoms",
    description:
      "Talk or type naturally. MediGenie AI understands your health concerns using conversational AI.",
  },
  {
    number: "02",
    icon: "🤖",
    title: "AI Analyzes",
    description:
      "Our AI evaluates your symptoms, medical information, and educational guidance to provide helpful insights.",
  },
  {
    number: "03",
    icon: "❤️",
    title: "Receive Guidance",
    description:
      "Get educational recommendations, discover the right healthcare services, and take the next step with confidence.",
  },
];

function HowItWorks() {
  return (
    <section className="how-section">
      <div className="how-header">
        <span>HOW IT WORKS</span>
        <h2>Healthcare Made Simple</h2>
      </div>

      <div className="how-grid">
        {steps.map((step) => (
          <div className="step-card" key={step.number}>
            <div className="step-number">{step.number}</div>

            <div className="step-icon">{step.icon}</div>

            <h3>{step.title}</h3>

            <p>{step.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default HowItWorks;