import "./QuickStats.css";

function QuickStats() {
  const stats = [
    {
      icon: "💬",
      value: "24",
      title: "AI Chats",
    },
    {
      icon: "📄",
      value: "8",
      title: "Reports",
    },
    {
      icon: "📅",
      value: "12",
      title: "Appointments",
    },
    {
      icon: "❤️",
      value: "95%",
      title: "Health Score",
    },
  ];

  return (
    <div className="quick-stats">
      {stats.map((item, index) => (
        <div className="stat-card" key={index}>
          <div className="stat-icon">{item.icon}</div>

          <h2>{item.value}</h2>

          <p>{item.title}</p>
        </div>
      ))}
    </div>
  );
}

export default QuickStats;