import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { playSound } from "@/lib/gameUtils";

/** @param {any} props */
export default function StartCountdown({ startTime, onComplete, soundEnabled = true, subtitle = null }) {
  const [seconds, setSeconds] = useState(null);

  useEffect(() => {
    if (!startTime) return;
    const start = new Date(startTime).getTime();
    let raf;
    const tick = () => {
      const elapsed = (Date.now() - start) / 1000;
      const remaining = Math.ceil(3 - elapsed);
      if (remaining <= 0) {
        setSeconds(0);
        if (soundEnabled) playSound("finish");
        setTimeout(() => onComplete && onComplete(), 600);
        return;
      }
      setSeconds(remaining);
      if (soundEnabled) playSound("countdown");
      raf = setTimeout(tick, 1000);
    };
    tick();
    return () => clearTimeout(raf);
  }, [startTime]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex flex-col items-center justify-center px-4">
      <AnimatePresence mode="wait">
        {seconds !== null && (
          <motion.div
            key={seconds}
            initial={{ scale: 0.3, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 2, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="text-center"
          >
            {subtitle && (
              <span className="inline-block bg-white/10 text-white/80 border border-white/20 px-4 py-1.5 rounded-full text-sm font-bold uppercase tracking-wider mb-3">
                {subtitle}
              </span>
            )}
            <p className="text-white/70 text-xl sm:text-2xl font-bold mb-2">Prepárate...</p>
            <div
              className={`text-[12rem] font-black ${seconds === 0 ? "text-green-500" : "text-red-500"
                }`}
              style={{ textShadow: "0 0 40px rgba(239,68,68,0.5)" }}
            >
              {seconds === 0 ? "¡YA!" : seconds}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}