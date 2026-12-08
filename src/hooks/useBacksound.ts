import { useCallback, useEffect, useRef, useState } from 'react';

export const BACKSOUND_URL =
  '/assets/aistudio/Shakira_-_Waka_Waka__This_Time_For_Africa___Lyrics__35ecfe27.mp3';

export function useBacksound() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolumeState] = useState(0.35);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const audio = new Audio(BACKSOUND_URL);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0.35;

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleError = () => setHasError(true);

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('error', handleError);

    audioRef.current = audio;

    return () => {
      audio.pause();
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('error', handleError);
      audio.src = '';
      audioRef.current = null;
    };
  }, []);

  const startBacksound = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      audio.muted = isMuted;
      audio.volume = volume;
      await audio.play();
      setIsPlaying(true);
      setHasError(false);
    } catch {
      // Autoplay may be blocked until next explicit user interaction
      setIsPlaying(false);
    }
  }, [isMuted, volume]);

  const togglePlay = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      try {
        audio.muted = false;
        setIsMuted(false);
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }, []);

  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const nextMuted = !isMuted;
    audio.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted && audio.paused) {
      audio.play().catch(() => {});
    }
  }, [isMuted]);

  const setVolume = useCallback((nextVol: number) => {
    const clamped = Math.max(0, Math.min(1, nextVol));
    setVolumeState(clamped);
    if (audioRef.current) {
      audioRef.current.volume = clamped;
      if (clamped > 0 && audioRef.current.muted) {
        audioRef.current.muted = false;
        setIsMuted(false);
      }
    }
  }, []);

  return {
    isPlaying,
    isMuted,
    volume,
    hasError,
    startBacksound,
    togglePlay,
    toggleMute,
    setVolume,
  };
}
