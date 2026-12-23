import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, LogIn, Zap } from "lucide-react";
import { motion } from "framer-motion";
import { AVATARS } from "@/lib/gameUtils";

// Render functions, not components: the page returns them in the same tree position, so React keeps
// reusing the same elements between phases instead of remounting them (which would replay animations).

export function renderPinScreen({ pin, setPin, error, joining, findSession }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex flex-col items-center justify-center px-4">
      <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-center mb-8">
        <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-orange-500/30">
          <Zap className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-4xl font-black text-white">Quiz Brains</h1>
      </motion.div>

      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="w-full max-w-sm space-y-4">
        <Input
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
          placeholder="PIN del juego"
          className="text-center text-3xl font-black tracking-[0.3em] h-16 rounded-2xl bg-white border-0 text-gray-900 placeholder:text-gray-300 placeholder:tracking-normal placeholder:text-lg shadow-xl"
          maxLength={6}
          inputMode="numeric"
          onKeyDown={(e) => e.key === "Enter" && pin.length === 6 && findSession()}
        />
        {error && <p className="text-red-400 text-center text-sm font-semibold">{error}</p>}
        <Button
          className="w-full h-14 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-black text-lg rounded-2xl shadow-lg shadow-green-500/30 hover:scale-[1.02] transition-transform"
          onClick={() => findSession()}
          disabled={pin.length !== 6 || joining}
        >
          {joining ? <Loader2 className="w-5 h-5 animate-spin" /> : <><LogIn className="w-5 h-5 mr-2" /> Entrar</>}
        </Button>
      </motion.div>
    </div>
  );
}

export function renderAvatarScreen({ avatar, setAvatar, name, setName, error, joining, joinGame }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex flex-col items-center justify-center px-4">
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-center mb-6">
        <div className="text-6xl mb-3">{avatar}</div>
        <h2 className="text-2xl font-black text-white">Elige tu avatar</h2>
      </motion.div>

      <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 sm:gap-3 mb-6 max-w-sm w-full">
        {AVATARS.map((a) => (
          <button
            key={a}
            onClick={() => setAvatar(a)}
            className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl transition-all ${avatar === a ? "bg-white/30 scale-110 ring-2 ring-white shadow-lg" : "bg-white/10 hover:bg-white/20"}`}
          >
            {a}
          </button>
        ))}
      </div>

      <div className="w-full max-w-sm space-y-4">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Tu nombre"
          className="text-center text-xl font-bold h-14 rounded-2xl bg-white border-0 text-gray-900 placeholder:text-gray-300 shadow-xl"
          maxLength={20}
          onKeyDown={(e) => e.key === "Enter" && name.trim() && joinGame()}
        />
        {error && <p className="text-red-400 text-center text-sm font-semibold">{error}</p>}
        <Button
          className="w-full h-14 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-black text-lg rounded-2xl shadow-lg shadow-green-500/30"
          onClick={joinGame}
          disabled={!name.trim() || joining}
        >
          {joining ? <Loader2 className="w-5 h-5 animate-spin" /> : "¡Unirme!"}
        </Button>
      </div>
    </div>
  );
}
