import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import SortingLab from "./pages/SortingLab.jsx";
import SearchingLab from "./pages/SearchingLab.jsx";
import GraphLab from "./pages/GraphLab.jsx";
import StructuresLab from "./pages/StructuresLab.jsx";
import Arena from "./pages/Arena.jsx";

export default function App() {
  return (
    <div className="min-h-screen bg-bg text-slate-200">
      <Navbar />
      <main className="max-w-[1180px] mx-auto px-4 py-6">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/sorting" element={<SortingLab />} />
          <Route path="/searching" element={<SearchingLab />} />
                    <Route path="/graphs" element={<GraphLab />} />
                    <Route path="/structures" element={<StructuresLab />} />
                   <Route path="/arena" element={<Arena />} />
        </Routes>
      </main>
    </div>
  );
}