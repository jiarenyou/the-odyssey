import { useEffect, useRef } from 'react';
import type { ParticlePreset } from '../../kernel/types';

interface ParticleLayerProps {
  preset: ParticlePreset;
  calmMode: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  wobble: number;
}

const LOGICAL_W = 960;
const LOGICAL_H = 540;

function spawnParticle(preset: ParticlePreset, randomY = false): Particle {
  const maxLife = 3 + Math.random() * 5;
  switch (preset) {
    case 'embers_smoke':
    case 'torch_sparks': {
      const isSpark = preset === 'torch_sparks';
      return {
        x: Math.random() * LOGICAL_W,
        y: randomY ? Math.random() * LOGICAL_H : LOGICAL_H + Math.random() * 40,
        vx: (Math.random() - 0.5) * (isSpark ? 26 : 16),
        vy: -(isSpark ? 28 + Math.random() * 38 : 14 + Math.random() * 24),
        size: isSpark ? 1.2 + Math.random() * 2.2 : 1.6 + Math.random() * 3.2,
        alpha: 0.25 + Math.random() * 0.55,
        life: randomY ? Math.random() * maxLife : 0,
        maxLife,
        wobble: Math.random() * Math.PI * 2,
      };
    }
    case 'sea_spray': {
      return {
        x: randomY ? Math.random() * LOGICAL_W : LOGICAL_W + Math.random() * 60,
        y: Math.random() * LOGICAL_H,
        vx: -(70 + Math.random() * 90),
        vy: 18 + Math.random() * 36,
        size: 1.2 + Math.random() * 2.4,
        alpha: 0.16 + Math.random() * 0.34,
        life: randomY ? Math.random() * maxLife : 0,
        maxLife: 2 + Math.random() * 2.5,
        wobble: Math.random() * Math.PI * 2,
      };
    }
    case 'cold_mist': {
      return {
        x: Math.random() * LOGICAL_W,
        y: Math.random() * LOGICAL_H,
        vx: 6 + Math.random() * 14,
        vy: (Math.random() - 0.5) * 4,
        size: 18 + Math.random() * 36,
        alpha: 0.04 + Math.random() * 0.08,
        life: randomY ? Math.random() * maxLife : 0,
        maxLife: 7 + Math.random() * 6,
        wobble: Math.random() * Math.PI * 2,
      };
    }
    case 'dust_motes':
    default: {
      return {
        x: Math.random() * LOGICAL_W,
        y: Math.random() * LOGICAL_H,
        vx: (Math.random() - 0.5) * 9,
        vy: -3 - Math.random() * 8,
        size: 1.2 + Math.random() * 2.4,
        alpha: 0.16 + Math.random() * 0.32,
        life: randomY ? Math.random() * maxLife : 0,
        maxLife: 5 + Math.random() * 6,
        wobble: Math.random() * Math.PI * 2,
      };
    }
  }
}

function getParticleCount(preset: ParticlePreset): number {
  switch (preset) {
    case 'none':
      return 0;
    case 'cold_mist':
      return 18;
    case 'sea_spray':
      return 42;
    case 'embers_smoke':
    case 'torch_sparks':
      return 34;
    case 'dust_motes':
      return 28;
  }
}

export function shouldAnimateParticles(
  preset: ParticlePreset,
  calmMode: boolean,
): boolean {
  return !calmMode && getParticleCount(preset) > 0;
}

export function ParticleLayer({ preset, calmMode }: ParticleLayerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);
    if (!shouldAnimateParticles(preset, calmMode)) {
      return;
    }
    const count = getParticleCount(preset);

    const particles: Particle[] = Array.from({ length: count }, () =>
      spawnParticle(preset, true),
    );

    let rafId = 0;
    let lastTime = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.life += dt;
        p.wobble += dt * 1.8;
        p.x += (p.vx + Math.sin(p.wobble) * (preset === 'sea_spray' ? 4 : 9)) * dt;
        p.y += p.vy * dt;

        if (
          p.life >= p.maxLife ||
          p.y < -50 ||
          p.y > LOGICAL_H + 60 ||
          p.x < -80 ||
          p.x > LOGICAL_W + 80
        ) {
          particles[i] = spawnParticle(preset, false);
          continue;
        }

        const fadeIn = Math.min(1, p.life / 0.6);
        const fadeOut = Math.min(1, (p.maxLife - p.life) / 0.9);
        const opacity = p.alpha * fadeIn * fadeOut;

        if (preset === 'sea_spray') {
          ctx.strokeStyle = `rgba(195, 224, 232, ${opacity.toFixed(3)})`;
          ctx.lineWidth = Math.max(1, p.size * 0.6);
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.vx * 0.08, p.y + p.vy * 0.08);
          ctx.stroke();
        } else if (preset === 'cold_mist') {
          const grad = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.size);
          grad.addColorStop(0, `rgba(190, 200, 214, ${opacity.toFixed(3)})`);
          grad.addColorStop(1, 'rgba(190, 200, 214, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (preset === 'embers_smoke' || preset === 'torch_sparks') {
          const warm = preset === 'torch_sparks' ? '245, 168, 72' : '232, 126, 56';
          ctx.fillStyle = `rgba(${warm}, ${opacity.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(232, 218, 186, ${opacity.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [preset, calmMode]);

  return (
    <canvas
      ref={canvasRef}
      width={LOGICAL_W}
      height={LOGICAL_H}
      className="scene-particle-canvas"
      data-calm-mode={calmMode ? 'true' : 'false'}
      data-preset={preset}
      aria-hidden="true"
    />
  );
}
