import React, { useState, useEffect, useRef } from "react";
import { Send, MessageSquare, Terminal } from "lucide-react";
import api from "../api";

export default function CommunityChat() {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const scrollRef = useRef();

    useEffect(() => {
        fetchMessages();
        const interval = setInterval(fetchMessages, 3000); // Polling every 3s
        return () => clearInterval(interval);
    }, []);

    const fetchMessages = async () => {
        try {
            const res = await api.get("/chat/messages");
            setMessages(res.data.messages);
            scrollRef.current?.scrollIntoView({ behavior: "smooth" });
        } catch (err) {
            console.error(err);
        }
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;
        try {
            const token = localStorage.getItem("token");
            await api.post("/chat/send", { text: newMessage }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNewMessage("");
            fetchMessages();
        } catch (err) {
            alert("Please login to participate in the community thread.");
        }
    };

    return (
        <div className="bg-slate-900/50 border border-slate-800 rounded-3xl flex flex-col h-[600px] overflow-hidden">
            <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/80">
                <h3 className="font-bold flex items-center gap-2 uppercase tracking-widest text-xs text-indigo-400">
                    <MessageSquare size={16} /> LIVE COMMS THREAD
                </h3>
                <span className="flex items-center gap-2 text-[10px] text-emerald-500 font-black animate-pulse">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                    ENCRYPTED LINK ACTIVE
                </span>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4 scroll-smooth">
                {messages.map((m, i) => (
                    <div key={i} className={`flex flex-col ${m.email === localStorage.getItem("email") ? 'items-end' : 'items-start'}`}>
                        <span className="text-[10px] text-slate-600 font-mono mb-1 uppercase">{m.email.split('@')[0]}</span>
                        <div className={`max-w-[80%] px-4 py-2 rounded-2xl text-sm ${m.email === localStorage.getItem("email") ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-slate-800 text-slate-300 rounded-tl-none'}`}>
                            {m.text}
                        </div>
                    </div>
                ))}
                <div ref={scrollRef} />
            </div>

            <form onSubmit={handleSend} className="p-4 bg-slate-900/80 border-t border-slate-800 flex gap-2">
                <div className="flex-1 relative">
                    <Terminal size={14} className="absolute left-3 top-3 text-slate-600" />
                    <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="TYPE YOUR MESSAGE..."
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 pl-10 pr-4 text-xs font-mono focus:border-indigo-500 outline-none text-indigo-400"
                    />
                </div>
                <button type="submit" className="p-2 bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-all text-white">
                    <Send size={18} />
                </button>
            </form>
        </div>
    );
}
