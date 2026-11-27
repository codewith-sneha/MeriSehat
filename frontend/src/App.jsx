import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import PatientIntake from "./pages/PatientIntake";
import DoctorDashboard from "./pages/DoctorDashboard";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/intake" element={<PatientIntake />} />
      <Route path="/doctor" element={<DoctorDashboard />} />
    </Routes>
  );
}

export default App;