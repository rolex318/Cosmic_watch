import { useEffect, useState, useRef, useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ShieldAlert, Activity, Orbit, Search } from "lucide-react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Points, PointMaterial } from "@react-three/drei";

// --- CONFIGURATION ---
// Replace with your actual NASA API Key
const NASA_API_KEY = "qwJHxP4Erv9fuvFZkQcAC7rMCBv7EViySqVne6eD";

// --- PORTED CALCULATION LOGIC ---
const calculateRiskScore = (neo) => {
  try {
    const diameter = neo.estimated_diameter.kilometers.estimated_diameter_max;
    const velocity = parseFloat(neo.close_approach_data[0].relative_velocity.kilometers_per_hour);
    const missDistance = parseFloat(neo.close_approach_data[0].miss_distance.kilometers);

    // Formula from your backend: (diameter * 25) + (velocity / 12000) - (miss_distance / 10000000)
    let score = (diameter * 25) + (velocity / 12000) - (missDistance / 10000000);

    if (neo.is_potentially_hazardous_asteroid) {
      score += 15;
    }

    return Math.round(Math.max(10, Math.min(score, 99)) * 10) / 10;
  } catch (err) {
    return 10.0;
  }
};

// --- THREE.JS STARFIELD COMPONENT ---
function StarField() {
  const ref = useRef();
  const [sphere] = useState(() => {
    const positions = new Float32Array(5000 * 3);
    for (let i = 0; i < 5000; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }
    return positions;
  });

  useFrame((state, delta) => {
    ref.current.rotation.x -= delta / 10;
    ref.current.rotation.y -= delta / 15;
  });

  return (
    <group rotation={[0, 0, Math.PI / 4]}>
      <Points ref={ref} positions={sphere} stride={3} frustumCulled={false}>
        <PointMaterial
          transparent
          color="#3b82f6"
          size={0.005}
          sizeAttenuation={true}
          depthWrite={false}
        />
      </Points>
    </group>
  );
}

// --- MAIN DASHBOARD ---
export default function Dashboard() {
  const [asteroids, setAsteroids] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [lastSync, setLastSync] = useState("");

  const loadData = async () => {
    try {
      const today = new Date().toISOString().split("T")[0];
      const url = `https://api.nasa.gov/neo/rest/v1/feed?start_date=${today}&api_key=${NASA_API_KEY}`;

      const response = await fetch(url);
      const rawData = await response.json();

      const flatList = [];
      const neoMap = rawData.near_earth_objects || {};

      Object.keys(neoMap).forEach((date) => {
        neoMap[date].forEach((neo) => {
          flatList.push({
            neo_id: neo.id,
            name: neo.name.replace("(", "").replace(")", ""),
            risk_score: calculateRiskScore(neo),
            is_hazardous: neo.is_potentially_hazardous_asteroid,
            miss_distance: Math.round(parseFloat(neo.close_approach_data[0].miss_distance.kilometers)),
            velocity: Math.round(parseFloat(neo.close_approach_data[0].relative_velocity.kilometers_per_hour)),
            diameter: Math.round(neo.estimated_diameter.meters.estimated_diameter_max * 100) / 100,
          });
        });
      });

      setAsteroids(flatList);
      setFiltered(flatList);
      setLastSync(new Date().toLocaleTimeString());
      setLoading(false);
    } catch (err) {
      console.error("Satellite Sync Error:", err);
      setLoading(false);
    }
  };

  // Initial load and interval refresh (Simulating the 60s backend loop)
  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 60000);
    return () => clearInterval(interval);
  }, []);

  // Filtering Logic
  useEffect(() => {
    if (!asteroids) return;
    let result = [...asteroids];
    if (filterType === "hazardous")
      result = result.filter((a) => a.is_hazardous);
    else if (filterType === "safe")
      result = result.filter((a) => !a.is_hazardous);
    if (searchTerm) {
      result = result.filter((a) =>
        a.name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    setFiltered(result);
  }, [searchTerm, filterType, asteroids]);

  if (loading)
    return (
      <div className="min-h-screen bg-[#020617] flex items-center justify-center text-blue-500 font-mono tracking-widest animate-pulse">
        &gt; CONNECTING TO INTERNATIONAL SPACE STATION...
      </div>
    );

  return (
    <div className="relative min-h-screen bg-[#020617] text-slate-100 overflow-hidden">
      {/* THREE.JS BACKGROUND LAYER */}
      <div className="fixed inset-0 z-0">
        <Canvas camera={{ position: [0, 0, 1] }}>
          <StarField />
        </Canvas>
      </div>

      {/* CONTENT LAYER */}
      <div className="relative z-10 pt-24 px-4 md:px-8 pb-12 max-w-7xl mx-auto">
        {/* HEADER WITH ASTRONAUT IMAGE */}
        <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4 bg-slate-900/40 p-6 rounded-2xl border border-slate-800 backdrop-blur-md">
          <div className="flex items-center gap-4">
            <div className="relative">
              <img
                src="https://api.dicebear.com/7.x/bottts/svg?seed=Astronaut&backgroundColor=b6e3f4"
                alt="Astronaut"
                className="w-20 h-20 rounded-full border-2 border-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.5)] animate-bounce"
                style={{ animationDuration: "3s" }}
              />
              <div className="absolute -bottom-1 -right-1 bg-green-500 w-4 h-4 rounded-full border-2 border-slate-900"></div>
            </div>
            <div>
              <h1 className="text-2xl font-black uppercase tracking-tighter">
                Mission Control
              </h1>
              <p className="text-slate-400 text-xs font-mono">
                ID: ASTRO-RECRUIT-2026 | LAST_SYNC: {lastSync}
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <StatCard
              compact
              title="THREATS"
              value={asteroids?.filter((a) => a.is_hazardous).length || 0}
              color="text-red-500"
            />
            <StatCard
              compact
              title="SECTOR"
              value="G-14"
              color="text-blue-400"
            />
          </div>
        </div>

        {/* STATS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <StatCard
            title="Total Objects"
            value={asteroids?.length || 0}
            icon={<Orbit className="text-blue-400" />}
          />
          <StatCard
            title="Hazardous Detected"
            value={asteroids?.filter((a) => a.is_hazardous).length || 0}
            icon={<ShieldAlert className="text-red-500" />}
            color="text-red-500"
          />
          <StatCard
            title="Network Status"
            value="NASA_DIRECT"
            icon={<Activity className="text-green-400" />}
            color="text-green-400"
          />
        </div>

        {/* FILTER CONTROL PANEL */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
          <div className="flex bg-slate-900/80 p-1.5 rounded-xl border border-slate-700 w-full md:w-auto backdrop-blur-md">
            {["all", "hazardous", "safe"].map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`flex-1 md:flex-none px-6 py-2 rounded-lg text-xs font-bold uppercase tracking-widest transition-all ${filterType === type
                    ? "bg-blue-600 text-white shadow-lg"
                    : "text-slate-500 hover:text-slate-300"
                  }`}
              >
                {type}
              </button>
            ))}
          </div>
          <div className="relative w-full md:w-96">
            <Search className="absolute left-4 top-3 h-4 w-4 text-slate-500" />
            <Input
              placeholder="SCAN DESIGNATION..."
              className="pl-12 bg-slate-900/80 border-slate-700 text-white h-12 uppercase font-mono text-xs tracking-widest focus:ring-blue-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* ASTEROID DATA HUB */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-x-auto backdrop-blur-xl shadow-2xl">
          <table className="w-full text-left min-w-[700px]">
            <thead className="border-b border-slate-800">
              <tr className="bg-slate-800/30 text-slate-500 text-[10px] uppercase tracking-[0.2em] font-black">
                <th className="px-8 py-6">Celestial Object</th>
                <th className="px-8 py-6">Risk Probability</th>
                <th className="px-8 py-6 text-right">Containment Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {filtered?.length > 0 ? (
                filtered.map((neo) => (
                  <tr
                    key={neo.neo_id}
                    className="hover:bg-blue-500/10 transition-all group"
                  >
                    <td className="px-8 py-5">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-100 group-hover:text-blue-400 transition-colors uppercase">
                          {neo.name}
                        </span>
                        <span className="text-[9px] text-slate-500 font-mono tracking-tighter uppercase opacity-70">
                          DIA: {neo.diameter}M | VEL: {neo.velocity}KM/H
                        </span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-32 bg-slate-800 h-1.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all duration-1000 ${neo.risk_score > 60
                                ? "bg-red-500 shadow-[0_0_10px_#ef4444]"
                                : "bg-blue-500 shadow-[0_0_10px_#3b82f6]"
                              }`}
                            style={{ width: `${neo.risk_score}%` }}
                          ></div>
                        </div>
                        <span className="text-xs font-mono font-bold text-slate-400">
                          {neo.risk_score}%
                        </span>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <Badge
                        className={`px-4 py-1 rounded-full text-[9px] font-black tracking-widest ${neo.is_hazardous
                            ? "bg-red-500/20 text-red-400 border border-red-500/50"
                            : "bg-blue-500/20 text-blue-400 border border-blue-500/50"
                          }`}
                      >
                        {neo.is_hazardous ? "CRITICAL THREAT" : "NOMINAL"}
                      </Badge>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="3"
                    className="px-8 py-20 text-center text-slate-500 uppercase font-mono text-xs tracking-[0.3em] animate-pulse"
                  >
                    Scanning for objects in deep space...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  color = "text-white",
  compact = false,
}) {
  if (compact)
    return (
      <div className="bg-slate-900/60 px-4 py-2 rounded-xl border border-slate-700 flex flex-col items-center min-w-[100px]">
        <span className="text-[9px] text-slate-500 font-bold uppercase tracking-tighter">
          {title}
        </span>
        <span className={`text-lg font-black ${color}`}>{value}</span>
      </div>
    );

  return (
    <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl shadow-xl hover:border-blue-500/30 transition-all backdrop-blur-md group">
      <div className="flex justify-between items-start mb-4">
        <p className="text-slate-500 text-[10px] uppercase font-black tracking-[0.1em]">
          {title}
        </p>
        <div className="bg-slate-800 p-2 rounded-xl group-hover:scale-110 transition-transform">
          {icon}
        </div>
      </div>
      <p className={`text-4xl font-black tracking-tighter ${color}`}>{value}</p>
    </div>
  );
}