import FeatureCard from "../FeatureCard/FeatureCard";
import "./FeatureSection.css";

function FeatureSection() {
  const features = [
    {
      icon: "❤️",
      title: "Health Risk Estimation",
      description:
        "Receive an educational rule-based health risk estimate using the information you provide.",
    },
    {
      icon: "📄",
      title: "Medical Report Analyzer",
      description:
        "Upload PDF or image reports and extract readable patient information, laboratory tests, and selected values.",
    },
    {
      icon: "🏥",
      title: "Doctor Finder",
      description:
        "Browse demonstration doctor profiles and filter them by name or medical specialty.",
    },
    {
      icon: "📅",
      title: "Appointment Booking",
      description:
        "Create and manage demonstration appointments with optional SMS confirmation.",
    },
    {
      icon: "💊",
      title: "Medicine Reminder",
      description:
        "Create medicine reminders and optionally schedule an SMS for a selected date and time.",
    },
    {
      icon: "🤖",
      title: "AI Health Assistant",
      description:
        "Describe common symptoms through text or voice and receive general educational guidance from Medi.",
    },
  ];

  return (
    <section
      className="features-section"
      id="features"
    >
      <div className="features-header">
        <span>Core Modules</span>

        <h2>
          Helpful healthcare tools in one intelligent
          platform
        </h2>
      </div>

      <div className="features-grid">
        {features.map((item) => (
          <FeatureCard
            key={item.title}
            icon={item.icon}
            title={item.title}
            description={item.description}
          />
        ))}
      </div>
    </section>
  );
}

export default FeatureSection;