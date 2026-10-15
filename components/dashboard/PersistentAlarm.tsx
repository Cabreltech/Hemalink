"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Check, Volume2, VolumeX } from "lucide-react";
import { bloodTypeLabels } from "@/lib/profile";

interface Alert {
  id: string;
  requestCode: string;
  bloodType: string;
  unitsNeeded: number;
  urgency: string;
  createdAt: string;
}

/**
 * Persistent alarm that rings until all active alerts are acknowledged.
 * Mounted in the hospital dashboard layout.
 */
export default function PersistentAlarm() {
  const router = useRouter();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const beepIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Global one-tap listener to enable audio autoplay
  useEffect(() => {
    function unlockAudio() {
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioContextClass) return;

        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioContextClass();
        }

        if (audioCtxRef.current.state === "suspended") {
          audioCtxRef.current.resume();
        }

        setAudioEnabled(true);
        window.removeEventListener("pointerdown", unlockAudio);
        window.removeEventListener("keydown", unlockAudio);
      } catch {
        // silent
      }
    }

    window.addEventListener("pointerdown", unlockAudio, { once: true });
    window.addEventListener("keydown", unlockAudio, { once: true });

    return () => {
      window.removeEventListener("pointerdown", unlockAudio);
      window.removeEventListener("keydown", unlockAudio);
    };
  }, []);

  // Poll for new alerts every 5 seconds
  useEffect(() => {
    let mounted = true;

    async function poll() {
      try {
        const res = await fetch("/api/alerts");
        const data = await res.json();
        if (mounted) setAlerts(data.alerts || []);
      } catch {
        // silent
      }
    }

    poll();
    const id = setInterval(poll, 5000);

    return () => {
      mounted = false;
      clearInterval(id);
    };
  }, []);

  // Start / stop the sound based on whether there are unacknowledged alerts
  useEffect(() => {
    if (alerts.length === 0) {
      stopBeep();
      return;
    }

    if (!audioCtxRef.current) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        audioCtxRef.current = new AudioContextClass();
      }
    }

    // Browsers block audio until user interaction — try to resume
    if (audioCtxRef.current && audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume().catch(() => {});
    }

    startBeep();
    return () => stopBeep();
  }, [alerts.length, audioEnabled]);

  function startBeep() {
    if (beepIntervalRef.current) return;

    function beep() {
      const ctx = audioCtxRef.current;
      if (!ctx || ctx.state !== "running") return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.value = 880; // A5
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    }

    beep(); // immediate first beep
    beepIntervalRef.current = setInterval(beep, 1500); // repeat every 1.5s
  }

  function stopBeep() {
    if (beepIntervalRef.current) {
      clearInterval(beepIntervalRef.current);
      beepIntervalRef.current = null;
    }
  }

  async function acknowledge(id: string) {
    await fetch("/api/alerts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ requestId: id }),
    });
    setAlerts((prev) => prev.filter((a) => a.id !== id));
    router.refresh();
  }

  return (
    <>
      {/* Audio unlock banner: disappears once user taps/clicks */}
      {!audioEnabled && (
        <div
          onClick={() => {
            if (audioCtxRef.current && audioCtxRef.current.state === "suspended") {
              audioCtxRef.current.resume();
            }
            setAudioEnabled(true);
          }}
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex cursor-pointer items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-800 shadow-lg transition hover:bg-amber-100 animate-in fade-in slide-in-from-bottom duration-300"
        >
          <VolumeX className="h-4 w-4 text-amber-600 animate-bounce" />
          <span>Tap anywhere once to enable alert sounds.</span>
        </div>
      )}

      {/* Fullscreen urgent alarm overlay */}
      {alerts.length > 0 && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-red-950/90 backdrop-blur-md p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto">
            <div className="mb-6 flex items-center justify-center gap-3 text-white">
              <AlertTriangle size={32} className="animate-pulse" />
              <h1 className="text-2xl font-bold">Incoming blood request</h1>
            </div>

            <div className="space-y-4">
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  className="rounded-3xl border-4 border-red-400 bg-white p-6 shadow-2xl"
                >
                  <div className="mb-4 flex items-start justify-between gap-4">
                    <div>
                      <div className="font-mono text-sm font-semibold text-red-600">
                        {alert.requestCode}
                      </div>
                      <div className="mt-1 text-3xl font-bold text-gray-900">
                        {bloodTypeLabels[alert.bloodType]}
                      </div>
                      <div className="mt-1 text-sm text-gray-600">
                        {alert.unitsNeeded} unit{alert.unitsNeeded > 1 && "s"} needed
                      </div>
                    </div>
                    <div className="rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-700">
                      {alert.urgency}
                    </div>
                  </div>

                  <button
                    onClick={() => acknowledge(alert.id)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-500 to-rose-600 py-4 text-lg font-bold text-white shadow-lg transition hover:brightness-110"
                  >
                    <Check size={22} />
                    Acknowledge & Accept Transfer
                  </button>
                </div>
              ))}
            </div>

            <p className="mt-6 text-center text-sm text-red-100/70">
              The alarm will continue until every request is acknowledged.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
