"use client";
import { useCallback, useEffect, useRef } from "react";

let audioContext: AudioContext | null = null;
let lastPlayedAt = 0;

function getContext() {
  audioContext ??= new AudioContext();
  return audioContext;
}

export function useTypingSound(enabled: boolean) {
  const enabledRef = useRef(enabled);
  useEffect(() => { enabledRef.current = enabled; }, [enabled]);

  const unlock = useCallback(() => {
    enabledRef.current = true;
    const context = getContext();
    if (context.state === "suspended") void context.resume();
  }, []);

  const play = useCallback(() => {
    if (!enabledRef.current || audioContext?.state !== "running") return;
    const now = performance.now();
    if (now - lastPlayedAt < 48) return;
    lastPlayedAt = now;

    const context = audioContext;
    const oscillator = context.createOscillator();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    oscillator.type = "square";
    oscillator.frequency.setValueAtTime(145 + Math.random() * 45, context.currentTime);
    filter.type = "highpass";
    filter.frequency.setValueAtTime(520, context.currentTime);
    gain.gain.setValueAtTime(0.016, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.028);
    oscillator.connect(filter).connect(gain).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.03);
    oscillator.onended = () => oscillator.disconnect();
  }, []);

  return { play, unlock };
}
