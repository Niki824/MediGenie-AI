import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Chat from "./pages/Chat";
import "./App.css";
import MedicalReports from "./pages/MedicalReports";
import RiskPrediction from "./pages/RiskPrediction";
import MedicineReminder from "./pages/MedicineReminder";
import FindDoctors from "./pages/FindDoctors";
import Appointments from "./pages/Appointments";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/medical-reports" element={<MedicalReports />} />
        <Route path="/risk-prediction" element={<RiskPrediction />} />
        <Route path="/medicine-reminder" element={<MedicineReminder />} />
        <Route path="/find-doctors" element={<FindDoctors />} />
        <Route path="/appointments" element={<Appointments />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;