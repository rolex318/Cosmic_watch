import { useState } from "react";
import api from "../api";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Rocket, Lock, Mail } from "lucide-react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const login = async () => {
    try {
      const res = await api.post("/login", { email, password });
      localStorage.setItem("token", res.data.access_token);
      navigate("/protected");
    } catch {
      alert("Invalid credentials");
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-4 overflow-hidden relative">
      {/* Animated Background Glows */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-600/20 rounded-full blur-[120px]" />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-purple-600/20 rounded-full blur-[120px]" />

      <div className="w-full max-w-md z-10">
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 p-8 rounded-2xl shadow-2xl">
          <div className="text-center mb-8">
            <div className="inline-flex p-3 bg-blue-600/10 rounded-xl mb-4">
              <Rocket className="w-8 h-8 text-blue-500" />
            </div>
            <h2 className="text-3xl font-bold text-white tracking-tight">Welcome Back</h2>
            <p className="text-slate-400 text-sm mt-2">Initialize your mission credentials</p>
          </div>

          <div className="space-y-4">
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-5 w-5 text-slate-500" />
              <Input 
                placeholder="Email Address" 
                className="pl-10 bg-slate-950/50 border-slate-800 text-white focus:ring-blue-500"
                onChange={(e) => setEmail(e.target.value)} 
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-5 w-5 text-slate-500" />
              <Input 
                type="password"
                placeholder="Secure Password" 
                className="pl-10 bg-slate-950/50 border-slate-800 text-white focus:ring-blue-500"
                onChange={(e) => setPassword(e.target.value)} 
              />
            </div>
            <Button onClick={login} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-6 transition-all duration-300">
              LOG IN
            </Button>
          </div>

          <p className="text-center text-slate-500 text-sm mt-6">
            New observer? <Link to="/register" className="text-blue-400 hover:underline">Request access</Link>
          </p>
        </div>
      </div>
    </div>
  );
}