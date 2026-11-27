import { useNavigate } from "react-router-dom";
import { Mic, Stethoscope } from "lucide-react";

function Home() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-emerald-50 flex flex-col items-center justify-center p-6">

      <h1 className="text-5xl font-bold text-emerald-800">
        MeriSehat
      </h1>

      <p className="mt-4 text-gray-600 text-center">
        Your voice. Your health story.
      </p>

      <button
        onClick={() => navigate("/intake")}
        className="mt-8 flex items-center gap-3 bg-emerald-700 text-white px-8 py-4 rounded-xl hover:bg-emerald-800"
      >
        <Mic size={22} />
        Start Patient Intake
      </button>

      <button
        onClick={() => navigate("/doctor")}
        className="mt-4 flex items-center gap-3 text-emerald-700 border border-emerald-700 px-8 py-4 rounded-xl"
      >
        <Stethoscope size={22} />
        Doctor Dashboard
      </button>

    </div>
  );
}

export default Home;