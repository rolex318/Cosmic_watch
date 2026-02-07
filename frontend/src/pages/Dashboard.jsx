import React, { useState, useEffect } from "react";
import { Radar, ShieldAlert, Activity, Ruler, MoveUpRight, Star, MessageSquare } from "lucide-react";
import api from "../api";
import CommunityChat from "../components/CommunityChat";
import { Link } from "react-router-dom";

export default function Dashboard() {
    const [asteroids, setAsteroids] = useState([]);
    const [status, setStatus] = useState("CONNECTING");

    useEffect(() => {
        const eventSource = new EventSource("http://127.0.0.1:8000/asteroids");

        eventSource.addEventListener("info", (event) => {
            if (event.data === "SIGNAL_STABLE") setStatus("STABLE");
        });

        eventSource.addEventListener("update", (event) => {
            const data = JSON.parse(event.data);
            setAsteroids(data);
        });

        eventSource.addEventListener("error", () => {
            setStatus("RECALIBRATING");
        });

        return () => {
            eventSource.close();
        };
    }, []);

    const handleWatch = async (asteroid) => {
        try {
            const token = localStorage.getItem("token");
            await api.post("/asteroids/watch", asteroid, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert(`Watching ${asteroid.name}`);
        } catch (err) {
            alert("Please login to watch asteroids");
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 p-8 pt-20 font-sans">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex justify-between items-end mb-12">
                    <div>
                        <h1 className="text-5xl font-black bg-gradient-to-r from-blue-400 to-indigo-600 bg-clip-text text-transparent mb-2">
                            COSMIC WATCH
                        </h1>
                        <p className="text-slate-400 flex items-center gap-2">
                            <span className={`inline-block w-2 h-2 rounded-full ${status === "STABLE" ? 'bg-green-500 animate-pulse' : 'bg-yellow-500'}`}></span>
                            SATELLITE LINK: {status}
                        </p>
                    </div>
                    <div className="text-right">
                        <p className="text-3xl font-mono text-indigo-400">{asteroids.length}</p>
                        <p className="text-xs uppercase tracking-widest text-slate-500">Tracking Objects</p>
                    </div>
                </div>

                {/* Main Layout Grid */}
                <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
                    <div className="xl:col-span-3">
                        <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                            {asteroids.map((neo) => (
                                <div
                                    key={neo.neo_id}
                                    className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 hover:border-indigo-500/50 transition-all group relative overflow-hidden h-fit"
                                >
                                    {/* Risk Glow */}
                                    <div className={`absolute -top-12 -right-12 w-24 h-24 blur-3xl opacity-20 pointer-events-none ${neo.is_hazardous ? 'bg-red-500' : 'bg-blue-500'}`}></div>

                                    <div className="flex justify-between items-start mb-6">
                                        <div>
                                            <h3 className="text-xl font-bold group-hover:text-indigo-400 transition-colors uppercase tracking-tight">
                                                {neo.name}
                                            </h3>
                                            <p className="text-xs text-slate-500 font-mono">ID: {neo.neo_id}</p>
                                        </div>
                                        <div className={`px-3 py-1 rounded-full text-xs font-bold ${neo.is_hazardous ? 'bg-red-500/10 text-red-500 border border-red-500/20' : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'}`}>
                                            {neo.is_hazardous ? 'HAZARDOUS' : 'SECURE'}
                                        </div>
                                    </div>

                                    <div className="space-y-4 mb-8">
                                        <div className="flex items-center justify-between">
                                            <span className="text-slate-500 text-sm flex items-center gap-2"><Activity size={14} /> Risk Score</span>
                                            <span className={`font-mono font-bold ${neo.risk_score > 50 ? 'text-red-400' : 'text-emerald-400'}`}>{neo.risk_score}</span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-slate-500 text-sm flex items-center gap-2"><MoveUpRight size={14} /> Velocity</span>
                                            <span className="font-mono text-sm">{neo.velocity.toLocaleString()} km/h</span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-slate-500 text-sm flex items-center gap-2"><ShieldAlert size={14} /> Miss Distance</span>
                                            <span className="font-mono text-sm">{neo.miss_distance.toLocaleString()} km</span>
                                        </div>
                                    </div>

                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleWatch(neo)}
                                            className="flex-1 bg-slate-800 hover:bg-indigo-600 text-slate-200 py-3 rounded-xl transition-all flex items-center justify-center gap-2 text-sm font-semibold group/btn"
                                        >
                                            <Star size={16} className="group-hover/btn:fill-current transition-all" /> WATCH
                                        </button>
                                        <Link to={`/asteroid/${neo.neo_id}`} className="h-12 w-12 bg-slate-800 rounded-xl flex items-center justify-center hover:bg-slate-700 cursor-pointer border border-transparent hover:border-slate-600 transition-all">
                                            <Radar size={18} className="text-slate-400" />
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="xl:col-span-1">
                        <CommunityChat />
                    </div>
                </div>

                {asteroids.length === 0 && (status === "CONNECTING") && (
                    <div className="flex flex-col items-center justify-center h-64 text-slate-500">
                        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                        <p className="font-mono animate-pulse">SYNCHRONIZING WITH DEEP SPACE NETWORK...</p>
                    </div>
                )}
            </div>
        </div>
    );
}
