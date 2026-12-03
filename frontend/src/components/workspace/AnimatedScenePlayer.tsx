import { useEffect, useRef, useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Download } from 'lucide-react';
import type { VideoShot } from '../../types/workflow';

interface AnimatedScenePlayerProps {
  shots: VideoShot[];
  mode: 'film' | 'shots';
  selectedShotId?: string | null;
  onSelectShot?: (shotId: string) => void;
  title?: string;
}

type SceneTheme = 'noir' | 'scifi' | 'fantasy' | 'horror' | 'drama';

function detectSceneTheme(text: string): SceneTheme {
  const lower = text.toLowerCase();
  if (/(monsoon|rain|mumbai|detective|noir|alley|crime|streetlamp|shadow)/.test(lower)) return 'noir';
  if (/(cyber|neon|space|mars|orbit|monolith|sci-fi|hologram|signal)/.test(lower)) return 'scifi';
  if (/(temple|magic|ancient|sunbeam|myth|dragon|himalayan|guardian)/.test(lower)) return 'fantasy';
  if (/(horror|ghost|haunted|curse|eerie|moonlight|fog)/.test(lower)) return 'horror';
  return 'drama';
}

export function AnimatedScenePlayer({
  shots,
  mode,
  selectedShotId,
  onSelectShot,
  title = 'CineForge Production',
}: AnimatedScenePlayerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordElapsedSec, setRecordElapsedSec] = useState(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recordTimerRef = useRef<number | null>(null);
  const recordTickRef = useRef<number | null>(null);

  const initialIdx = Math.max(
    0,
    shots.findIndex((s) => s.shot_id === selectedShotId)
  );
  const [activeIdx, setActiveIdx] = useState(initialIdx);
  const [elapsedInShot, setElapsedInShot] = useState(0);

  // Sync external shot selection
  useEffect(() => {
    if (selectedShotId) {
      const idx = shots.findIndex((s) => s.shot_id === selectedShotId);
      if (idx !== -1 && idx !== activeIdx) {
        setActiveIdx(idx);
        setElapsedInShot(0);
      }
    }
  }, [selectedShotId, shots]);

  const currentShot = shots[activeIdx] || shots[0];
  const shotDuration = Number(currentShot?.duration_seconds || currentShot?.duration_sec) || 6;

  // Preload character/scene thumbnail images
  const imageCacheRef = useRef<Record<string, HTMLImageElement>>({});
  useEffect(() => {
    shots.forEach((s) => {
      if (s.thumbnail_url && !imageCacheRef.current[s.thumbnail_url]) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = s.thumbnail_url;
        imageCacheRef.current[s.thumbnail_url] = img;
      }
    });
  }, [shots]);

  // Speak dialogue when shot changes and voice is enabled
  useEffect(() => {
    if (!isPlaying || !voiceEnabled || !currentShot?.dialogue) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(currentShot.dialogue);
    utter.rate = 0.98;
    utter.pitch = currentShot.speaker?.toLowerCase().includes('meera') || currentShot.speaker?.toLowerCase().includes('vesper') ? 1.15 : 0.92;
    window.speechSynthesis.speak(utter);

    return () => {
      window.speechSynthesis.cancel();
    };
  }, [activeIdx, isPlaying, voiceEnabled, currentShot?.dialogue, currentShot?.speaker]);

  // Stop speech when unmounting
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Playback timer loop
  useEffect(() => {
    if (!isPlaying || shots.length === 0) return;
    let last = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;

      setElapsedInShot((prev) => {
        const next = prev + dt;
        if (next >= shotDuration) {
          if (mode === 'film') {
            const nextIdx = (activeIdx + 1) % shots.length;
            setActiveIdx(nextIdx);
            if (shots[nextIdx]?.shot_id && onSelectShot) {
              onSelectShot(shots[nextIdx].shot_id!);
            }
          }
          return 0;
        }
        return next;
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, activeIdx, shotDuration, mode, shots, onSelectShot]);

  // 60fps Canvas Renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !currentShot) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const theme = detectSceneTheme(`${currentShot.prompt || ''} ${currentShot.dialogue || ''} ${title}`);
    const particles = Array.from({ length: 90 }, (_, i) => ({
      x: (i * 137.5) % 1280,
      y: (i * 73.1) % 720,
      speed: 2 + (i % 5) * 1.4,
      len: 14 + (i % 4) * 10,
      size: 1 + (i % 3),
    }));

    let rafId = 0;
    const render = (timeMs: number) => {
      const t = timeMs / 1000;
      const w = canvas.width;
      const h = canvas.height;

      // 1. Atmospheric Background Gradient
      const grad = ctx.createLinearGradient(0, 0, w, h);
      if (theme === 'noir') {
        grad.addColorStop(0, '#070b14');
        grad.addColorStop(0.55, '#0f172a');
        grad.addColorStop(1, '#1e1b2e');
      } else if (theme === 'scifi') {
        grad.addColorStop(0, '#050816');
        grad.addColorStop(0.5, '#0d1b2a');
        grad.addColorStop(1, '#1b1035');
      } else if (theme === 'fantasy') {
        grad.addColorStop(0, '#120e07');
        grad.addColorStop(0.6, '#261b0e');
        grad.addColorStop(1, '#0d1117');
      } else if (theme === 'horror') {
        grad.addColorStop(0, '#04060a');
        grad.addColorStop(0.6, '#10151c');
        grad.addColorStop(1, '#09090b');
      } else {
        grad.addColorStop(0, '#0c0f1a');
        grad.addColorStop(1, '#1c1917');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // 2. Ken Burns Character / Scene Visual Layer
      const img = currentShot.thumbnail_url ? imageCacheRef.current[currentShot.thumbnail_url] : undefined;
      if (img && img.complete && img.naturalWidth > 0) {
        const progress = Math.min(1, elapsedInShot / shotDuration);
        const dir = activeIdx % 2 === 0 ? 1 : -1;
        const scale = 1.08 + progress * 0.12;
        const panX = dir * (progress - 0.5) * 48;
        const panY = (progress - 0.5) * 20;

        ctx.save();
        ctx.globalAlpha = 0.72;
        const drawW = w * scale;
        const drawH = (img.naturalHeight / img.naturalWidth) * drawW;
        const dx = (w - drawW) / 2 + panX;
        const dy = (h - drawH) / 2 + panY;
        ctx.drawImage(img, dx, dy, drawW, drawH);
        ctx.restore();
      }

      // 3. Cinematic Vignette & Mood Lighting Overlay
      const vig = ctx.createRadialGradient(w / 2, h / 2, h * 0.2, w / 2, h / 2, w * 0.7);
      vig.addColorStop(0, 'rgba(0,0,0,0.15)');
      vig.addColorStop(1, 'rgba(0,0,0,0.85)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);

      // 4. Context-Specific Dynamic Particle Effects
      if (theme === 'noir') {
        // Neon reflections + diagonal monsoon rain
        const neonGlow = ctx.createRadialGradient(w * 0.8, h * 0.28, 10, w * 0.8, h * 0.28, 280);
        neonGlow.addColorStop(0, 'rgba(249, 115, 22, 0.22)');
        neonGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = neonGlow;
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = 'rgba(186, 230, 253, 0.38)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (const p of particles) {
          const rx = ((p.x - t * p.speed * 45) % w + w) % w;
          const ry = (p.y + t * p.speed * 190) % h;
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 6, ry + p.len);
        }
        ctx.stroke();

        // Subtle lightning flash every ~4.5s
        if (Math.sin(t * 1.4) > 0.97) {
          ctx.fillStyle = 'rgba(224, 242, 254, 0.14)';
          ctx.fillRect(0, 0, w, h);
        }
      } else if (theme === 'scifi') {
        // Holographic scanline + glowing star particles
        const scanY = (t * 120) % h;
        ctx.fillStyle = 'rgba(34, 211, 238, 0.08)';
        ctx.fillRect(0, scanY, w, 4);
        ctx.fillStyle = 'rgba(103, 232, 249, 0.65)';
        for (const p of particles) {
          const px = (p.x + t * p.speed * 25) % w;
          const py = p.y;
          ctx.beginPath();
          ctx.arc(px, py, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Golden embers / atmospheric dust
        ctx.fillStyle = theme === 'fantasy' ? 'rgba(251, 191, 36, 0.55)' : 'rgba(255, 255, 255, 0.35)';
        for (const p of particles) {
          const px = (p.x + Math.sin(t + p.y) * 18) % w;
          const py = ((p.y - t * p.speed * 22) % h + h) % h;
          ctx.beginPath();
          ctx.arc(px, py, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 5. Cinema Letterbox Bars
      const barH = 54;
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, w, barH);
      ctx.fillRect(0, h - barH - 64, w, barH + 64);

      // 6. Top HUD Metadata
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.font = 'bold 14px monospace';
      ctx.fillText(
        `SHOT ${String(activeIdx + 1).padStart(2, '0')} / ${String(shots.length).padStart(2, '0')}  •  24FPS ANIMATED STORYBOARD`,
        28,
        34
      );
      ctx.fillStyle = '#fb923c';
      ctx.textAlign = 'right';
      ctx.fillText(`${currentShot.speaker || 'Narrator'}`, w - 28, 34);
      ctx.textAlign = 'left';

      // 7. Visual Action Cue & Dialogue Subtitles
      ctx.fillStyle = 'rgba(203, 213, 225, 0.85)';
      ctx.font = '13px sans-serif';
      const promptLine = (currentShot.prompt || '').slice(0, 105) + ((currentShot.prompt || '').length > 105 ? '...' : '');
      ctx.fillText(promptLine, 28, h - 86);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'italic 22px Georgia, serif';
      ctx.textAlign = 'center';
      const dialogueText = `"${currentShot.dialogue || ''}"`;
      ctx.fillText(dialogueText.slice(0, 92) + (dialogueText.length > 92 ? '"' : ''), w / 2, h - 38);
      ctx.textAlign = 'left';

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [currentShot, activeIdx, elapsedInShot, shotDuration, shots.length, title]);

  const totalDurationSec = shots.reduce(
    (acc, s) => acc + (Number(s.duration_seconds || s.duration_sec) || 6),
    0
  );
  const targetRecordSec = mode === 'film' ? totalDurationSec : shotDuration;

  const stopRecording = () => {
    if (recordTimerRef.current) {
      window.clearTimeout(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    if (recordTickRef.current) {
      window.clearInterval(recordTickRef.current);
      recordTickRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  };

  useEffect(() => {
    return () => stopRecording();
  }, []);

  const handleDownloadWebM = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (isRecording) {
      stopRecording();
      return;
    }

    if (mode === 'film') {
      setActiveIdx(0);
      setElapsedInShot(0);
      if (shots[0]?.shot_id && onSelectShot) {
        onSelectShot(shots[0].shot_id);
      }
    }

    setIsRecording(true);
    setRecordElapsedSec(0);
    setIsPlaying(true);

    try {
      const stream = canvas.captureStream(30);
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';
      const recorder = new MediaRecorder(stream, { mimeType });
      recorderRef.current = recorder;
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = () => {
        if (recordTickRef.current) {
          window.clearInterval(recordTickRef.current);
          recordTickRef.current = null;
        }
        const blob = new Blob(chunks, { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const suffix = mode === 'film' ? `full_${Math.round(targetRecordSec)}s` : `shot_${activeIdx + 1}`;
        a.download = `${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_${suffix}.webm`;
        a.click();
        URL.revokeObjectURL(url);
        recorderRef.current = null;
        setIsRecording(false);
        setRecordElapsedSec(0);
      };
      recorder.start(1000);
      recordTickRef.current = window.setInterval(() => {
        setRecordElapsedSec((prev) => prev + 1);
      }, 1000);
      recordTimerRef.current = window.setTimeout(() => {
        stopRecording();
      }, targetRecordSec * 1000);
    } catch {
      setIsRecording(false);
      setRecordElapsedSec(0);
    }
  };

  const goShot = (delta: number) => {
    const nextIdx = (activeIdx + delta + shots.length) % shots.length;
    setActiveIdx(nextIdx);
    setElapsedInShot(0);
    if (shots[nextIdx]?.shot_id && onSelectShot) {
      onSelectShot(shots[nextIdx].shot_id!);
    }
  };

  return (
    <div className="relative w-full h-full bg-black flex flex-col">
      <canvas ref={canvasRef} width={1280} height={720} className="w-full h-full object-contain" />

      {/* Interactive Controls Bar */}
      <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between gap-3 bg-black/75 backdrop-blur-md border border-white/10 rounded-xl px-3 py-1.5 text-white text-xs">
        <div className="flex items-center gap-2">
          <button
            onClick={() => goShot(-1)}
            className="p-1.5 hover:bg-white/15 rounded-lg cursor-pointer"
            title="Previous Shot"
          >
            <SkipBack className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setIsPlaying((p) => !p)}
            className="p-1.5 bg-orange-600 hover:bg-orange-500 rounded-lg cursor-pointer"
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={() => goShot(1)}
            className="p-1.5 hover:bg-white/15 rounded-lg cursor-pointer"
            title="Next Shot"
          >
            <SkipForward className="w-3.5 h-3.5" />
          </button>
          <span className="font-mono text-[11px] text-slate-300 ml-1">
            Shot {activeIdx + 1}/{shots.length}
          </span>
        </div>

        {/* Shot Progress Segments */}
        <div className="flex-1 flex items-center gap-1 mx-2">
          {shots.map((s, idx) => (
            <button
              key={s.shot_id || idx}
              onClick={() => {
                setActiveIdx(idx);
                setElapsedInShot(0);
                if (s.shot_id && onSelectShot) onSelectShot(s.shot_id);
              }}
              className={`h-1.5 flex-1 rounded-full transition-all cursor-pointer ${
                idx < activeIdx
                  ? 'bg-orange-500'
                  : idx === activeIdx
                    ? 'bg-amber-400'
                    : 'bg-white/20 hover:bg-white/40'
              }`}
              title={`Jump to Shot ${idx + 1}`}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setVoiceEnabled((v) => !v)}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg cursor-pointer transition-colors ${
              voiceEnabled ? 'bg-cyan-600 text-white' : 'bg-white/10 text-slate-300 hover:bg-white/20'
            }`}
            title="Toggle Synchronized Dialogue Voiceover"
          >
            {voiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>Voice</span>
          </button>
          <button
            onClick={handleDownloadWebM}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg cursor-pointer transition-colors ${
              isRecording
                ? 'bg-red-600 hover:bg-red-500 text-white animate-pulse'
                : 'bg-orange-600 hover:bg-orange-500 text-white'
            }`}
            title={
              isRecording
                ? 'Click to stop and save video now'
                : mode === 'film'
                  ? `Record & download full ${Math.round(targetRecordSec)}s film (.webm)`
                  : `Record & download current shot (${Math.round(targetRecordSec)}s)`
            }
          >
            <Download className="w-3.5 h-3.5" />
            <span>
              {isRecording
                ? `Recording ${recordElapsedSec}s / ${Math.round(targetRecordSec)}s (Stop)`
                : mode === 'film'
                  ? `Download Full ${Math.round(targetRecordSec)}s Video`
                  : `Download Shot (${Math.round(targetRecordSec)}s)`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
