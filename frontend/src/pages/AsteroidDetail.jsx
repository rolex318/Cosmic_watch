import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Table, Info, Globe, Satellite, Share2 } from "lucide-react";
import api from "../api";
import AsteroidVisualizer from "../components/AsteroidVisualizer";

export default function AsteroidDetail() {
    const { id } = useParams();
    const [asteroid, setAsteroid] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchDetails() {
            try {
                const res = await api.get(`/asteroids/${id}`);
                setAsteroid(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        }
        fetchDetails();
    }, [id]);

    if (loading) return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
    );

    if (!asteroid) return (
        <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center">
            <p className="text-slate-500 mb-4">Object data not found in NASA database.</p>
            <Link to="/" className="text-indigo-400 hover:underline flex items-center gap-2">
                <ArrowLeft size={16} /> Back to Radar
            </Link>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 p-8 pt-24">
            <div className="max-w-6xl mx-auto">
                <Link to="/" className="inline-flex items-center gap-2 text-slate-500 hover:text-indigo-400 transition-colors mb-8 group">
                    <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" /> BACK TO RADAR FEED
                </Link>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    {/* Left Column: Info */}
                    <div className="space-y-8">
                        <div className="flex justify-between items-start">
                            <div>
                                <h1 className="text-6xl font-black tracking-tighter mb-2">{asteroid.name}</h1>
                                <p className="text-slate-500 font-mono tracking-widest uppercase">CATALOG ID: {asteroid.neo_id}</p>
                            </div>
                            <div className="flex gap-2">
                                <button className="p-3 bg-slate-900 border border-slate-800 rounded-xl hover:bg-slate-800 transition-colors">
                                    <Share2 size={20} className="text-slate-400" />
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800">
                                <p className="text-xs text-slate-500 uppercase tracking-widest mb-1 flex items-center gap-2 font-bold"><Activity size={12} /> Risk Assessment</p>
                                <p className={`text-3xl font-mono font-bold ${asteroid.risk_score > 50 ? 'text-red-500' : 'text-emerald-500'}`}>{asteroid.risk_score}</p>
                            </div>
                            <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800 text-right">
                                <p className="text-xs text-slate-500 uppercase tracking-widest mb-1 flex items-center gap-2 justify-end font-bold"><ShieldAlert size={12} /> Status</p>
                                <p className={`text-xl font-bold uppercase ${asteroid.is_hazardous ? 'text-red-500' : 'text-blue-400'}`}>
                                    {asteroid.is_hazardous ? 'HAZARDOUS' : 'NOMINAL'}
                                </p>
                            </div>
                        </div>

                        {/* Orbital Elements */}
                        <div className="bg-slate-900/30 rounded-3xl p-8 border border-slate-800/50">
                            <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-indigo-400 mb-6 flex items-center gap-2"><Table size={16} /> Technical Telemetry</h3>
                            <div className="space-y-4">
                                <div className="flex justify-between border-b border-slate-800 pb-2">
                                    <span className="text-slate-500 text-sm">Miss Distance</span>
                                    <span className="font-mono">{asteroid.miss_distance.toLocaleString()} km</span>
                                </div>
                                <div className="flex justify-between border-b border-slate-800 pb-2">
                                    <span className="text-slate-500 text-sm">Relative Velocity</span>
                                    <span className="font-mono">{asteroid.velocity.toLocaleString()} km/h</span>
                                </div>
                                <div className="flex justify-between border-b border-slate-800 pb-2">
                                    <span className="text-slate-500 text-sm">Estimated Diameter</span>
                                    <span className="font-mono">{asteroid.diameter} m</span>
                                </div>
                                <div className="flex justify-between border-b border-slate-800 pb-2">
                                    <span className="text-slate-500 text-sm">Orbital Class</span>
                                    <span className="font-mono text-indigo-300">{asteroid.orbital_data.orbit_class?.orbit_class_type || 'N/A'}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-500 text-sm">Orbit Determination Date</span>
                                    <span className="font-mono">{asteroid.orbital_data.orbit_determination_date || 'N/A'}</span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-blue-600/10 border border-blue-600/20 p-6 rounded-2xl flex gap-4">
                            <div className="bg-blue-600/20 p-3 rounded-lg h-fit">
                                <Info className="text-blue-400" size={24} />
                            </div>
                            <div>
                                <h4 className="font-bold text-blue-400 mb-1 leading-none uppercase tracking-wide">Analysis Note</h4>
                                <p className="text-sm text-blue-200/70">
                                    This object is currently under observation by NASA's Center for Near-Earth Object Studies (CNEOS). Risk scores are calculated based on diameter and trajectory proximity.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Visualization */}
                    <div className="space-y-6">
                        <AsteroidVisualizer missDistanceKm={asteroid.miss_distance} diameterM={asteroid.diameter} />

                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center gap-4">
                                <Globe className="text-slate-500" size={24} />
                                <div>
                                    <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Earth Close Approach</p>
                                    <p className="font-mono text-sm leading-tight">ACTIVE</p>
                                </div>
                            </div>
                            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center gap-4">
                                <Satellite className="text-slate-500" size={24} />
                                <div>
                                    <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Sensor Resolution</p>
                                    <p className="font-mono text-sm leading-tight">MAXIMUM</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
