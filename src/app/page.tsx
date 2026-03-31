"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const NETWORK_POINTS = [
  { left: "8%", top: "20%" },
  { left: "15%", top: "42%" },
  { left: "28%", top: "16%" },
  { left: "33%", top: "55%" },
  { left: "48%", top: "24%" },
  { left: "58%", top: "48%" },
  { left: "71%", top: "18%" },
  { left: "76%", top: "58%" },
  { left: "90%", top: "33%" },
];

type GesturePhase = "idle" | "open" | "half_grip" | "full_grip" | "release";

const GESTURE_LABELS: Record<GesturePhase, string> = {
  idle: "GESTURE: IDLE",
  open: "GESTURE: OPEN PALM",
  half_grip: "GESTURE: HALF GRIP",
  full_grip: "GESTURE: FULL GRIP",
  release: "GESTURE: RELEASE",
};

function RealHandPov({
  intentDetected,
  limbActivation,
  feedbackFlash,
  gesturePhase,
}: {
  intentDetected: boolean;
  limbActivation: number;
  feedbackFlash: boolean;
  gesturePhase: GesturePhase;
}) {
  const [phase, setPhase] = useState(0);
  const activation = limbActivation / 100;
  const activeMotion = intentDetected || gesturePhase === "release";
  const handOpacity = activeMotion ? 0.98 : 0.56;
  const wave = Math.sin(phase * 0.08);
  const waveFast = Math.sin(phase * 0.18);

  let curlMult = 0.15;
  if (gesturePhase === "open") curlMult = 0.35;
  if (gesturePhase === "half_grip") curlMult = 0.6;
  if (gesturePhase === "full_grip") curlMult = 1;
  if (gesturePhase === "release") curlMult = Math.max(0.2, 0.18 + activation * 0.82);
  const curlBase = 40 * curlMult * (activeMotion ? 1 : 0.28);
  const curl = curlBase + (activeMotion ? wave * 2.2 : wave * 0.8);
  const fingerCurlX = -curl * 1.85;
  const thumbCurlMix = -28 - curl * 0.95 - wave * 2.8;

  const lift = activeMotion ? 12 - limbActivation * 0.12 + wave * 5 : 18 + wave * 1.5;
  const frameGlow = intentDetected ? "shadow-[0_0_70px_rgba(0,229,255,0.36)]" : "";
  const shake =
    gesturePhase === "release"
      ? waveFast * (1.4 + activation * 2)
      : activeMotion
        ? waveFast * (2 + activation * 3.5)
        : waveFast * 0.45;
  const yaw =
    gesturePhase === "half_grip"
      ? -18 + activation * 22 + wave * 2.8
      : gesturePhase === "full_grip"
        ? -12 + activation * 28 + wave * 2.2
        : gesturePhase === "release"
          ? -22 + activation * 18 + wave * 3.2
          : activeMotion
            ? -20 + activation * 24 + wave * 2.4
            : -16 + wave * 1.2;
  const roll =
    gesturePhase === "full_grip"
      ? -14 + activation * 18 + waveFast * 4
      : gesturePhase === "release"
        ? -6 - (1 - activation) * 12 + waveFast * 3
        : activeMotion
          ? -10 + activation * 14 + waveFast * 4
          : -8 + waveFast * 1.2;
  const pitch = activeMotion ? -6 - activation * 26 + wave * 3.5 : -2 + wave * 1.2;

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      setPhase((prev) => prev + 1);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      className={`relative h-[420px] overflow-hidden rounded-2xl border bg-black transition ${
        feedbackFlash
          ? "border-[#FFC107]/70 shadow-[0_0_55px_rgba(255,193,7,0.28)]"
          : "border-white/10"
      } ${frameGlow}`}
    >
      <div className="h-full w-full bg-[radial-gradient(circle_at_20%_10%,#355173,transparent_38%),radial-gradient(circle_at_80%_30%,#1f4f61,transparent_40%),linear-gradient(160deg,#080d12,#020304)]" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.4),transparent_28%,transparent_72%,rgba(0,0,0,0.5))]" />
      <div className="pointer-events-none absolute inset-0 opacity-25 [background:repeating-linear-gradient(0deg,rgba(255,255,255,0.06)_0px,rgba(255,255,255,0.06)_1px,transparent_1px,transparent_4px)]" />
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/35" />
        <div className="absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#00E5FF]/70 animate-pulse" />
        <div className="absolute left-1/2 top-[60%] h-[2px] w-[74%] -translate-x-1/2 bg-[#00E5FF]/50" />
        <div
          className="absolute left-[13%] top-[60%] h-[2px] w-24 bg-[#FFC107] transition-all duration-500"
          style={{ width: `${16 + activation * 44}%` }}
        />
      </div>

      <div
        className="pointer-events-none absolute bottom-6 right-8 h-[300px] w-[220px]"
        style={{
          transform: `translate(${shake}px, ${lift}px) perspective(900px) rotateX(${pitch}deg) rotateZ(${yaw}deg) rotateY(${roll * 0.35}deg)`,
          transformOrigin: "28% 88%",
          transformStyle: "preserve-3d",
        }}
      >
        <div
          className="absolute bottom-0 left-[68px] h-[110px] w-[78px] rounded-[34px] bg-[linear-gradient(170deg,#d8a985,#b37958)]"
          style={{
            opacity: handOpacity,
            boxShadow: "inset -8px -10px 18px rgba(80,36,16,0.25), inset 6px 6px 16px rgba(255,224,196,0.3)",
          }}
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            transform: `rotateZ(${roll}deg)`,
            transformOrigin: "50% 92%",
            transformStyle: "preserve-3d",
          }}
        >
        <div
          className="absolute bottom-[84px] left-[40px] h-[108px] w-[146px] rounded-[50px] bg-[linear-gradient(160deg,#e1b28f,#b77d5c)]"
          style={{
            opacity: handOpacity,
          }}
        />
        {[
          { left: 44, height: 92, width: 30, curlBoost: 1 },
          { left: 78, height: 110, width: 32, curlBoost: 1.08 },
          { left: 114, height: 102, width: 31, curlBoost: 1.02 },
          { left: 146, height: 82, width: 28, curlBoost: 0.92 },
        ].map((finger) => (
          <div
            key={finger.left}
            className="absolute bottom-[168px] rounded-[24px] bg-[linear-gradient(160deg,#e6b895,#b87f5e)]"
            style={{
              left: `${finger.left}px`,
              width: `${finger.width}px`,
              height: `${finger.height}px`,
              opacity: handOpacity,
              transform: `rotateX(${fingerCurlX * finger.curlBoost}deg) rotateZ(${(curl * 0.45 + wave * 2.2) * finger.curlBoost}deg) translateY(${(activeMotion ? activation * 14 : 0) + Math.abs(waveFast) * 3}px)`,
              transformOrigin: "bottom center",
              backfaceVisibility: "hidden",
            }}
          />
        ))}
        <div
          className="absolute bottom-[130px] left-[14px] h-[78px] w-[56px] rounded-[28px] bg-[linear-gradient(160deg,#e3b28d,#b57a58)]"
          style={{
            opacity: handOpacity,
            transform: `rotateX(${fingerCurlX * 0.75}deg) rotateZ(${thumbCurlMix}deg) translateY(${(activeMotion ? activation * 10 : 0) + Math.abs(wave) * 2}px)`,
            transformOrigin: "bottom right",
            backfaceVisibility: "hidden",
          }}
        />

        {(intentDetected || gesturePhase === "release") && (
          <div
            className="absolute inset-0 rounded-[54px] border border-[#00E5FF]/70"
            style={{
              boxShadow: "0 0 42px rgba(0,229,255,0.55)",
              opacity: Math.min(0.95, 0.2 + activation * (gesturePhase === "release" ? 0.5 : 0.75)),
            }}
          />
        )}
        </div>
      </div>

      <div className="absolute left-4 top-4 rounded border border-[#00E5FF]/35 bg-black/60 px-3 py-2 font-mono text-xs text-white/85">
        NEUROSYNC // POV FEED
      </div>
      <div className="absolute right-4 top-4 rounded border border-[#FFC107]/45 bg-black/60 px-3 py-2 font-mono text-xs text-[#FFC107]">
        Assist: {limbActivation.toFixed(0)}%
      </div>
      <div className="absolute bottom-4 left-4 rounded border border-white/20 bg-black/50 px-3 py-2 font-mono text-[11px] text-white/80">
        {GESTURE_LABELS[gesturePhase]} | {intentDetected ? "MOTOR LOCK" : "WAITING"} | {limbActivation.toFixed(0)}%
      </div>
      <div className="absolute bottom-4 right-4 font-mono text-[11px] text-[#00E5FF]/80">REHAB SESSION // LIVE</div>
    </div>
  );
}

function DashboardCard({
  label,
  value,
  accent = "text-[#00E5FF]",
}: {
  label: string;
  value: string;
  accent?: string;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-4">
      <p className="text-xs uppercase tracking-[0.24em] text-white/60">{label}</p>
      <p className={`mt-2 font-mono text-2xl font-semibold ${accent}`}>{value}</p>
    </div>
  );
}

const BUS_PATH_FORWARD =
  "M 24 36 C 160 10 340 64 520 36 S 760 8 876 36";
const BUS_PATH_FEEDBACK =
  "M 876 92 C 740 118 560 64 380 92 S 140 120 24 92";

const STAGE_THRESHOLDS = [25, 35, 45, 60, 75] as const;

function ProcessFlowVisual({
  neuralIntent,
  limbActivation,
  intentDetected,
  demoStarted,
}: {
  neuralIntent: number;
  limbActivation: number;
  intentDetected: boolean;
  demoStarted: boolean;
}) {
  const energy = demoStarted ? 1 : 0.35;
  const forwardSec = Math.max(0.72, 2.85 - neuralIntent * 0.024) / energy;
  const feedbackSec = Math.max(0.82, 2.95 - limbActivation * 0.022) / energy;
  const feedbackStrength = intentDetected ? Math.min(1, 0.35 + limbActivation / 100) : 0.12;

  const stages = [
    { title: "Motor Cortex", sub: "Intent Generated", active: neuralIntent > 25, ms: 8 },
    { title: "EEG Layer", sub: "Signal Captured", active: neuralIntent > 35, ms: 11 },
    { title: "AI Decoder", sub: "Confidence Classified", active: neuralIntent > 45, ms: 18 },
    { title: "MR Engine", sub: "Virtual Motion Rendered", active: neuralIntent > 60, ms: 24 },
    { title: "Limb + Feedback", sub: "Afferent Loop Closed", active: intentDetected, ms: 31 },
  ];

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#0c1218] via-[#080d12] to-[#06090c] p-6 shadow-[inset_80px_0_120px_rgba(0,229,255,0.04)]">
      <div className="pointer-events-none absolute inset-0 opacity-40 [background:radial-gradient(ellipse_at_50%_0%,rgba(0,229,255,0.12),transparent_55%),repeating-linear-gradient(90deg,transparent,transparent_31px,rgba(0,229,255,0.04)_32px)]" />

      <p className="relative font-mono text-xs uppercase tracking-[0.24em] text-[#00E5FF]">
        Signal Orchestration View
      </p>
      <h3 className="relative mt-2 text-2xl font-bold md:text-3xl">
        How Signals Move Across Brain and Machines
      </h3>
      <p className="relative mt-3 max-w-4xl text-white/75">
        Feedforward bus carries decoded motor commands; afferent bus returns multisensory feedback for
        cortical reinforcement. Packet speed scales with confidence and assist level.
      </p>

      <div className="relative mt-6 grid gap-3 md:grid-cols-5">
        {stages.map((node, index) => {
          const threshold = STAGE_THRESHOLDS[index] ?? 30;
          const fill = Math.min(100, (neuralIntent / threshold) * 100);
          return (
            <div
              key={node.title}
              className={`rounded-xl border p-3 transition-shadow duration-300 ${
                node.active
                  ? "border-[#00E5FF]/80 bg-[#00E5FF]/12 shadow-[0_0_24px_rgba(0,229,255,0.25),inset_0_1px_0_rgba(255,255,255,0.08)]"
                  : "border-white/10 bg-black/40"
              }`}
            >
              <div className="mb-2 flex items-center justify-between gap-1">
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                    node.active ? "bg-[#00E5FF] shadow-[0_0_8px_#00E5FF]" : "bg-white/25"
                  }`}
                />
                <span className="font-mono text-[9px] text-white/40">
                  {node.active ? `${node.ms + Math.round(neuralIntent * 0.08)} ms` : "—"}
                </span>
              </div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/55">
                {node.title}
              </p>
              <p className="mt-1 text-xs leading-snug text-white/85">{node.sub}</p>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    node.active
                      ? "bg-gradient-to-r from-[#00E5FF] to-[#4df0ff]"
                      : "bg-white/20"
                  }`}
                  style={{ width: `${node.active ? fill : fill * 0.35}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="relative mt-5 overflow-hidden rounded-xl border border-white/10 bg-[#05080c]">
        <div className="flex items-center justify-between border-b border-white/10 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-white/50">
          <span>Feedforward PHY · EEG → Decoder → MR</span>
          <span>Feedback PHY · Limb → Cortex</span>
        </div>

        <div className="relative w-full px-1">
          <svg
            className="h-[132px] w-full md:h-[148px]"
            viewBox="0 0 900 132"
            preserveAspectRatio="xMidYMid meet"
            role="img"
            aria-label="Animated signal buses"
          >
            <defs>
              <linearGradient id="orchCyan" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#003844" stopOpacity="0.9" />
                <stop offset="45%" stopColor="#00E5FF" stopOpacity="1" />
                <stop offset="100%" stopColor="#008799" stopOpacity="0.85" />
              </linearGradient>
              <linearGradient id="orchAmber" x1="100%" y1="0%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#664b00" stopOpacity="0.9" />
                <stop offset="50%" stopColor="#FFC107" stopOpacity="1" />
                <stop offset="100%" stopColor="#996f00" stopOpacity="0.85" />
              </linearGradient>
              <filter id="orchGlowCyan" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="1.8" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="orchGlowGold" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="1.8" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <text x="24" y="22" fill="rgba(240,240,240,0.55)" fontSize="11" fontFamily="monospace">
              Feedforward — motor command packets (cortex → MR)
            </text>
            <text x="24" y="128" fill="rgba(240,240,240,0.45)" fontSize="10" fontFamily="monospace">
              Timeline sync · packets spaced by decode window
            </text>

            <path
              d={BUS_PATH_FORWARD}
              fill="none"
              stroke="url(#orchCyan)"
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity={0.22 * energy}
              className="[animation:neuro-bus-march_1.8s_linear_infinite]"
              style={{ strokeDasharray: "10 8" }}
            />
            <path
              d={BUS_PATH_FORWARD}
              fill="none"
              stroke="#00E5FF"
              strokeWidth="1.4"
              strokeLinecap="round"
              opacity={0.45 * energy}
            />

            <text x="24" y="58" fill="rgba(240,240,240,0.5)" fontSize="11" fontFamily="monospace">
              Afferent — feedback packets (limb → cortex)
            </text>

            <path
              d={BUS_PATH_FEEDBACK}
              fill="none"
              stroke="url(#orchAmber)"
              strokeWidth="2"
              strokeLinecap="round"
              opacity={0.18 * energy * feedbackStrength}
              className="[animation:neuro-bus-march_2.2s_linear_infinite]"
              style={{ strokeDasharray: "8 10" }}
            />
            <path
              d={BUS_PATH_FEEDBACK}
              fill="none"
              stroke="#FFC107"
              strokeWidth="1.2"
              strokeLinecap="round"
              opacity={0.35 * energy * Math.max(0.35, feedbackStrength)}
            />

            {[0.08, 0.28, 0.48, 0.68, 0.88].map((t, i) => {
              const xa = 24 + (876 - 24) * t;
              const ya = 36 + Math.sin((i + 1) * 0.7) * 2;
              const lit = neuralIntent > STAGE_THRESHOLDS[Math.min(i, 4)] || (i === 4 && intentDetected);
              return (
                <g key={`tap-f-${i}`}>
                  <circle cx={xa} cy={ya} r={lit ? 5 : 3} fill="none" stroke="#00E5FF" strokeWidth={lit ? 1.2 : 0.6} opacity={lit ? 0.95 : 0.35} />
                  <circle cx={xa} cy={ya} r={1.6} fill="#00E5FF" opacity={lit ? 1 : 0.35} />
                </g>
              );
            })}

            {[0.12, 0.38, 0.62, 0.86].map((t, i) => {
              const xa = 876 - (876 - 24) * t;
              const ya = 92 - Math.sin(i * 0.8) * 2;
              const lit = intentDetected && limbActivation > 20 + i * 15;
              return (
                <g key={`tap-b-${i}`}>
                  <circle cx={xa} cy={ya} r={lit ? 4.5 : 2.5} fill="none" stroke="#FFC107" strokeWidth={lit ? 1 : 0.5} opacity={lit ? 0.9 : 0.28} />
                  <circle cx={xa} cy={ya} r={1.4} fill="#FFC107" opacity={lit ? 1 : 0.28} />
                </g>
              );
            })}

            {neuralIntent > 18 &&
              [0, 1, 2, 3].map((i) => (
                <g key={`pkt-f-${i}`} opacity={0.15 + (neuralIntent / 100) * 0.85}>
                  <circle r="6" fill="#00E5FF" filter="url(#orchGlowCyan)" opacity="0.35">
                    <animateMotion
                      dur={`${forwardSec}s`}
                      repeatCount="indefinite"
                      path={BUS_PATH_FORWARD}
                      begin={`${i * 0.38}s`}
                      calcMode="spline"
                      keySplines="0.42 0 0.2 1"
                      keyTimes="0;1"
                    />
                  </circle>
                  <circle r="3" fill="#F0F0F0" opacity="0.95">
                    <animateMotion
                      dur={`${forwardSec}s`}
                      repeatCount="indefinite"
                      path={BUS_PATH_FORWARD}
                      begin={`${i * 0.38}s`}
                      calcMode="spline"
                      keySplines="0.42 0 0.2 1"
                      keyTimes="0;1"
                    />
                  </circle>
                </g>
              ))}

            {intentDetected &&
              [0, 1, 2].map((i) => (
                <g key={`pkt-b-${i}`} opacity={feedbackStrength}>
                  <circle r="5.5" fill="#FFC107" filter="url(#orchGlowGold)" opacity="0.45">
                    <animateMotion
                      dur={`${feedbackSec}s`}
                      repeatCount="indefinite"
                      path={BUS_PATH_FEEDBACK}
                      begin={`${i * 0.42}s`}
                      calcMode="spline"
                      keySplines="0.42 0 0.2 1"
                      keyTimes="0;1"
                    />
                  </circle>
                  <circle r="2.6" fill="#FFF8E1" opacity="0.95">
                    <animateMotion
                      dur={`${feedbackSec}s`}
                      repeatCount="indefinite"
                      path={BUS_PATH_FEEDBACK}
                      begin={`${i * 0.42}s`}
                      calcMode="spline"
                      keySplines="0.42 0 0.2 1"
                      keyTimes="0;1"
                    />
                  </circle>
                </g>
              ))}
          </svg>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const INTENT_THRESHOLD = 75;
  const [demoStarted, setDemoStarted] = useState(false);
  const [demoInitializing, setDemoInitializing] = useState(false);
  const [status, setStatus] = useState("Waiting for intent...");
  const [neuralIntent, setNeuralIntent] = useState(0);
  const [limbActivation, setLimbActivation] = useState(0);
  const [inputMode, setInputMode] = useState<"simulated" | "keyboard">("simulated");
  const [isProcessing, setIsProcessing] = useState(false);
  const [intentDetected, setIntentDetected] = useState(false);
  const [successfulAttempts, setSuccessfulAttempts] = useState(0);
  const [attemptCount, setAttemptCount] = useState(0);
  const [brainActivationScore, setBrainActivationScore] = useState(18);
  const [feedbackFlash, setFeedbackFlash] = useState(false);
  const [recoveryProgress, setRecoveryProgress] = useState(0);
  const [signalData, setSignalData] = useState<number[]>([]);
  const [gesturePhase, setGesturePhase] = useState<GesturePhase>("idle");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gestureTimersRef = useRef<{
    grasp?: number;
    release?: number;
    hold?: number;
  }>({});

  const clearGestureTimers = useCallback(() => {
    const t = gestureTimersRef.current;
    if (t.grasp) window.clearInterval(t.grasp);
    if (t.release) window.clearInterval(t.release);
    if (t.hold) window.clearTimeout(t.hold);
    gestureTimersRef.current = {};
  }, []);

  const startDemo = () => {
    setDemoStarted(true);
    setDemoInitializing(true);
    setStatus("Initializing Neural Interface...");
    window.setTimeout(() => {
      setDemoInitializing(false);
      setStatus("Waiting for intent...");
    }, 1800);
  };

  const triggerNeuralAttempt = useCallback(() => {
    if (!demoStarted || demoInitializing) {
      return;
    }
    if (isProcessing) {
      return;
    }
    clearGestureTimers();
    setIsProcessing(true);
    setIntentDetected(false);
    setFeedbackFlash(false);
    setLimbActivation(0);
    setGesturePhase("idle");
    setAttemptCount((prev) => prev + 1);
    setStatus("Detecting...");

    const confidence = inputMode === "simulated" ? 70 + Math.random() * 30 : 62 + Math.random() * 38;
    const processingDelay = 550 + Math.random() * 500;

    window.setTimeout(() => {
      setNeuralIntent(confidence);
      const detected = confidence >= INTENT_THRESHOLD;
      setIntentDetected(detected);

      if (detected) {
        setSuccessfulAttempts((prev) => prev + 1);
        setBrainActivationScore((prev) => Math.min(100, prev * 0.72 + confidence * 0.28));
        setRecoveryProgress((prev) => Math.min(100, prev + 8));
        setStatus("Motor Cortex Activation Detected");
        setFeedbackFlash(true);
        if ("vibrate" in navigator) {
          navigator.vibrate(120);
        }
        const audioContext = new AudioContext();
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        oscillator.type = "triangle";
        oscillator.frequency.value = 520;
        gain.gain.value = 0.06;
        oscillator.connect(gain);
        gain.connect(audioContext.destination);
        oscillator.start();
        oscillator.stop(audioContext.currentTime + 0.11);
        window.setTimeout(() => setFeedbackFlash(false), 280);

        setGesturePhase("open");
        let frame = 0;
        const movement = window.setInterval(() => {
          frame += 1;
          const next = Math.min(100, frame * 7);
          setLimbActivation(next);
          if (next < 30) {
            setGesturePhase("open");
          } else if (next < 72) {
            setGesturePhase("half_grip");
          } else {
            setGesturePhase("full_grip");
          }
          if (frame >= 15) {
            window.clearInterval(movement);
            gestureTimersRef.current.grasp = undefined;
            setLimbActivation(100);
            setGesturePhase("full_grip");
            const hold = window.setTimeout(() => {
              setGesturePhase("release");
              let value = 100;
              const releaseLoop = window.setInterval(() => {
                value -= 9;
                if (value <= 0) {
                  setLimbActivation(0);
                  setGesturePhase("idle");
                  setIntentDetected(false);
                  setStatus("Waiting for intent...");
                  window.clearInterval(releaseLoop);
                  gestureTimersRef.current.release = undefined;
                } else {
                  setLimbActivation(value);
                }
              }, 52);
              gestureTimersRef.current.release = releaseLoop;
              gestureTimersRef.current.hold = undefined;
            }, 600);
            gestureTimersRef.current.hold = hold;
          }
        }, 52);
        gestureTimersRef.current.grasp = movement;
      } else {
        setStatus("Intent below threshold");
        setLimbActivation(0);
        setGesturePhase("idle");
      }
      setIsProcessing(false);
    }, processingDelay);
  }, [INTENT_THRESHOLD, clearGestureTimers, demoInitializing, demoStarted, inputMode, isProcessing]);

  useEffect(() => {
    return () => {
      clearGestureTimers();
    };
  }, [clearGestureTimers]);

  useEffect(() => {
    if (!demoStarted || demoInitializing) {
      return;
    }
    const liveSignal = window.setInterval(() => {
      setSignalData((prev) => {
        const base = 46 + Math.sin(Date.now() * 0.008) * 8;
        const intentPulse = intentDetected ? 18 : 0;
        const val = Math.max(10, Math.min(95, base + (Math.random() * 18 - 9) + intentPulse));
        const next = [...prev, val];
        return next.length > 70 ? next.slice(next.length - 70) : next;
      });
    }, 90);
    return () => window.clearInterval(liveSignal);
  }, [demoInitializing, demoStarted, intentDetected]);

  useEffect(() => {
    const onKeyPress = (event: KeyboardEvent) => {
      if (inputMode === "keyboard" && event.code === "Space") {
        event.preventDefault();
        triggerNeuralAttempt();
      }
    };
    window.addEventListener("keydown", onKeyPress);
    return () => window.removeEventListener("keydown", onKeyPress);
  }, [inputMode, triggerNeuralAttempt]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }

    const resize = () => {
      const ratio = window.devicePixelRatio || 1;
      canvas.width = canvas.clientWidth * ratio;
      canvas.height = canvas.clientHeight * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    let raf = 0;
    const animate = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      const gradient = ctx.createLinearGradient(0, 0, w, 0);
      gradient.addColorStop(0, "rgba(0, 229, 255, 0.3)");
      gradient.addColorStop(0.5, "rgba(0, 229, 255, 1)");
      gradient.addColorStop(1, "rgba(255, 193, 7, 0.6)");
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 1.8;
      ctx.beginPath();

      if (signalData.length > 1) {
        const step = w / Math.max(1, signalData.length - 1);
        for (let i = 0; i < signalData.length; i += 1) {
          const x = i * step;
          const y = h - (signalData[i] / 100) * h;
          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
      } else {
        ctx.moveTo(0, h * 0.55);
        ctx.lineTo(w, h * 0.55);
      }

      ctx.stroke();

      ctx.strokeStyle = "rgba(255,255,255,0.15)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.55);
      ctx.lineTo(w, h * 0.55);
      ctx.stroke();

      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [signalData]);

  return (
    <main className="neural-grid min-h-screen bg-[#121212] text-[#F0F0F0]">
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="pointer-events-none absolute inset-0">
          {NETWORK_POINTS.map((point, i) => (
            <span
              key={`${point.left}-${point.top}`}
              className="absolute h-2 w-2 rounded-full bg-[#00E5FF]/70 animate-pulse"
              style={{ left: point.left, top: point.top, animationDelay: `${i * 120}ms` }}
            />
          ))}
        </div>
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 lg:grid-cols-2 lg:py-16">
          <div className="flex flex-col justify-center">
            <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#00E5FF]">
              NeuroSync
            </p>
            <h1 className="mt-4 text-5xl font-bold leading-tight md:text-6xl">
              Rewiring the Brain
              <span className="block text-[#00E5FF]">Through Intent</span>
            </h1>
            <p className="mt-5 max-w-xl text-base text-white/75 md:text-lg">
              A hackathon-ready simulation of closed-loop stroke rehab: intent is detected, decoded,
              visualized, and reinforced in one real-time digital mirror therapy flow.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                onClick={startDemo}
                className="rounded-md bg-[#00E5FF] px-5 py-3 font-semibold text-black transition hover:bg-cyan-300"
              >
                Start Demo
              </button>
              <p className="font-mono text-sm text-[#FFC107]">{status}</p>
            </div>
          </div>

          <div className="h-[300px] rounded-2xl border border-white/10 bg-gradient-to-b from-white/8 to-black/40 p-5">
            <p className="font-mono text-xs uppercase tracking-[0.24em] text-[#00E5FF]">Demo Flow</p>
            <ol className="mt-4 space-y-3 text-sm text-white/80">
              <li>1. Initializing Neural Interface...</li>
              <li>2. Live signal graph starts</li>
              <li>3. Click Think to Move</li>
              <li>4. AI threshold checks confidence</li>
              <li>5. Open palm → half grip → full grip → release</li>
            </ol>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-6 py-10 lg:grid-cols-2">
        <div className="flex flex-col justify-center">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#00E5FF]">
            Live Demo / Input Layer
          </p>
          <h2 className="mt-4 text-3xl font-bold md:text-4xl">
            Intent to Move {"->"} Detect {"->"} Move
          </h2>
          <p className="mt-4 max-w-xl text-white/75">
            Use simulated BCI or keyboard-focus mode. The detector applies confidence scoring and a
            threshold gate before allowing movement.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <button
              onClick={() => setInputMode("simulated")}
              className={`rounded border px-3 py-1.5 font-mono text-xs uppercase tracking-[0.18em] ${
                inputMode === "simulated"
                  ? "border-[#00E5FF] bg-[#00E5FF]/15 text-[#00E5FF]"
                  : "border-white/20 text-white/70"
              }`}
            >
              Option 2: Simulated BCI
            </button>
            <button
              onClick={() => setInputMode("keyboard")}
              className={`rounded border px-3 py-1.5 font-mono text-xs uppercase tracking-[0.18em] ${
                inputMode === "keyboard"
                  ? "border-[#00E5FF] bg-[#00E5FF]/15 text-[#00E5FF]"
                  : "border-white/20 text-white/70"
              }`}
            >
              Option 2: Keyboard Focus
            </button>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              onClick={triggerNeuralAttempt}
              disabled={!demoStarted || demoInitializing}
              className="rounded-md bg-[#00E5FF] px-5 py-3 font-semibold text-black transition hover:bg-cyan-300"
            >
              Think to Move
            </button>
            <button
              onClick={() => {
                clearGestureTimers();
                setNeuralIntent(0);
                setLimbActivation(0);
                setGesturePhase("idle");
                setIntentDetected(false);
                setFeedbackFlash(false);
                setIsProcessing(false);
                setStatus("Waiting for intent...");
              }}
              className="rounded-md border border-white/20 px-5 py-3 text-white transition hover:border-[#FFC107] hover:text-[#FFC107]"
            >
              Reset Simulation
            </button>
            <p className="font-mono text-sm text-[#FFC107]">
              Confidence: {neuralIntent.toFixed(0)}%
            </p>
            <p className={`font-mono text-sm ${intentDetected ? "text-[#00E5FF]" : "text-white/60"}`}>
              {isProcessing
                ? "Status: Detecting..."
                : intentDetected
                  ? "Neural Pathway Reinforced -> Limb unlocked"
                  : "Status: Waiting for intent..."}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-black/25 p-3">
          <p className="mb-2 font-mono text-xs uppercase tracking-[0.24em] text-[#00E5FF]">
            Cinematic Presentation Mode
          </p>
          <RealHandPov
            intentDetected={intentDetected}
            limbActivation={limbActivation}
            feedbackFlash={feedbackFlash}
            gesturePhase={gesturePhase}
          />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-8">
        <ProcessFlowVisual
          neuralIntent={neuralIntent}
          limbActivation={limbActivation}
          intentDetected={intentDetected}
          demoStarted={demoStarted}
        />
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-8">
        <div className="rounded-2xl border border-white/10 bg-black/30 p-5">
          <p className="font-mono text-xs uppercase tracking-[0.24em] text-[#00E5FF]">
            Feedback Dashboard
          </p>
          <div className="mb-4 grid gap-4 md:grid-cols-4">
            <DashboardCard label="Brain Activation Score" value={`${brainActivationScore.toFixed(1)}%`} />
            <DashboardCard label="Successful Attempts" value={`${successfulAttempts}/${attemptCount}`} />
            <DashboardCard label="Intent Confidence" value={`${neuralIntent.toFixed(0)}%`} />
            <DashboardCard
              label="Recovery Progress"
              value={`${recoveryProgress.toFixed(0)}%`}
              accent="text-[#FFC107]"
            />
          </div>
          <canvas ref={canvasRef} className="h-56 w-full rounded-xl border border-white/10 bg-[#090d10]" />
          <div className="mt-4">
            <p className="mb-2 font-mono text-xs text-white/70">
              Neural Activation: {brainActivationScore.toFixed(0)}%
            </p>
            <div className="h-2 w-full rounded-full bg-white/10">
              <div
                className="h-2 rounded-full bg-gradient-to-r from-[#00E5FF] to-[#FFC107]"
                style={{ width: `${brainActivationScore}%` }}
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
