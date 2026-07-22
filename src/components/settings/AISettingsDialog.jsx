import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Bot, Key, Cpu, Hash, Save, CheckCircle2 } from "lucide-react";
import { GEMINI_MODELS, getAISettings, saveAISettings } from "@/lib/geminiApi";

export default function AISettingsDialog({ open, onClose }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [aiEnabled, setAiEnabled] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState("gemini-3.1-flash-lite");
  const [maxTokens, setMaxTokens] = useState("8192");
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) loadSettings();
  }, [open]);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const settings = await getAISettings();
      if (settings) {
        setAiEnabled(settings.ai_enabled || false);
        setApiKey(settings.api_key || "");
        setModel(settings.model || "gemini-3.1-flash-lite");
        setMaxTokens(String(settings.max_tokens || 8192));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      await saveAISettings({
        ai_enabled: aiEnabled,
        ai_provider: "gemini",
        api_key: apiKey,
        model,
        max_tokens: parseInt(maxTokens) || 8192,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (e) {
      console.error(e);
      setError("No se pudo guardar la configuracion");
    } finally {
      setSaving(false);
    }
  };

  const selectedModelInfo = GEMINI_MODELS.find((m) => m.value === model);
  const maxTokenOptions = selectedModelInfo
    ? [1024, 2048, 4096, 8192, 16384, 32768, 65536].filter((t) => t <= selectedModelInfo.maxTokens)
    : [1024, 2048, 4096, 8192];

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-md bg-slate-900 border-white/10 text-white">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-white">
            <Bot className="w-5 h-5 text-purple-400" /> Configuracion de IA
          </DialogTitle>
          <DialogDescription className="text-white/50">
            Conecta tu propia API key de Gemini para usar tus propios creditos. Si no esta activado, se usaran los creditos de la plataforma.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-purple-400" />
          </div>
        ) : (
          <div className="space-y-5">
            {/* Enable toggle */}
            <div className="flex items-center justify-between bg-white/5 rounded-xl p-4 border border-white/10">
              <div>
                <p className="text-white font-bold text-sm">Usar mi propia API de Gemini</p>
                <p className="text-white/50 text-xs mt-1">Si esta activo, se usaran tus creditos en lugar de los de la plataforma</p>
              </div>
              <Switch checked={aiEnabled} onCheckedChange={setAiEnabled} />
            </div>

            {aiEnabled && (
              <>
                {/* API Key */}
                <div className="space-y-2">
                  <label className="text-white/70 text-sm flex items-center gap-1.5">
                    <Key className="w-3.5 h-3.5" /> API Key de Gemini
                  </label>
                  <Input
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="AIza..."
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/30"
                  />
                  <p className="text-white/40 text-xs">
                    Obtien tu API key en{" "}
                    <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer" className="text-purple-400 underline">
                      Google AI Studio
                    </a>
                  </p>
                </div>

                {/* Model */}
                <div className="space-y-2">
                  <label className="text-white/70 text-sm flex items-center gap-1.5">
                    <Cpu className="w-3.5 h-3.5" /> Modelo
                  </label>
                  <Select value={model} onValueChange={setModel}>
                    <SelectTrigger className="bg-white/10 border-white/20 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {GEMINI_MODELS.map((m) => (
                        <SelectItem key={m.value} value={m.value}>
                          {m.label}{m.recommended ? " (Recomendado)" : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Max Tokens */}
                <div className="space-y-2">
                  <label className="text-white/70 text-sm flex items-center gap-1.5">
                    <Hash className="w-3.5 h-3.5" /> Cantidad de tokens
                  </label>
                  <Select value={maxTokens} onValueChange={setMaxTokens}>
                    <SelectTrigger className="bg-white/10 border-white/20 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {maxTokenOptions.map((t) => (
                        <SelectItem key={t} value={String(t)}>
                          {t.toLocaleString()} tokens
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-white/40 text-xs">Maximo para este modelo: {selectedModelInfo?.maxTokens.toLocaleString()} tokens</p>
                </div>
              </>
            )}

            {error && <p className="text-red-400 text-sm">{error}</p>}
            {saved && (
              <div className="flex items-center gap-2 text-green-400 text-sm">
                <CheckCircle2 className="w-4 h-4" /> Configuracion guardada correctamente
              </div>
            )}
          </div>
        )}

        <DialogFooter>
          <Button variant="ghost" className="text-white/60 hover:bg-white/10" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            className="bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-bold"
            onClick={handleSave}
            disabled={saving || loading || (aiEnabled && !apiKey.trim())}
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Save className="w-4 h-4 mr-1" />}
            Guardar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}