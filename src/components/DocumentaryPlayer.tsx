import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Captions,
  FastForward,
  Music,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { AnimationMetadata } from '../types/history';

interface DocumentaryPlayerProps {
  animation: AnimationMetadata;
  initialChapterIndex?: number;
}

function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export const DocumentaryPlayer: React.FC<DocumentaryPlayerProps> = ({
  animation,
  initialChapterIndex = 0,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<1 | 1.5>(1);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [musicEnabled, setMusicEnabled] = useState(false);

  const chapterStarts = useMemo(() => {
    const starts: number[] = [];
    let acc = 0;
    for (const ch of animation.chapters) {
      starts.push(acc);
      acc += ch.durationSeconds;
    }
    return starts;
  }, [animation.chapters]);

  const totalDuration = useMemo(
    () => animation.chapters.reduce((sum, c) => sum + c.durationSeconds, 0),
    [animation.chapters]
  );

  const [elapsed, setElapsed] = useState(() => chapterStarts[initialChapterIndex] ?? 0);
  const elapsedRef = useRef(elapsed);
  elapsedRef.current = elapsed;

  const currentChapterIndex = useMemo(() => {
    for (let i = chapterStarts.length - 1; i >= 0; i--) {
      if (elapsed >= chapterStarts[i] - 0.05) return i;
    }
    return 0;
  }, [chapterStarts, elapsed]);

  const currentChapter = animation.chapters[currentChapterIndex] ?? animation.chapters[0];

  // Reset when animation switches
  useEffect(() => {
    setIsPlaying(false);
    setElapsed(chapterStarts[initialChapterIndex] ?? 0);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [animation.id, chapterStarts, initialChapterIndex]);

  // Ambient documentary Web Audio API synthesizer
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const musicTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!musicEnabled || !isPlaying) {
      if (masterGainRef.current && audioCtxRef.current) {
        masterGainRef.current.gain.setTargetAtTime(0, audioCtxRef.current.currentTime, 0.25);
      }
      if (musicTimerRef.current) {
        window.clearInterval(musicTimerRef.current);
        musicTimerRef.current = null;
      }
      return;
    }

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => undefined);
    }

    if (!masterGainRef.current) {
      masterGainRef.current = ctx.createGain();
      masterGainRef.current.gain.value = 0;
      masterGainRef.current.connect(ctx.destination);
    }

    const master = masterGainRef.current;
    master.gain.setTargetAtTime(0.06, ctx.currentTime, 0.6);

    const playPadChord = (freqs: number[]) => {
      if (!audioCtxRef.current || !masterGainRef.current) return;
      const now = ctx.currentTime;
      for (const f of freqs) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.22, now + 1.2);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 4.4);
        osc.connect(g);
        g.connect(master);
        osc.start(now);
        osc.stop(now + 4.5);
      }
    };

    const chords = [
      [146.83, 220.0, 261.63], // Dm7 feel
      [130.81, 196.0, 246.94], // Cmaj7 feel
      [116.54, 174.61, 220.0], // Bbmaj7 feel
      [110.0, 164.81, 220.0],  // Am feel
    ];
    let idx = 0;
    playPadChord(chords[0]);
    musicTimerRef.current = window.setInterval(() => {
      idx = (idx + 1) % chords.length;
      playPadChord(chords[idx]);
    }, 4200);

    return () => {
      if (musicTimerRef.current) {
        window.clearInterval(musicTimerRef.current);
        musicTimerRef.current = null;
      }
    };
  }, [musicEnabled, isPlaying]);

  // Cleanup audio & speech on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (musicTimerRef.current) window.clearInterval(musicTimerRef.current);
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => undefined);
      }
    };
  }, []);

  // Voice-over narration synced to chapter changes
  const lastSpokenChapterRef = useRef<string | null>(null);
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (!isPlaying || !voiceEnabled) {
      window.speechSynthesis.cancel();
      if (!isPlaying) lastSpokenChapterRef.current = null;
      return;
    }

    const key = `${animation.id}:${currentChapter.id}`;
    if (lastSpokenChapterRef.current === key) return;
    lastSpokenChapterRef.current = key;

    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(currentChapter.narration);
    utter.rate = speed === 1.5 ? 1.15 : 0.96;
    utter.pitch = 0.95;
    utter.volume = 0.9;
    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) => /en-(GB|US)/i.test(v.lang) && /natural|google|daniel|aria|samantha/i.test(v.name)) ||
      voices.find((v) => v.lang.startsWith('en'));
    if (preferred) utter.voice = preferred;
    window.speechSynthesis.speak(utter);
  }, [animation.id, currentChapter, isPlaying, speed, voiceEnabled]);

  // Playback timer + Canvas 60fps renderer
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      if (isPlaying) {
        const next = elapsedRef.current + dt * speed;
        if (next >= totalDuration) {
          setElapsed(totalDuration);
          setIsPlaying(false);
        } else {
          setElapsed(next);
        }
      }

      drawScene(canvasRef.current, animation.id, elapsedRef.current, totalDuration, currentChapterIndex);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [animation.id, currentChapterIndex, isPlaying, speed, totalDuration]);

  const jumpToChapter = (index: number) => {
    lastSpokenChapterRef.current = null;
    setElapsed(chapterStarts[index] ?? 0);
  };

  const handleRestart = () => {
    lastSpokenChapterRef.current = null;
    setElapsed(0);
    setIsPlaying(true);
  };

  return (
    <div className="rounded-xl border border-[#C9A24D]/25 bg-[#0B111E] overflow-hidden shadow-2xl">
      {/* Top Archival Theatre Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-[#C9A24D]/15 bg-[#07090E]/80">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-mono-archival uppercase tracking-widest text-[#C9A24D]">
            <span className="inline-block w-2 h-2 rounded-full bg-[#C9A24D] animate-pulse" />
            <span>{animation.reconstructionNotice}</span>
          </div>
          <h3 className="font-serif-display text-lg sm:text-xl font-semibold text-[#F3EFE6] mt-0.5">
            {animation.title}
          </h3>
        </div>
        <span className="font-mono-archival text-xs px-2.5 py-1 rounded bg-[#131D31] border border-[#C9A24D]/25 text-[#DDB967]">
          {currentChapter.factTag}
        </span>
      </div>

      {/* Main 16:9 Canvas Stage */}
      <div className="relative aspect-video w-full bg-[#060910]">
        <canvas
          ref={canvasRef}
          width={960}
          height={540}
          className="w-full h-full block"
        />

        {/* Subtitles Overlay */}
        {showSubtitles && (
          <div className="pointer-events-none absolute inset-x-4 bottom-4 flex justify-center">
            <div className="max-w-3xl rounded-lg bg-[#07090E]/88 backdrop-blur-md border border-[#C9A24D]/25 px-4 py-2.5 text-center shadow-lg">
              <p className="text-xs sm:text-sm md:text-base text-[#F3EFE6] leading-relaxed">
                {currentChapter.subtitle}
              </p>
            </div>
          </div>
        )}

        {/* Click-to-play overlay when paused at start */}
        {!isPlaying && elapsed === 0 && (
          <button
            type="button"
            onClick={() => setIsPlaying(true)}
            aria-label="Play animated documentary reconstruction"
            className="absolute inset-0 flex flex-col items-center justify-center bg-[#07090E]/45 hover:bg-[#07090E]/30 transition-colors cursor-pointer group"
          >
            <div className="w-16 h-16 rounded-full bg-[#C9A24D] text-[#07090E] flex items-center justify-center shadow-xl group-hover:scale-105 transition-transform">
              <Play className="w-7 h-7 ml-1 fill-current" />
            </div>
            <span className="mt-3 text-xs font-mono-archival uppercase tracking-widest text-[#F3EFE6] bg-[#07090E]/80 px-3 py-1 rounded-full border border-[#C9A24D]/30">
              Start Visual Reconstruction ({animation.durationLabel})
            </span>
          </button>
        )}
      </div>

      {/* Timeline Scrubber & Controls */}
      <div className="px-4 py-3 bg-[#090D17] border-t border-[#C9A24D]/15 space-y-3">
        <div className="flex items-center gap-3">
          <span className="font-mono-archival text-xs text-[#B8B2A6] w-11">
            {formatClock(elapsed)}
          </span>
          <input
            type="range"
            min={0}
            max={totalDuration}
            step={0.1}
            value={elapsed}
            onChange={(e) => {
              lastSpokenChapterRef.current = null;
              setElapsed(Number(e.target.value));
            }}
            aria-label="Timeline scrubber"
            className="flex-1 accent-[#C9A24D] cursor-pointer h-1.5 bg-[#1B263D] rounded-lg"
          />
          <span className="font-mono-archival text-xs text-[#7D8596] w-11 text-right">
            {formatClock(totalDuration)}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#C9A24D] hover:bg-[#DDB967] text-[#07090E] font-medium text-xs transition-colors cursor-pointer"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#131D31] hover:bg-[#1B2842] text-[#B8B2A6] text-xs border border-white/10 transition-colors cursor-pointer"
              title="Restart reconstruction"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Restart</span>
            </button>
            <button
              type="button"
              onClick={() => setSpeed((s) => (s === 1 ? 1.5 : 1))}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#131D31] hover:bg-[#1B2842] text-[#B8B2A6] text-xs border border-white/10 transition-colors cursor-pointer font-mono-archival"
              title="Toggle playback speed"
            >
              <FastForward className="w-3.5 h-3.5" />
              <span>{speed}x</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setVoiceEnabled((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs border transition-colors cursor-pointer ${
                voiceEnabled
                  ? 'bg-[#C9A24D]/15 border-[#C9A24D]/40 text-[#DDB967]'
                  : 'bg-[#131D31] border-white/10 text-[#7D8596]'
              }`}
              title="Toggle voice-over narration"
            >
              {voiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>Voice-Over</span>
            </button>
            <button
              type="button"
              onClick={() => setMusicEnabled((m) => !m)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs border transition-colors cursor-pointer ${
                musicEnabled
                  ? 'bg-[#C9A24D]/15 border-[#C9A24D]/40 text-[#DDB967]'
                  : 'bg-[#131D31] border-white/10 text-[#7D8596]'
              }`}
              title="Toggle ambient documentary music"
            >
              <Music className="w-3.5 h-3.5" />
              <span>Score</span>
            </button>
            <button
              type="button"
              onClick={() => setShowSubtitles((s) => !s)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs border transition-colors cursor-pointer ${
                showSubtitles
                  ? 'bg-[#C9A24D]/15 border-[#C9A24D]/40 text-[#DDB967]'
                  : 'bg-[#131D31] border-white/10 text-[#7D8596]'
              }`}
              title="Toggle subtitles"
            >
              <Captions className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Subtitles</span>
            </button>
          </div>
        </div>

        {/* Chapter Pills */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 pt-1">
          {animation.chapters.map((ch, idx) => {
            const active = idx === currentChapterIndex;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => jumpToChapter(idx)}
                className={`text-left px-3 py-2 rounded-lg border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#16223A] border-[#C9A24D]/60 text-[#F3EFE6]'
                    : 'bg-[#0D1424] border-white/8 text-[#969EB0] hover:border-[#C9A24D]/30 hover:text-[#F3EFE6]'
                }`}
              >
                <div className="font-mono-archival text-[10px] text-[#C9A24D]">{ch.timestampLabel}</div>
                <div className="text-xs font-medium truncate mt-0.5">{ch.title}</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 60fps Canvas Documentary Rendering Engine
 * ========================================================================== */

function drawGrid(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.strokeStyle = 'rgba(201, 162, 77, 0.08)';
  ctx.lineWidth = 1;
  for (let x = 60; x < w; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 60; y < h; y += 60) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
}

function drawBadge(ctx: CanvasRenderingContext2D, x: number, y: number, label: string, sub?: string) {
  ctx.save();
  ctx.font = '600 12px "JetBrains Mono", monospace';
  const tw = ctx.measureText(label).width;
  const sw = sub ? ctx.measureText(sub).width : 0;
  const boxW = Math.max(tw, sw) + 18;
  const boxH = sub ? 40 : 24;
  ctx.fillStyle = 'rgba(7, 9, 14, 0.85)';
  ctx.strokeStyle = 'rgba(201, 162, 77, 0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x, y, boxW, boxH, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#F3EFE6';
  ctx.fillText(label, x + 9, y + 16);
  if (sub) {
    ctx.fillStyle = '#C9A24D';
    ctx.font = '400 10px "JetBrains Mono", monospace';
    ctx.fillText(sub, x + 9, y + 32);
  }
  ctx.restore();
}

function drawScene(
  canvas: HTMLCanvasElement | null,
  id: AnimationMetadata['id'],
  elapsed: number,
  total: number,
  chapterIdx: number
) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  const p = Math.min(1, Math.max(0, elapsed / Math.max(1, total)));

  // Background deep navy ocean/archival gradient
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#070B14');
  bg.addColorStop(1, '#0C1526');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  drawGrid(ctx, w, h);

  if (id === 'bermuda-triangle') drawBermuda(ctx, w, h, elapsed, p, chapterIdx);
  else if (id === 'titanic') drawTitanic(ctx, w, h, elapsed, p, chapterIdx);
  else if (id === 'pompeii') drawPompeii(ctx, w, h, elapsed, p, chapterIdx);
  else drawMh370(ctx, w, h, elapsed, p, chapterIdx);

  // Subtle corner frame marks
  ctx.strokeStyle = 'rgba(201, 162, 77, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(14, 14, w - 28, h - 28);
}

function drawBermuda(
  ctx: CanvasRenderingContext2D,
  _w: number,
  _h: number,
  t: number,
  _p: number,
  chapterIdx: number
) {
  // Stylized Atlantic coastlines (Florida left, Cuba/Hispaniola bottom, Bermuda upper right)
  ctx.fillStyle = '#18243D';
  ctx.strokeStyle = 'rgba(201, 162, 77, 0.35)';
  ctx.lineWidth = 1.5;

  // Florida peninsula
  ctx.beginPath();
  ctx.moveTo(40, 40);
  ctx.lineTo(175, 40);
  ctx.lineTo(195, 160);
  ctx.lineTo(225, 255);
  ctx.lineTo(200, 290);
  ctx.lineTo(170, 250);
  ctx.lineTo(140, 175);
  ctx.lineTo(40, 150);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bahamas & Greater Antilles / Puerto Rico
  ctx.beginPath();
  ctx.roundRect(265, 275, 45, 20, 8);
  ctx.roundRect(330, 325, 160, 26, 10);
  ctx.roundRect(530, 365, 115, 30, 10);
  ctx.roundRect(675, 385, 75, 24, 6); // Puerto Rico
  ctx.fill();
  ctx.stroke();

  const miami = { x: 218, y: 262 };
  const bermuda = { x: 640, y: 118 };
  const sanJuan = { x: 712, y: 388 };

  // Gulf Stream animated current curves (Chapter >= 1)
  if (chapterIdx >= 1) {
    ctx.save();
    ctx.strokeStyle = 'rgba(74, 159, 219, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([14, 10]);
    ctx.lineDashOffset = -t * 48;
    for (let i = 0; i < 3; i++) {
      const off = i * 14;
      ctx.beginPath();
      ctx.moveTo(235 + off, 310);
      ctx.bezierCurveTo(255 + off, 210, 380 + off, 140, 620 + off, 70);
      ctx.stroke();
    }
    ctx.restore();
    drawBadge(ctx, 290, 125, 'GULF STREAM', 'Up to 2.5 m/s NE drift');
    drawBadge(ctx, 635, 422, 'PUERTO RICO TRENCH', 'Depth: 8,376 m');
  }

  // Bermuda Triangle boundary lines
  const lineAlpha = chapterIdx === 0 ? Math.min(1, t / 4) : 1;
  ctx.save();
  ctx.strokeStyle = `rgba(201, 162, 77, ${0.85 * lineAlpha})`;
  ctx.lineWidth = 2.2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(miami.x, miami.y);
  ctx.lineTo(bermuda.x, bermuda.y);
  ctx.lineTo(sanJuan.x, sanJuan.y);
  ctx.closePath();
  ctx.stroke();
  ctx.fillStyle = 'rgba(201, 162, 77, 0.06)';
  ctx.fill();
  ctx.restore();

  // Vertices
  for (const [pt, name] of [
    [miami, 'MIAMI'],
    [bermuda, 'BERMUDA'],
    [sanJuan, 'SAN JUAN'],
  ] as const) {
    ctx.fillStyle = '#C9A24D';
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = '600 12px "JetBrains Mono", monospace';
    ctx.fillStyle = '#F3EFE6';
    ctx.fillText(name, pt.x + 12, pt.y + 4);
  }

  // Flight 19 & Cyclops tracks (Chapter >= 2)
  if (chapterIdx >= 2) {
    const flightProg = Math.min(1, ((t % 10) / 6));
    ctx.save();
    ctx.strokeStyle = '#E06D53';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(222, 245);
    ctx.lineTo(295, 255);
    ctx.lineTo(445, 235);
    ctx.stroke();

    const fx = 222 + (445 - 222) * flightProg;
    const fy = 245 - 10 * Math.sin(flightProg * Math.PI);
    ctx.fillStyle = '#F3EFE6';
    ctx.beginPath();
    ctx.arc(fx, fy, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    drawBadge(ctx, 415, 200, 'FLIGHT 19 (DEC 1945)', 'Flew east until fuel exhaustion');
  }

  // Statistical comparison panel (Chapter 3)
  if (chapterIdx === 3) {
    drawBadge(ctx, 50, 385, 'NOAA / LLOYD’S CONSENSUS', 'Loss rate matches other busy ocean lanes');
  }

  // Compass rose top-left
  ctx.save();
  ctx.translate(92, 92);
  ctx.strokeStyle = 'rgba(201, 162, 77, 0.55)';
  ctx.beginPath();
  ctx.arc(0, 0, 28, 0, Math.PI * 2);
  ctx.stroke();
  ctx.rotate(Math.sin(t * 0.8) * 0.08);
  ctx.fillStyle = '#C9A24D';
  ctx.beginPath();
  ctx.moveTo(0, -22);
  ctx.lineTo(5, 0);
  ctx.lineTo(-5, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawTitanic(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  _p: number,
  chapterIdx: number
) {
  // Sea surface line
  const seaY = 285;
  const waveOffset = t * 30;

  // Water fill below seaY
  const waterGrad = ctx.createLinearGradient(0, seaY, 0, h);
  waterGrad.addColorStop(0, 'rgba(18, 42, 74, 0.72)');
  waterGrad.addColorStop(1, 'rgba(5, 9, 18, 0.95)');
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, seaY, w, h - seaY);

  // Tilt & depth based on chapter
  let tiltRad = 0;
  let sinkY = 0;
  let splitAmt = 0;
  let floodedCompartments = 0;

  if (chapterIdx === 1) {
    floodedCompartments = 6;
    tiltRad = 0.06;
    sinkY = 12;
  } else if (chapterIdx === 2) {
    const localP = Math.min(1, ((t % 24) / 20));
    floodedCompartments = Math.min(12, 6 + Math.floor(localP * 7));
    tiltRad = 0.08 + localP * 0.28;
    sinkY = 18 + localP * 45;
    splitAmt = localP > 0.65 ? (localP - 0.65) * 80 : 0;
  } else if (chapterIdx === 3) {
    sinkY = 125;
    splitAmt = 140;
    tiltRad = 0.02;
    floodedCompartments = 16;
  }

  // Iceberg on right in Chapter 1
  if (chapterIdx === 1) {
    ctx.save();
    ctx.fillStyle = '#A8C9E8';
    ctx.strokeStyle = '#E5F2FF';
    ctx.beginPath();
    ctx.moveTo(760, seaY + 4);
    ctx.lineTo(790, 215);
    ctx.lineTo(835, 240);
    ctx.lineTo(855, seaY + 5);
    ctx.lineTo(875, 360);
    ctx.lineTo(745, 355);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    drawBadge(ctx, 735, 175, 'ICEBERG STRIKE 23:40', '6 forward compartments breached');
  }

  // Draw Hull Cross-Section (16 compartments)
  ctx.save();
  ctx.translate(w / 2, seaY - 12 + sinkY);
  ctx.rotate(-tiltRad);

  const hullLen = 520;
  const hullH = 66;
  const startX = -hullLen / 2;

  // Bow & Stern halves (split in Chapter 2/3)
  const drawHalf = (fromC: number, toC: number, offsetX: number, extraRot: number) => {
    ctx.save();
    ctx.translate(offsetX, 0);
    ctx.rotate(extraRot);
    const compW = hullLen / 16;
    for (let i = fromC; i < toC; i++) {
      const cx = startX + i * compW;
      const isFlooded = 15 - i < floodedCompartments;
      ctx.fillStyle = isFlooded ? 'rgba(43, 108, 176, 0.72)' : 'rgba(26, 36, 58, 0.92)';
      ctx.strokeStyle = 'rgba(201, 162, 77, 0.65)';
      ctx.lineWidth = 1.2;
      ctx.fillRect(cx, -hullH / 2, compW, hullH);
      ctx.strokeRect(cx, -hullH / 2, compW, hullH);
    }

    // Superstructure & Funnels
    ctx.fillStyle = '#EFE9DC';
    const superStart = startX + fromC * compW + 10;
    const superWidth = (toC - fromC) * compW - 20;
    if (superWidth > 20) {
      ctx.fillRect(superStart, -hullH / 2 - 20, superWidth, 20);
    }
    for (let f = 0; f < 4; f++) {
      const compIdx = 3 + f * 2.3;
      if (compIdx >= fromC && compIdx < toC) {
        const fx = startX + compIdx * compW;
        ctx.fillStyle = '#C98A4B';
        ctx.fillRect(fx, -hullH / 2 - 58, 16, 38);
        ctx.fillStyle = '#111';
        ctx.fillRect(fx, -hullH / 2 - 58, 16, 9);
      }
    }
    ctx.restore();
  };

  drawHalf(0, 9, -splitAmt * 0.45, splitAmt > 0 ? 0.14 : 0);
  drawHalf(9, 16, splitAmt * 0.45, splitAmt > 0 ? -0.1 : 0);

  ctx.restore();

  // Animated water crest
  ctx.strokeStyle = 'rgba(130, 185, 235, 0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= w; x += 20) {
    const wy = seaY + Math.sin((x + waveOffset) * 0.03) * 3;
    if (x === 0) ctx.moveTo(x, wy);
    else ctx.lineTo(x, wy);
  }
  ctx.stroke();

  if (chapterIdx === 0) {
    drawBadge(ctx, 48, 52, '16 WATERTIGHT COMPARTMENTS', 'Bulkheads stopped at E-Deck (no sealed roof)');
  } else if (chapterIdx === 2) {
    drawBadge(ctx, 48, 52, 'PROGRESSIVE SPILLOVER & FRACTURE', 'Water pours over bulkhead tops; hull splits ~02:18');
  } else if (chapterIdx === 3) {
    drawBadge(ctx, 48, 52, '1985 WRECK DISCOVERY · 3,800 M DEPTH', 'Bow & stern rest 600 m apart on abyssal floor');
  }
}

function drawPompeii(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  _p: number,
  chapterIdx: number
) {
  const groundY = 390;

  // Ground & Bay of Naples
  ctx.fillStyle = '#1C283C';
  ctx.fillRect(0, groundY, w, h - groundY);
  ctx.fillStyle = '#12314F';
  ctx.fillRect(0, groundY, 210, h - groundY);

  // Mount Vesuvius silhouette (center-left)
  ctx.fillStyle = '#1F293B';
  ctx.strokeStyle = 'rgba(201, 162, 77, 0.35)';
  ctx.beginPath();
  ctx.moveTo(160, groundY);
  ctx.lineTo(315, 200);
  ctx.lineTo(360, 206);
  ctx.lineTo(520, groundY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Pompeii Roman structures on right
  const buildings = [
    { x: 640, w: 65, h: 48 },
    { x: 720, w: 80, h: 58 },
    { x: 815, w: 55, h: 42 },
  ];
  for (const b of buildings) {
    ctx.fillStyle = '#332C26';
    ctx.strokeStyle = '#C9A24D';
    ctx.fillRect(b.x, groundY - b.h, b.w, b.h);
    ctx.strokeRect(b.x, groundY - b.h, b.w, b.h);
  }

  // Plinian Eruption Column (Chapter >= 1)
  if (chapterIdx >= 1) {
    const colProgress = Math.min(1, ((t % 22) / 6));
    const topY = 200 - 155 * colProgress;
    const grad = ctx.createLinearGradient(338, 200, 338, topY);
    grad.addColorStop(0, 'rgba(232, 110, 56, 0.88)');
    grad.addColorStop(0.5, 'rgba(130, 125, 130, 0.85)');
    grad.addColorStop(1, 'rgba(90, 95, 110, 0.92)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(318, 202);
    ctx.quadraticCurveTo(300, (200 + topY) / 2, 230, topY + 25);
    ctx.quadraticCurveTo(340, topY - 25, 510, topY + 30);
    ctx.quadraticCurveTo(380, (200 + topY) / 2, 356, 202);
    ctx.closePath();
    ctx.fill();

    // Falling pumice ash over Pompeii
    ctx.fillStyle = 'rgba(220, 210, 195, 0.72)';
    for (let i = 0; i < 42; i++) {
      const px = 420 + ((i * 37) % 480);
      const py = ((t * 95 + i * 43) % (groundY - 70)) + 65;
      ctx.fillRect(px, py, 3, 3);
    }
    drawBadge(ctx, 48, 52, 'PLINIAN COLUMN · 33 KM HIGH', 'Southeast wind deposits meters of pumice');
  }

  // Pyroclastic Surge (Chapter >= 2)
  if (chapterIdx >= 2) {
    const surgeP = Math.min(1, ((t % 22) / 10));
    const surgeX = 355 + surgeP * 540;
    const surgeGrad = ctx.createLinearGradient(350, groundY - 75, surgeX, groundY);
    surgeGrad.addColorStop(0, 'rgba(224, 92, 52, 0.82)');
    surgeGrad.addColorStop(1, 'rgba(110, 96, 88, 0.75)');
    ctx.fillStyle = surgeGrad;
    ctx.beginPath();
    ctx.moveTo(350, groundY);
    ctx.quadraticCurveTo((350 + surgeX) / 2, groundY - 82, surgeX, groundY);
    ctx.closePath();
    ctx.fill();
    drawBadge(ctx, 48, 102, 'PYROCLASTIC SURGES · >100 KM/H', 'Superheated gas & ash (250–300°C)');
  }

  if (chapterIdx === 3) {
    // Ash blanket covering Pompeii
    ctx.fillStyle = 'rgba(145, 136, 126, 0.65)';
    ctx.fillRect(590, groundY - 65, 320, 65);
    drawBadge(ctx, 560, 260, 'ASH STRATIGRAPHY & REGIO IX', 'Preserved voids cast in 1863; fresh frescoes 2024–2025');
  }

  ctx.fillStyle = '#F3EFE6';
  ctx.font = '600 12px "JetBrains Mono", monospace';
  ctx.fillText('BAY OF NAPLES', 36, groundY + 26);
  ctx.fillText('MT. VESUVIUS', 292, groundY + 26);
  ctx.fillText('POMPEII (~9 KM SE)', 678, groundY + 26);
}

function drawMh370(
  ctx: CanvasRenderingContext2D,
  _w: number,
  _h: number,
  t: number,
  _p: number,
  chapterIdx: number
) {
  // Stylized Malay Peninsula + Sumatra + Australia + Indian Ocean
  ctx.fillStyle = '#18243D';
  ctx.strokeStyle = 'rgba(201, 162, 77, 0.35)';
  ctx.lineWidth = 1.5;

  // Mainland SE Asia / Malay Peninsula
  ctx.beginPath();
  ctx.moveTo(410, 30);
  ctx.lineTo(540, 30);
  ctx.lineTo(510, 115);
  ctx.lineTo(485, 175);
  ctx.lineTo(455, 155);
  ctx.lineTo(435, 95);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sumatra
  ctx.beginPath();
  ctx.moveTo(390, 145);
  ctx.lineTo(465, 210);
  ctx.lineTo(445, 232);
  ctx.lineTo(368, 165);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Western Australia (lower right)
  ctx.beginPath();
  ctx.moveTo(680, 340);
  ctx.lineTo(890, 310);
  ctx.lineTo(890, 480);
  ctx.lineTo(660, 480);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const kl = { x: 472, y: 162 };
  const igari = { x: 525, y: 108 };
  const malacca = { x: 375, y: 122 };
  const arcTarget = { x: 520, y: 425 };

  // Planned route to Beijing (dashed gray)
  ctx.save();
  ctx.strokeStyle = 'rgba(184, 178, 166, 0.45)';
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(kl.x, kl.y);
  ctx.lineTo(igari.x, igari.y);
  ctx.lineTo(640, 38);
  ctx.stroke();
  ctx.restore();

  // Segment 1: KL -> IGARI
  ctx.strokeStyle = '#C9A24D';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(kl.x, kl.y);
  ctx.lineTo(igari.x, igari.y);
  ctx.stroke();

  if (chapterIdx === 0) {
    const pulse = (t * 25) % 24;
    ctx.strokeStyle = 'rgba(224, 109, 83, 0.75)';
    ctx.beginPath();
    ctx.arc(igari.x, igari.y, 6 + pulse, 0, Math.PI * 2);
    ctx.stroke();
    drawBadge(ctx, 548, 86, 'IGARI WAYPOINT · 01:21 MYT', 'Transponder & ADS-B signal lost');
  }

  // Segment 2: Military radar turnback
  if (chapterIdx >= 1) {
    ctx.strokeStyle = '#E06D53';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(igari.x, igari.y);
    ctx.lineTo(465, 138);
    ctx.lineTo(malacca.x, malacca.y);
    ctx.stroke();
    drawBadge(ctx, 185, 86, 'PRIMARY MILITARY RADAR', 'Manual southwest turnback via Malacca Strait');
  }

  // Segment 3: Southern Indian Ocean & Inmarsat 7th Arc
  if (chapterIdx >= 2) {
    ctx.save();
    ctx.strokeStyle = 'rgba(74, 159, 219, 0.78)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(640, 215, 240, Math.PI * 0.52, Math.PI * 0.92);
    ctx.stroke();

    ctx.strokeStyle = '#E06D53';
    ctx.setLineDash([8, 5]);
    ctx.beginPath();
    ctx.moveTo(malacca.x, malacca.y);
    ctx.quadraticCurveTo(385, 280, arcTarget.x, arcTarget.y);
    ctx.stroke();
    ctx.restore();

    drawBadge(ctx, 48, 360, 'INMARSAT 7TH ARC · 08:19 MYT', '6-hour southern leg inferred from BTO/BFO');
  }

  // Segment 4: Debris drift & 2014-2026 search box
  if (chapterIdx === 3) {
    // Search corridor rectangle along 7th Arc
    ctx.save();
    ctx.strokeStyle = '#C9A24D';
    ctx.fillStyle = 'rgba(201, 162, 77, 0.16)';
    ctx.translate(arcTarget.x, arcTarget.y);
    ctx.rotate(-0.45);
    ctx.fillRect(-55, -18, 110, 36);
    ctx.strokeRect(-55, -18, 110, 36);
    ctx.restore();

    // Westward drift arrow toward Réunion
    ctx.save();
    ctx.strokeStyle = '#62B68E';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.lineDashOffset = -t * 25;
    ctx.beginPath();
    ctx.moveTo(arcTarget.x - 30, arcTarget.y - 10);
    ctx.quadraticCurveTo(280, 395, 115, 325);
    ctx.stroke();
    ctx.restore();
    drawBadge(ctx, 48, 280, 'RÉUNION & EAST AFRICA DRIFT', '20+ confirmed 9M-MRO debris fragments');
    drawBadge(ctx, 565, 420, '2025–2026 OCEAN INFINITY ZONE', '15,000 km² renewed deep-sea sonar');
  }

  ctx.fillStyle = '#F3EFE6';
  ctx.font = '600 11px "JetBrains Mono", monospace';
  ctx.fillText('KUALA LUMPUR', kl.x + 10, kl.y + 14);
  ctx.fillText('W. AUSTRALIA', 715, 385);
}
