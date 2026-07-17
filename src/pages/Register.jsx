import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Zap, UserPlus, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await base44.auth.register(name, email, password);
      navigate("/docente");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-900 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-500/20 blur-[100px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-pink-500/20 blur-[100px]" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        className="bg-white/10 backdrop-blur-xl p-8 rounded-3xl border border-white/20 w-full max-w-md shadow-2xl relative z-10"
      >
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl flex items-center justify-center shadow-lg shadow-orange-500/30">
            <Zap className="w-8 h-8 text-white" />
          </div>
        </div>
        <h1 className="text-3xl font-black text-white text-center mb-2">Quiz Brains</h1>
        <p className="text-white/60 text-center mb-8">Crea tu cuenta de docente gratis</p>

        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-200 p-4 rounded-xl mb-6 flex items-center gap-3 text-sm">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="text-white/70 text-sm font-bold mb-2 block">Nombre Completo</label>
            <Input
              type="text"
              required
              placeholder="Ej. Profesor Carlos"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-black/20 border-white/10 text-white placeholder:text-white/30 rounded-xl h-12"
            />
          </div>
          <div>
            <label className="text-white/70 text-sm font-bold mb-2 block">Correo Electrónico</label>
            <Input
              type="email"
              required
              placeholder="tu@correo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-black/20 border-white/10 text-white placeholder:text-white/30 rounded-xl h-12"
            />
          </div>
          <div>
            <label className="text-white/70 text-sm font-bold mb-2 block">Contraseña</label>
            <Input
              type="password"
              required
              placeholder="••••••••"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-black/20 border-white/10 text-white placeholder:text-white/30 rounded-xl h-12"
            />
          </div>
          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-bold rounded-xl h-12 text-lg shadow-lg shadow-pink-500/25 mt-4"
          >
            {loading ? "Creando..." : <><UserPlus className="w-5 h-5 mr-2" /> Crear Cuenta</>}
          </Button>
        </form>

        <p className="text-center text-white/50 mt-8 text-sm">
          ¿Ya tienes una cuenta?{" "}
          <Link to="/login" className="text-pink-400 hover:text-pink-300 font-bold">
            Inicia sesión aquí
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
