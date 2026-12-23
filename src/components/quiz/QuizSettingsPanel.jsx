import React from "react";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Settings } from "lucide-react";
import { MUSIC_TRACKS } from "@/lib/gameUtils";

export default function QuizSettingsPanel({ settings, setSettings, playMusicPreview }) {
  return (
    <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-5 mb-6 space-y-4">
      <h3 className="text-white font-bold flex items-center gap-2"><Settings className="w-4 h-4" /> Configuración</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-white/70 text-sm">Tiempo por defecto</label>
          <Select value={String(settings.default_time_limit)} onValueChange={(v) => setSettings({ ...settings, default_time_limit: Number(v) })}>
            <SelectTrigger className="bg-white/10 border-white/20 text-white"><SelectValue /></SelectTrigger>
            <SelectContent>
              {[5, 10, 15, 20, 30, 45, 60, 90, 120].map((t) => (
                <SelectItem key={t} value={String(t)}>{t} segundos</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <label className="text-white/70 text-sm flex justify-between">
            <span>Volumen de música</span>
            <span>{settings.music_volume}%</span>
          </label>
          <input
            type="range" min="0" max="100"
            value={settings.music_volume}
            onChange={(e) => {
              const val = Number(e.target.value);
              setSettings({ ...settings, music_volume: val });
              playMusicPreview(settings.background_music, val);
            }}
            className="w-full accent-purple-500"
          />
        </div>
        <div className="space-y-2">
          <label className="text-white/70 text-sm">Música de fondo</label>
          <Select value={settings.background_music || 'none'} onValueChange={(v) => {
            setSettings({ ...settings, background_music: v });
            playMusicPreview(v, settings.music_volume);
          }}>
            <SelectTrigger className="bg-white/10 border-white/20 text-white"><SelectValue /></SelectTrigger>
            <SelectContent>
              {MUSIC_TRACKS.map((track) => (
                <SelectItem key={track.id} value={track.id}>{track.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {[
          { key: "manual_progression", label: "Manual (Tú controlas)" },
          { key: "shuffle_questions", label: "Mezclar preguntas" },
          { key: "shuffle_options", label: "Mezclar opciones" },
          { key: "show_leaderboard", label: "Mostrar clasificación" },
          { key: "sound_enabled", label: "Sonidos activados" },
        ].map((item) => (
          <div key={item.key} className="flex items-center justify-between">
            <label className="text-white/70 text-sm">{item.label}</label>
            <Switch checked={settings[item.key]} onCheckedChange={(v) => setSettings({ ...settings, [item.key]: v })} />
          </div>
        ))}
      </div>
    </div>
  );
}
