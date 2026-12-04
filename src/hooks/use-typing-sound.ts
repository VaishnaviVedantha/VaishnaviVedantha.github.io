"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const preferenceKey = "portfolio-sound";
const clickDuration = 0.022;
const minimumClickGap = 26;

type AudioWindow = Window & { webkitAudioContext?: typeof AudioContext };
type ClickVoice = {
  oscillators: OscillatorNode[];
  nodes: AudioNode[];
  remaining: number;
  endsAt: number;
};

let audioContext: AudioContext | null = null;
let lastPlayedAt = Number.NEGATIVE_INFINITY;
const activeVoices = new Set<ClickVoice>();

function getContext() {
  if (typeof window === "undefined") return null;
  if (audioContext?.state === "closed") audioContext = null;
  if (audioContext) return audioContext;

  const AudioContextConstructor = window.AudioContext || (window as AudioWindow).webkitAudioContext;
  if (!AudioContextConstructor) return null;

  try {
    audioContext = new AudioContextConstructor();
    return audioContext;
  } catch {
    return null;
  }
}

function playClick(context: AudioContext) {
  if (context.state !== "running") return false;

  const now = context.currentTime;
  if (now < lastPlayedAt + minimumClickGap / 1000) return false;
  if ([...activeVoices].some((voice) => voice.endsAt > now)) return false;
  lastPlayedAt = now;

  let voice: ClickVoice | null = null;
  try {
    const output = context.createGain();
    const highPartial = context.createGain();
    const body = context.createOscillator();
    const tick = context.createOscillator();
    const end = now + clickDuration;
    const activeVoice: ClickVoice = {
      oscillators: [body, tick],
      nodes: [body, tick, highPartial, output],
      remaining: 2,
      endsAt: end,
    };
    voice = activeVoice;

    output.gain.setValueAtTime(0.0001, now);
    output.gain.exponentialRampToValueAtTime(0.035, now + 0.002);
    output.gain.exponentialRampToValueAtTime(0.0001, end);
    highPartial.gain.setValueAtTime(0.24, now);

    body.type = "triangle";
    body.frequency.setValueAtTime(255 + Math.random() * 45, now);
    body.frequency.exponentialRampToValueAtTime(145, end);
    tick.type = "sine";
    tick.frequency.setValueAtTime(1750 + Math.random() * 180, now);
    tick.frequency.exponentialRampToValueAtTime(920, end);

    body.connect(output);
    tick.connect(highPartial).connect(output);
    output.connect(context.destination);

    const finishSource = () => {
      activeVoice.remaining -= 1;
      if (activeVoice.remaining > 0) return;
      activeVoice.nodes.forEach((node) => node.disconnect());
      activeVoices.delete(activeVoice);
    };
    body.onended = finishSource;
    tick.onended = finishSource;
    activeVoices.add(activeVoice);
    body.start(now);
    tick.start(now);
    body.stop(end);
    tick.stop(end);
    return true;
  } catch {
    if (voice) {
      voice.oscillators.forEach((oscillator) => {
        oscillator.onended = null;
        try { oscillator.stop(); } catch { /* The oscillator may not have started. */ }
      });
      voice.nodes.forEach((node) => node.disconnect());
      activeVoices.delete(voice);
    }
    return false;
  }
}

function stopVoices() {
  for (const voice of activeVoices) {
    voice.oscillators.forEach((oscillator) => {
      oscillator.onended = null;
      try { oscillator.stop(); } catch { /* The voice may already have ended. */ }
    });
    voice.nodes.forEach((node) => node.disconnect());
  }
  activeVoices.clear();
}

export function useTypingSound() {
  const [enabled, setEnabled] = useState(false);
  const [savedPreference, setSavedPreference] = useState(() => {
    if (typeof window === "undefined") return false;
    try { return window.localStorage.getItem(preferenceKey) === "true"; } catch { return false; }
  });
  const enabledRef = useRef(false);
  const mountedRef = useRef(false);
  const activationRef = useRef(0);
  const activationPromiseRef = useRef<Promise<boolean> | null>(null);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      enabledRef.current = false;
      activationRef.current += 1;
      stopVoices();
      lastPlayedAt = Number.NEGATIVE_INFINITY;
      const context = audioContext;
      if (!context) return;
      context.onstatechange = null;
      audioContext = null;
      if (context.state !== "closed") void context.close().catch(() => undefined);
    };
  }, []);

  const enable = useCallback(() => {
    if (activationPromiseRef.current) return activationPromiseRef.current;
    const context = getContext();
    if (!context) return Promise.resolve(false);

    const activation = ++activationRef.current;
    context.onstatechange = () => {
      if (context.state === "running" || !enabledRef.current) return;
      enabledRef.current = false;
      stopVoices();
      if (mountedRef.current) setEnabled(false);
    };
    const promise = (async () => {
      try {
        // This call starts synchronously within the button's user-gesture handler.
        if (context.state !== "running") await context.resume();
        if (activation !== activationRef.current || context.state !== "running") return false;

        enabledRef.current = true;
        if (mountedRef.current) setEnabled(true);
        try {
          window.localStorage.setItem(preferenceKey, "true");
          if (mountedRef.current) setSavedPreference(true);
        } catch { /* Sound remains enabled for this visit if storage is unavailable. */ }
        playClick(context);
        return true;
      } catch {
        enabledRef.current = false;
        if (mountedRef.current) setEnabled(false);
        return false;
      }
    })();
    activationPromiseRef.current = promise;
    void promise.then(() => {
      if (activationPromiseRef.current === promise) activationPromiseRef.current = null;
    });
    return promise;
  }, []);

  const mute = useCallback(() => {
    activationRef.current += 1;
    enabledRef.current = false;
    if (mountedRef.current) setEnabled(false);
    try {
      window.localStorage.setItem(preferenceKey, "false");
      if (mountedRef.current) setSavedPreference(false);
    } catch { /* Muting still takes effect for this visit. */ }
    stopVoices();
  }, []);

  const play = useCallback(() => {
    if (!enabledRef.current) return;
    const context = audioContext;
    if (context?.state === "running") playClick(context);
  }, []);

  return { enabled, savedPreference, enable, mute, play };
}
