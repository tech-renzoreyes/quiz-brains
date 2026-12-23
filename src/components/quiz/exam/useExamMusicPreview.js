import { useState, useEffect, useRef } from "react";
import { MUSIC_TRACKS } from "@/lib/gameUtils";

export function useExamMusicPreview(musicVolume) {
  const [previewingAudio, setPreviewingAudio] = useState(false);

  const previewAudioRef = useRef(null);
  const previewTimeoutRef = useRef(null);

  // Audio lifecycle cleanup
  useEffect(() => {
    return () => {
      if (previewTimeoutRef.current) {
        clearTimeout(previewTimeoutRef.current);
      }
      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
      }
    };
  }, []);

  const playMusicPreview = (musicId, vol) => {
    if (previewTimeoutRef.current) {
      clearTimeout(previewTimeoutRef.current);
    }
    if (!previewAudioRef.current) {
      previewAudioRef.current = new Audio();
    }
    if (musicId === "none" || !musicId) {
      previewAudioRef.current.pause();
      setPreviewingAudio(false);
      return;
    }
    const track = MUSIC_TRACKS.find((t) => t.id === musicId);
    if (!track || !track.url) return;

    previewAudioRef.current.src = track.url;
    previewAudioRef.current.volume = (vol || musicVolume) / 100;
    previewAudioRef.current
      .play()
      .then(() => {
        setPreviewingAudio(true);
        previewTimeoutRef.current = setTimeout(() => {
          if (previewAudioRef.current) {
            previewAudioRef.current.pause();
            setPreviewingAudio(false);
          }
        }, 5000);
      })
      .catch((e) => {
        console.log("Audio preview failed or blocked", e);
        setPreviewingAudio(false);
      });
  };

  return { previewingAudio, playMusicPreview };
}
