import {useCallback, useEffect, useRef, useState} from 'react';

const RECITATION_AUDIO_SRC = '/assets/aistudio/12-27-2026_14.49_86eceb02.m4a';

export type AudioPlaybackState = 'idle' | 'playing' | 'ended';

export function useDuaAudio() {
  const [playbackState, setPlaybackState] = useState<AudioPlaybackState>('idle');

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const sessionRef = useRef(0);

  const stopAll = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.onended = null;
      audio.onerror = null;
      audio.pause();
      audio.currentTime = 0;
    }
  }, []);

  useEffect(() => {
    const audio = new Audio(RECITATION_AUDIO_SRC);
    audio.preload = 'auto';
    audioRef.current = audio;

    return () => {
      stopAll();
      audioRef.current = null;
    };
  }, [stopAll]);

  const finishPlayback = useCallback((sessionId: number) => {
    if (sessionRef.current !== sessionId) return;
    setPlaybackState('ended');
  }, []);

  const play = useCallback(() => {
    const sessionId = ++sessionRef.current;
    setPlaybackState('playing');

    let audio = audioRef.current;
    if (!audio) {
      audio = new Audio(RECITATION_AUDIO_SRC);
      audio.preload = 'auto';
      audioRef.current = audio;
    }

    audio.onended = null;
    audio.onerror = null;
    audio.pause();
    audio.currentTime = 0;

    audio.onended = () => finishPlayback(sessionId);
    audio.onerror = () => finishPlayback(sessionId);

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => finishPlayback(sessionId));
    }
  }, [finishPlayback]);

  return {
    playbackState,
    play,
  };
}
