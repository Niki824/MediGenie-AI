import "./WhyChooseUs.css";

const benefits = [
  {
    icon: "🧠",
    title: "AI-Powered Guidance",
    description:
      "Receive intelligent health guidance based on your symptoms using advanced AI models.",
  },
  {
    icon: "📄",
    title: "Medical Report Analysis",
    description:
      "Upload medical reports and understand complex medical information in simple language.",
  },
  {
    icon: "📅",
    title: "Smart Healthcare Management",
    description:
      "Manage appointments, medicines, reminders and your healthcare journey in one place.",
  },
  {
    icon: "🔒",
    title: "Secure & Private",
    description:
      "Your healthcare information is protected with secure authentication and privacy-focused design.",
  },
];

function WhyChooseUs() {
  return (
    <section className="why-section">

      <div className="why-header">

        <span>WHY MEDIGENIE AI?</span>

        <h2>
          Smarter Healthcare,
          <span> Powered by AI</span>
        </h2>

        <p>
          MediGenie AI combines Artificial Intelligence,
          Machine Learning and intelligent healthcare
          assistance into one modern platform.
        </p>

      </div>

      <div className="why-grid">

        {benefits.map((item, index) => (

          <div className="why-card" key={index}>

            <div className="why-icon">
              {item.icon}
            </div>

            <h3>{item.title}</h3>

            <p>{item.description}</p>

          </div>

        ))}

      </div>

    </section>
  );
}

export default WhyChooseUs;