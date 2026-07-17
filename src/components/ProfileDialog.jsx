import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { base44 } from "@/api/base44Client";

export default function ProfileDialog({ open, onClose }) {
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState("");
  const [defaultMusic, setDefaultMusic] = useState(false);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (open) {
      const u = JSON.parse(localStorage.getItem('user'));
      if (u) {
        setUser(u);
        setName(u.name || "");
        setAvatar(u.avatar || "👩‍🏫");
        setDefaultMusic(u.default_music || false);
      }
    }
  }, [open]);

  const handleSave = async () => {
    setLoading(true);
    try {
      await base44.auth.updateProfile({
        name,
        avatar,
        default_music: defaultMusic
      });
      onClose();
    } catch (e) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-slate-900 border-white/10 text-white sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">Mi Perfil Docente</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="flex flex-col items-center gap-2 mb-4">
            <div className="text-6xl bg-white/5 p-4 rounded-full border border-white/10">
              {avatar}
            </div>
            <p className="text-white/40 text-sm">Emoji o URL de Imagen</p>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-bold text-white/70">Avatar (Emoji)</label>
            <Input 
              value={avatar} 
              onChange={e => setAvatar(e.target.value)} 
              className="bg-black/20 border-white/10 text-white rounded-xl"
              maxLength={2}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-white/70">Nombre Completo</label>
            <Input 
              value={name} 
              onChange={e => setName(e.target.value)} 
              className="bg-black/20 border-white/10 text-white rounded-xl"
            />
          </div>

          <div className="space-y-2 pt-4 border-t border-white/10">
            <h4 className="font-bold text-white">Preferencias Personales</h4>
            <label className="flex items-center gap-3 mt-2 cursor-pointer">
              <input 
                type="checkbox" 
                checked={defaultMusic} 
                onChange={e => setDefaultMusic(e.target.checked)}
                className="w-5 h-5 rounded border-white/20 bg-black/20 accent-pink-500"
              />
              <span className="text-sm text-white/80">Usar música de ambiente por default al jugar</span>
            </label>
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose} className="text-white/60 hover:text-white rounded-xl">
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={loading} className="bg-gradient-to-r from-pink-500 to-purple-600 rounded-xl">
            {loading ? "Guardando..." : "Guardar Cambios"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
