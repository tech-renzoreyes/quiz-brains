export const PRESET_EMOJIS = ["🧬", "📐", "📚", "💻", "🔬", "🎨", "🌍", "⚡", "🏛️", "🧪", "🚀", "💡", "📖", "🎯", "🤖", "🌿"];

export const COLOR_THEMES = [
  { id: "purple", label: "Púrpura", bg: "bg-purple-500/20", border: "border-purple-500/40", text: "text-purple-300", badge: "bg-purple-500 text-white" },
  { id: "blue", label: "Azul", bg: "bg-blue-500/20", border: "border-blue-500/40", text: "text-blue-300", badge: "bg-blue-500 text-white" },
  { id: "emerald", label: "Esmeralda", bg: "bg-emerald-500/20", border: "border-emerald-500/40", text: "text-emerald-300", badge: "bg-emerald-500 text-white" },
  { id: "amber", label: "Ámbar", bg: "bg-amber-500/20", border: "border-amber-500/40", text: "text-amber-300", badge: "bg-amber-500 text-white" },
  { id: "rose", label: "Rosa", bg: "bg-rose-500/20", border: "border-rose-500/40", text: "text-rose-300", badge: "bg-rose-500 text-white" },
  { id: "cyan", label: "Cian", bg: "bg-cyan-500/20", border: "border-cyan-500/40", text: "text-cyan-300", badge: "bg-cyan-500 text-white" },
];

export function getTheme(themeId) {
  return COLOR_THEMES.find(t => t.id === themeId) || COLOR_THEMES[0];
}
