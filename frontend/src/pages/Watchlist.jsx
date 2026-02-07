import React, { useState, useEffect } from "react";
import { Trash2, ExternalLink, ShieldAlert, Activity } from "lucide-react";
import api from "../api";
import { Link } from "react-router-dom";

export default function Watchlist() {
    const [watchlist, setWatchlist] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchWatchlist();
    }, []);

    const fetchWatchlist = async () => {
        try {
            const token = localStorage.getItem("token");
            const res = await api.get("/asteroids/watched", {
                headers: { Authorization: `Bearer ${token}` }
            });
            setWatchlist(res.data.watchlist);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleRemove = async (neo_id) => {
        try {
            const token = localStorage.getItem("token");
            await api.delete(`/asteroids/watch/${neo_id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setWatchlist(watchlist.filter(item => item.neo_id !== neo_id));
        } catch (err) {
            alert("Failed to remove asteroid");
        }
    };

    if (loading) return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 p-8 pt-24">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-4xl font-black mb-8">MY WATCHLIST</h1>

                {watchlist.length === 0 ? (
                    <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-12 text-center">
                        <p className="text-slate-500 mb-6">Your watchlist is currently empty.</p>
                        <Link to="/" className="inline-block bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-full transition-all">
                            Start Tracking
                        </Link>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-slate-800 text-slate-500 text-sm uppercase tracking-widest">
                                    <th className="pb-4 px-4 font-normal">Object Name</th>
                                    <th className="pb-4 px-4 font-normal text-center">Risk Score</th>
                                    <th className="pb-4 px-4 font-normal">Status</th>
                                    <th className="pb-4 px-4 font-normal">Velocity</th>
                                    <th className="pb-4 px-4 font-normal text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {watchlist.map((neo) => (
                                    <tr key={neo.neo_id} className="border-b border-slate-900 hover:bg-slate-900/30 transition-colors group">
                                        <td className="py-6 px-4">
                                            <div>
                                                <p className="font-bold text-lg group-hover:text-indigo-400 transitions-colors">{neo.name}</p>
                                                <p className="text-xs text-slate-600 font-mono">NEO_REF_{neo.neo_id}</p>
                                            </div>
                                        </td>
                                        <td className="py-6 px-4 text-center">
                                            <span className={`font-mono font-bold ${neo.risk_score > 50 ? 'text-red-400' : 'text-emerald-400'}`}>
                                                {neo.risk_score}
                                            </span>
                                        </td>
                                        <td className="py-6 px-4">
                                            <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-black tracking-tighter ${neo.is_hazardous ? 'bg-red-500/10 text-red-500 border border-red-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'}`}>
                                                {neo.is_hazardous ? <ShieldAlert size={10} /> : <Activity size={10} />}
                                                {neo.is_hazardous ? 'POTENTIALLY HAZARDOUS' : 'NOMINAL'}
                                            </span>
                                        </td>
                                        <td className="py-6 px-4 font-mono text-sm text-slate-400">
                                            {neo.velocity.toLocaleString()} km/h
                                        </td>
                                        <td className="py-6 px-4 text-right">
                                            <div className="flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => handleRemove(neo.neo_id)}
                                                    className="p-2 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500 hover:text-white transition-all"
                                                    title="Remove from Watchlist"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                                <Link
                                                    to={`/asteroid/${neo.neo_id}`}
                                                    className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg hover:bg-indigo-500 hover:text-white transition-all"
                                                    title="View Details"
                                                >
                                                    <ExternalLink size={18} />
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
