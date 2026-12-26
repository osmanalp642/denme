"use client";

import React, { useEffect, useRef } from "react";

export interface BurstEvent {
  x: number;
  y: number;
  color: string;
  id: number;
  grand?: boolean;
}

interface Firefly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  speed: number;
  spriteIdx: number;
}

interface DriftingPetal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vrot: number;
  swayPhase: number;
  color: string;
  alpha: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  spriteIdx: number;
}

interface Butterfly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  wingPhase: number;
  wingSpeed: number;
  size: number;
  color1: string;
  color2: string;
  targetX: number;
  targetY: number;
  retargetTimer: number;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  life: number;
  maxLife: number;
}

interface LightBeam {
  x: number;
  topY: number;
  color: string;
  life: number;
  maxLife: number;
}

const GLOW_COLORS = ["#fde047", "#f9a8d4", "#c4b5fd", "#7dd3fc", "#fed7aa"];

const PETAL_COLORS = [
  "#fbcfe8",
  "#f9a8d4",
  "#fde68a",
  "#ddd6fe",
  "#fed7aa",
  "#bae6fd",
];

const BUTTERFLY_PALETTES = [
  ["#f472b6", "#fde68a"],
  ["#38bdf8", "#e0f2fe"],
  ["#c084fc", "#fbcfe8"],
  ["#fbbf24", "#fff7ed"],
  ["#fb7185", "#fed7aa"],
];

// Pre-render soft glow sprites once — 50x faster than ctx.shadowBlur!
function createGlowSprite(color: string): HTMLCanvasElement {
  const size = 48;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const g = c.getContext("2d");
  if (!g) return c;

  const half = size / 2;
  const grad = g.createRadialGradient(half, half, 1, half, half, half);
  grad.addColorStop(0, "#ffffff");
  grad.addColorStop(0.22, color);
  grad.addColorStop(0.55, color + "55");
  grad.addColorStop(1, color + "00");

  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

function colorToSpriteIndex(color: string): number {
  const lower = color.toLowerCase();
  if (lower.includes("fde") || lower.includes("fef") || lower.includes("fb")) {
    return 0;
  }
  if (lower.includes("f9a") || lower.includes("fbc") || lower.includes("ec4")) {
    return 1;
  }
  if (lower.includes("ddd") || lower.includes("c4b") || lower.includes("a78")) {
    return 2;
  }
  if (lower.includes("bae") || lower.includes("7dd") || lower.includes("38b")) {
    return 3;
  }
  return 4;
}

export const FirefliesCanvas: React.FC<{
  burst: BurstEvent | null;
  windTrigger: number;
  theme: "night" | "dawn";
}> = ({ burst, windTrigger, theme }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const firefliesRef = useRef<Firefly[]>([]);
  const petalsRef = useRef<DriftingPetal[]>([]);
  const sparksRef = useRef<Spark[]>([]);
  const butterfliesRef = useRef<Butterfly[]>([]);
  const shootingStarsRef = useRef<ShootingStar[]>([]);
  const beamsRef = useRef<LightBeam[]>([]);
  const windBoostRef = useRef(0);
  const themeRef = useRef(theme);
  themeRef.current = theme;

  // Dramatic wind gust of swirling petals + shooting star
  useEffect(() => {
    if (windTrigger === 0) return;
    windBoostRef.current = 1.0;
    const width = window.innerWidth;
    const height = window.innerHeight;
    for (let i = 0; i < 24; i++) {
      petalsRef.current.push({
        x: -24 - Math.random() * 140,
        y: Math.random() * height,
        vx: 3.4 + Math.random() * 3.8,
        vy: -0.4 + Math.random() * 1.4,
        size: 5.5 + Math.random() * 5.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.12,
        swayPhase: Math.random() * Math.PI * 2,
        color: PETAL_COLORS[i % PETAL_COLORS.length],
        alpha: 0.78,
      });
    }
    if (petalsRef.current.length > 56) {
      petalsRef.current = petalsRef.current.slice(-56);
    }
    shootingStarsRef.current.push({
      x: width * (0.18 + Math.random() * 0.5),
      y: height * (0.06 + Math.random() * 0.18),
      vx: 11 + Math.random() * 5,
      vy: 3.2 + Math.random() * 2.2,
      len: 130 + Math.random() * 60,
      life: 0,
      maxLife: 40,
    });
  }, [windTrigger]);

  // Burst of stardust & petals on bloom
  useEffect(() => {
    if (!burst) return;
    const count = burst.grand ? 46 : 30;
    const primarySprite = colorToSpriteIndex(burst.color);

    beamsRef.current.push({
      x: burst.x,
      topY: burst.y,
      color: burst.color,
      life: 0,
      maxLife: 38,
    });

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.25;
      const speed = (burst.grand ? 1.6 : 1.1) + Math.random() * 3.8;
      sparksRef.current.push({
        x: burst.x,
        y: burst.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.1,
        size: 10 + Math.random() * 14,
        life: 0,
        maxLife: 36 + Math.random() * 30,
        spriteIdx: i % 3 === 0 ? 0 : primarySprite,
      });
    }

    for (let i = 0; i < 8; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.1 + Math.random() * 2.2;
      petalsRef.current.push({
        x: burst.x,
        y: burst.y,
        vx: Math.cos(angle) * speed + 0.4,
        vy: Math.sin(angle) * speed - 0.9,
        size: 5 + Math.random() * 4.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.1,
        swayPhase: Math.random() * Math.PI * 2,
        color: burst.color,
        alpha: 0.82,
      });
    }
    if (petalsRef.current.length > 56) {
      petalsRef.current = petalsRef.current.slice(-56);
    }

    butterfliesRef.current.slice(0, 2).forEach((b) => {
      b.targetX = burst.x + (Math.random() - 0.5) * 90;
      b.targetY = burst.y + (Math.random() - 0.5) * 70;
      b.retargetTimer = 130;
    });
  }, [burst]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const sprites = GLOW_COLORS.map(createGlowSprite);

    let animId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    // Lightweight silky stardust cursor trail
    let lastTrailTime = 0;
    const handlePointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastTrailTime < 28) return;
      lastTrailTime = now;
      if (sparksRef.current.length > 140) return;

      sparksRef.current.push({
        x: e.clientX + (Math.random() - 0.5) * 8,
        y: e.clientY + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 0.7,
        vy: -0.35 - Math.random() * 0.7,
        size: 10 + Math.random() * 10,
        life: 0,
        maxLife: 24 + Math.random() * 14,
        spriteIdx: Math.random() < 0.5 ? 0 : 1,
      });
    };
    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });

    // Seed ambient fireflies
    if (firefliesRef.current.length === 0) {
      for (let i = 0; i < 38; i++) {
        firefliesRef.current.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.45,
          vy: -0.15 - Math.random() * 0.35,
          size: 12 + Math.random() * 16,
          phase: Math.random() * Math.PI * 2,
          speed: 0.025 + Math.random() * 0.03,
          spriteIdx: i % sprites.length,
        });
      }
    }

    // Seed gently drifting petals
    if (petalsRef.current.length === 0) {
      for (let i = 0; i < 20; i++) {
        petalsRef.current.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: 0.3 + Math.random() * 0.55,
          vy: 0.35 + Math.random() * 0.5,
          size: 5 + Math.random() * 5.5,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.04,
          swayPhase: Math.random() * Math.PI * 2,
          color: PETAL_COLORS[i % PETAL_COLORS.length],
          alpha: 0.38 + Math.random() * 0.38,
        });
      }
    }

    // Seed 6 smooth glowing butterflies
    if (butterfliesRef.current.length === 0) {
      for (let i = 0; i < 6; i++) {
        const pal = BUTTERFLY_PALETTES[i % BUTTERFLY_PALETTES.length];
        butterfliesRef.current.push({
          x: Math.random() * width,
          y: height * (0.25 + Math.random() * 0.52),
          vx: (Math.random() - 0.5) * 1.4,
          vy: (Math.random() - 0.5) * 0.9,
          wingPhase: Math.random() * Math.PI * 2,
          wingSpeed: 0.16 + Math.random() * 0.07,
          size: 10 + Math.random() * 4.5,
          color1: pal[0],
          color2: pal[1],
          targetX: width * (0.15 + Math.random() * 0.7),
          targetY: height * (0.3 + Math.random() * 0.45),
          retargetTimer: 80 + Math.random() * 130,
        });
      }
    }

    let frame = 0;

    const render = () => {
      frame += 1;
      ctx.clearRect(0, 0, width, height);
      const isDawn = themeRef.current === "dawn";

      windBoostRef.current *= 0.982;
      const windX = windBoostRef.current * 4.2;

      // Occasional shooting stars in night mode
      if (!isDawn && frame % 180 === 0 && Math.random() < 0.8) {
        shootingStarsRef.current.push({
          x: width * (0.08 + Math.random() * 0.6),
          y: height * (0.04 + Math.random() * 0.22),
          vx: 10 + Math.random() * 5,
          vy: 3.0 + Math.random() * 2.4,
          len: 110 + Math.random() * 70,
          life: 0,
          maxLife: 38,
        });
      }

      // 1. Shooting stars (zero shadowBlur)
      for (let i = shootingStarsRef.current.length - 1; i >= 0; i--) {
        const st = shootingStarsRef.current[i];
        st.x += st.vx;
        st.y += st.vy;
        st.life += 1;
        const p = st.life / st.maxLife;
        if (p >= 1) {
          shootingStarsRef.current.splice(i, 1);
          continue;
        }
        const alpha = Math.sin(p * Math.PI);
        const norm = Math.hypot(st.vx, st.vy) || 1;
        const tailX = st.x - (st.vx / norm) * st.len;
        const tailY = st.y - (st.vy / norm) * st.len;

        const grad = ctx.createLinearGradient(st.x, st.y, tailX, tailY);
        grad.addColorStop(0, `rgba(255, 253, 240, ${alpha})`);
        grad.addColorStop(0.4, `rgba(253, 224, 71, ${alpha * 0.6})`);
        grad.addColorStop(1, "rgba(255, 255, 255, 0)");

        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        ctx.globalAlpha = alpha;
        ctx.drawImage(sprites[0], st.x - 12, st.y - 12, 24, 24);
        ctx.globalAlpha = 1;
      }

      // 2. Rising light beams on bloom
      for (let i = beamsRef.current.length - 1; i >= 0; i--) {
        const b = beamsRef.current[i];
        b.life += 1;
        const p = b.life / b.maxLife;
        if (p >= 1) {
          beamsRef.current.splice(i, 1);
          continue;
        }
        const alpha = (1 - p) * 0.42;
        const beamW = 24 * (1 - p * 0.55);
        const grad = ctx.createLinearGradient(b.x, height, b.x, b.topY - 35);
        grad.addColorStop(0, "rgba(255,255,255,0)");
        grad.addColorStop(0.5, b.color);
        grad.addColorStop(1, "rgba(255,255,255,0)");

        ctx.globalAlpha = alpha;
        ctx.fillStyle = grad;
        ctx.fillRect(b.x - beamW / 2, b.topY - 35, beamW, height - b.topY + 35);
        ctx.globalAlpha = 1;
      }

      // 3. Drifting flower petals
      for (const petal of petalsRef.current) {
        petal.swayPhase += 0.022;
        petal.x += petal.vx + windX + Math.sin(petal.swayPhase) * 0.5;
        petal.y += petal.vy;
        petal.rot += petal.vrot + windBoostRef.current * 0.07;
        petal.vx = petal.vx * 0.992 + 0.004;
        petal.vy = Math.min(1.15, petal.vy + 0.01);

        if (petal.y > height + 22) {
          petal.y = -18;
          petal.x = Math.random() * width;
          petal.vx = 0.3 + Math.random() * 0.55;
          petal.vy = 0.35 + Math.random() * 0.5;
        }
        if (petal.x > width + 22) petal.x = -18;
        if (petal.x < -36) petal.x = width + 18;

        ctx.save();
        ctx.translate(petal.x, petal.y);
        ctx.rotate(petal.rot);
        ctx.scale(1, 0.52 + Math.sin(petal.swayPhase) * 0.25);
        ctx.globalAlpha = isDawn ? petal.alpha : petal.alpha * 0.82;
        ctx.fillStyle = petal.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, petal.size, petal.size * 0.56, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 4. Fireflies (GPU sprite drawImage — ultra fast!)
      for (const f of firefliesRef.current) {
        f.phase += f.speed;
        f.vx += (Math.random() - 0.5) * 0.028;
        f.vx = Math.max(-0.55, Math.min(0.55, f.vx));
        f.x += f.vx + windX * 0.3;
        f.y += f.vy;

        if (f.y < -16) {
          f.y = height + 16;
          f.x = Math.random() * width;
        }
        if (f.x < -16) f.x = width + 16;
        if (f.x > width + 16) f.x = -16;

        const twinkle = 0.22 + 0.78 * Math.abs(Math.sin(f.phase));
        const half = f.size / 2;
        ctx.globalAlpha = isDawn ? twinkle * 0.45 : twinkle * 0.92;
        ctx.drawImage(sprites[f.spriteIdx], f.x - half, f.y - half, f.size, f.size);
      }
      ctx.globalAlpha = 1;

      // 5. Smooth glowing butterflies
      for (const b of butterfliesRef.current) {
        b.wingPhase += b.wingSpeed;
        b.retargetTimer -= 1;

        if (b.retargetTimer <= 0) {
          b.targetX = width * (0.12 + Math.random() * 0.76);
          b.targetY = height * (0.22 + Math.random() * 0.54);
          b.retargetTimer = 90 + Math.random() * 140;
        }

        b.vx += (b.targetX - b.x) * 0.00055;
        b.vy += (b.targetY - b.y) * 0.00055 + Math.sin(b.wingPhase) * 0.035;
        b.vx *= 0.975;
        b.vy *= 0.975;

        const spd = Math.hypot(b.vx, b.vy);
        if (spd > 2.4) {
          b.vx = (b.vx / spd) * 2.4;
          b.vy = (b.vy / spd) * 2.4;
        }

        b.x += b.vx + windX * 0.22;
        b.y += b.vy;

        if (frame % 14 === 0 && sparksRef.current.length < 130) {
          sparksRef.current.push({
            x: b.x,
            y: b.y,
            vx: (Math.random() - 0.5) * 0.25,
            vy: 0.2 + Math.random() * 0.25,
            size: 9,
            life: 0,
            maxLife: 24,
            spriteIdx: 0,
          });
        }

        const heading = Math.atan2(b.vy, b.vx) + Math.PI / 2;
        const flap = 0.2 + 0.8 * Math.abs(Math.sin(b.wingPhase));
        const s = b.size;

        // Soft aura behind butterfly using pre-rendered sprite
        ctx.globalAlpha = isDawn ? 0.22 : 0.45;
        ctx.drawImage(sprites[1], b.x - s * 1.6, b.y - s * 1.6, s * 3.2, s * 3.2);
        ctx.globalAlpha = 1;

        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(heading);

        ctx.save();
        ctx.scale(flap, 1);
        ctx.fillStyle = b.color1;
        ctx.globalAlpha = 0.92;
        ctx.beginPath();
        ctx.ellipse(-s * 0.58, -s * 0.22, s * 0.66, s * 0.44, -0.35, 0, Math.PI * 2);
        ctx.ellipse(s * 0.58, -s * 0.22, s * 0.66, s * 0.44, 0.35, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = b.color2;
        ctx.beginPath();
        ctx.ellipse(-s * 0.44, s * 0.3, s * 0.44, s * 0.32, 0.35, 0, Math.PI * 2);
        ctx.ellipse(s * 0.44, s * 0.3, s * 0.44, s * 0.32, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.fillStyle = "#fffbeb";
        ctx.beginPath();
        ctx.ellipse(0, 0, s * 0.12, s * 0.42, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 6. Click fireworks & stardust sparks (GPU sprite drawImage)
      const sparks = sparksRef.current;
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.02;
        s.vx *= 0.985;
        s.life += 1;

        const progress = s.life / s.maxLife;
        if (progress >= 1) {
          sparks.splice(i, 1);
          continue;
        }

        const sz = s.size * (1 - progress * 0.45);
        const half = sz / 2;
        ctx.globalAlpha = 1 - progress;
        ctx.drawImage(sprites[s.spriteIdx], s.x - half, s.y - half, sz, sz);
      }
      ctx.globalAlpha = 1;

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handlePointerMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 15,
        pointerEvents: "none",
      }}
    />
  );
};
