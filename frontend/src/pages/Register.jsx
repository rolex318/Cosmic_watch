import { useState } from "react";
import api from "../api";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UserPlus, ShieldCheck } from "lucide-react";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const register = async () => {
    try {
      await api.post("/register", { email, password });
      alert("Access Granted. Proceed to Login.");
      navigate("/login");
    } catch (err) {
      alert(err.response?.data?.detail || "Registration Failed");
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-4 relative">
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20" />
      
      <div className="w-full max-w-md z-10">
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 p-8 rounded-2xl shadow-2xl border-t-blue-500/50">
          <div className="text-center mb-8">
            <div className="inline-flex p-3 bg-purple-600/10 rounded-xl mb-4">
              <UserPlus className="w-8 h-8 text-purple-500" />
            </div>
            <h2 className="text-3xl font-bold text-white tracking-tight">Join the Watch</h2>
            <p className="text-slate-400 text-sm mt-2">Become a verified NEO Researcher</p>
          </div>

          <div className="space-y-4">
            <Input 
              placeholder="Email Address" 
              className="bg-slate-950/50 border-slate-800 text-white"
              onChange={(e) => setEmail(e.target.value)} 
            />
            <Input 
              type="password"
              placeholder="Create Password" 
              className="bg-slate-950/50 border-slate-800 text-white"
              onChange={(e) => setPassword(e.target.value)} 
            />
            <div className="flex items-center gap-2 text-[10px] text-slate-500 px-1 py-2">
              <ShieldCheck className="w-3 h-3 text-green-500" />
              <span>By registering, you agree to planetary defense protocols.</span>
            </div>
            <Button onClick={register} className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-6 shadow-lg shadow-purple-500/20">
              CREATE ACCOUNT
            </Button>
          </div>

          <p className="text-center text-slate-500 text-sm mt-6">
            Already have access? <Link to="/login" className="text-purple-400 hover:underline">Signal In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}