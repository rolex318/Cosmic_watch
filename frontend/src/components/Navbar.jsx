import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { UserCircle, LogOut, Rocket, ShieldAlert } from "lucide-react";

export default function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <nav className="fixed top-0 z-50 w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
      <div className="flex h-16 items-center px-8 justify-between">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2">
            <Rocket className="text-blue-500 h-6 w-6" />
            <span className="text-xl font-bold tracking-tighter text-white">COSMIC WATCH</span>
          </Link>

          <div className="hidden md:flex gap-6 text-sm font-medium text-slate-400">
            <Link to="/" className="hover:text-blue-400 transition-colors uppercase tracking-widest text-[10px] font-black">Radar Feed</Link>
            <Link to="/watchlist" className="hover:text-blue-400 transition-colors uppercase tracking-widest text-[10px] font-black">Watchlist</Link>
            <Link to="/protected" className="hover:text-blue-400 transition-colors uppercase tracking-widest text-[10px] font-black">Research Hub</Link>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {!token ? (
            <>
              <Link to="/login"><Button variant="ghost" className="text-white">Login</Button></Link>
              <Link to="/register"><Button className="bg-blue-600 hover:bg-blue-700">Get Started</Button></Link>
            </>
          ) : (
            <div className="flex items-center gap-4 border-l border-slate-800 pl-4">
              <div className="flex items-center gap-2">
                <div className="text-right hidden sm:block">
                  <p className="text-xs font-medium text-white">Astro Researcher</p>
                  <p className="text-[10px] text-slate-500">Tier: Elite</p>
                </div>
                <UserCircle className="h-8 w-8 text-slate-400" />
              </div>
              <Button onClick={logout} variant="ghost" size="icon" className="text-slate-400 hover:text-red-400">
                <LogOut className="h-5 w-5" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}