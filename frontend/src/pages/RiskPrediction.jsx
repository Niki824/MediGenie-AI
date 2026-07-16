import { useState } from "react";
import "./RiskPrediction.css";
import AnimatedScore from "../components/ui/AnimatedScore";

function RiskPrediction() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const [formData, setFormData] = useState({
    age: "",
    weight: "",
    height: "",
    blood_pressure: "",
    glucose: "",
    smoking: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const predictRisk = async () => {
    setLoading(true);
    setResult(null);

    try {
      const response = await fetch("http://127.0.0.1:8000/predict-risk", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          age: Number(formData.age),
          weight: Number(formData.weight),
          height: Number(formData.height),
          blood_pressure: formData.blood_pressure,
          glucose: Number(formData.glucose),
          smoking: formData.smoking,
        }),
      });

      const data = await response.json();
      setResult(data);
    } catch (error) {
      setResult({
        score: 0,
        level: "Connection Error",
        message: "Backend is not connected. Please start FastAPI backend.",
      });
    }

    setLoading(false);
  };

  return (
    <div className="risk-page">
      <div className="risk-container">
        <div className="risk-header">
          <span>AI RISK PREDICTION</span>
          <h1>Health Risk Assessment</h1>
          <p>Enter basic health details and Medi will estimate possible risk level.</p>
        </div>

        <div className="risk-grid">
          <div className="risk-form">
            <input name="age" placeholder="Age" onChange={handleChange} />
            <input name="weight" placeholder="Weight (kg)" onChange={handleChange} />
            <input name="height" placeholder="Height (cm)" onChange={handleChange} />
            <input name="blood_pressure" placeholder="Blood Pressure" onChange={handleChange} />
            <input name="glucose" placeholder="Glucose Level" onChange={handleChange} />

            <select name="smoking" onChange={handleChange}>
              <option value="">Smoking Status</option>
              <option value="No">No</option>
              <option value="Yes">Yes</option>
            </select>

            <button onClick={predictRisk}>
              {loading ? "Analyzing..." : "Predict Risk"}
            </button>
          </div>

          <div className="risk-result">
            <h2>❤️ Risk Score</h2>

            {loading && <p className="analyzing">🤖 Medi is analyzing...</p>}

            {!loading && !result && (
              <>
                <div className="score-circle">--%</div>
                <p>Your prediction result will appear here.</p>
              </>
            )}

            {result && (
              <>
                <div
                  className={`score-circle ${
                    result.level === "Low Risk"
                      ? "low-risk"
                      : result.level === "Medium Risk"
                      ? "medium-risk"
                      : result.level === "High Risk"
                      ? "high-risk"
                      : ""
                  }`}
                >
                  <AnimatedScore value={result.score} />
                </div>
                <h3 className="risk-level">{result.level}</h3>
                <p>{result.message}</p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default RiskPrediction;