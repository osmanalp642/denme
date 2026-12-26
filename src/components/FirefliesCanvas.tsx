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
  r: number;
  phase: number;
  speed: number;
  hue: string;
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
  r: number;
  life: number;
  maxLife: number;
  color: string;
  star?: boolean;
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

const PETAL_COLORS = [
  "#fbcfe8",
  "#fde68a",
  "#ddd6fe",
  "#fed7aa",
  "#bae6fd",
  "#f9a8d4",
];

const BUTTERFLY_PALETTES = [
  ["#f472b6", "#fde047"],
  ["#38bdf8", "#e0f2fe"],
  ["#c084fc", "#fbcfe8"],
  ["#fbbf24", "#fff7ed"],
  ["#34d399", "#a7f3d0"],
];

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x, y - r * 1.9);
  ctx.quadraticCurveTo(x, y, x + r * 1.9, y);
  ctx.quadraticCurveTo(x, y, x, y + r * 1.9);
  ctx.quadraticCurveTo(x, y, x - r * 1.9, y);
  ctx.quadraticCurveTo(x, y, x, y - r * 1.9);
  ctx.closePath();
  ctx.fill();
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
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const windBoostRef = useRef(0);
  const themeRef = useRef(theme);
  themeRef.current = theme;

  // Trigger dramatic wind gust of petals & sparkles
  useEffect(() => {
    if (windTrigger === 0) return;
    windBoostRef.current = 1.0;
    const width = window.innerWidth;
    const height = window.innerHeight;
    for (let i = 0; i < 36; i++) {
      petalsRef.current.push({
        x: -30 - Math.random() * 180,
        y: Math.random() * height,
        vx: 3.6 + Math.random() * 4.2,
        vy: -0.6 + Math.random() * 1.8,
        size: 6 + Math.random() * 7,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.14,
        swayPhase: Math.random() * Math.PI * 2,
        color: PETAL_COLORS[i % PETAL_COLORS.length],
        alpha: 0.72,
      });
    }
    if (petalsRef.current.length > 90) {
      petalsRef.current = petalsRef.current.slice(-90);
    }
    // Spawn a celebratory shooting star too
    shootingStarsRef.current.push({
      x: width * (0.2 + Math.random() * 0.5),
      y: height * (0.06 + Math.random() * 0.18),
      vx: 11 + Math.random() * 6,
      vy: 3.5 + Math.random() * 2.5,
      len: 140 + Math.random() * 70,
      life: 0,
      maxLife: 45,
    });
  }, [windTrigger]);

  // Burst of luminous fireworks + rising light beam + spiral petals
  useEffect(() => {
    if (!burst) return;
    const count = burst.grand ? 70 : 48;

    // Rising light pillar from ground to bloom point
    beamsRef.current.push({
      x: burst.x,
      topY: burst.y,
      color: burst.color,
      life: 0,
      maxLife: 46,
    });

    // Multi-ring radial stardust explosion
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.25;
      const speed = (burst.grand ? 1.6 : 1.2) + Math.random() * 4.4;
      sparksRef.current.push({
        x: burst.x,
        y: burst.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.3,
        r: 1.5 + Math.random() * 2.9,
        life: 0,
        maxLife: 45 + Math.random() * 42,
        color:
          i % 4 === 0
            ? "#fef08a"
            : i % 4 === 1
            ? "#ffffff"
            : burst.color,
        star: i % 3 === 0,
      });
    }

    // Bursting flying petals from bloom point
    for (let i = 0; i < 10; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.2 + Math.random() * 2.6;
      petalsRef.current.push({
        x: burst.x,
        y: burst.y,
        vx: Math.cos(angle) * speed + 0.5,
        vy: Math.sin(angle) * speed - 1.1,
        size: 5 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.12,
        swayPhase: Math.random() * Math.PI * 2,
        color: burst.color,
        alpha: 0.8,
      });
    }
    if (petalsRef.current.length > 85) {
      petalsRef.current = petalsRef.current.slice(-85);
    }

    // Attract a couple of butterflies toward the new flower
    butterfliesRef.current.slice(0, 3).forEach((b) => {
      b.targetX = burst.x + (Math.random() - 0.5) * 90;
      b.targetY = burst.y + (Math.random() - 0.5) * 70;
      b.retargetTimer = 140;
    });
  }, [burst]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    // Rich stardust wand cursor trail
    let lastTrailTime = 0;
    const handlePointerMove = (e: PointerEvent) => {
      pointerRef.current = { x: e.clientX, y: e.clientY, active: true };
      const now = performance.now();
      if (now - lastTrailTime < 22) return;
      lastTrailTime = now;

      for (let i = 0; i < 2; i++) {
        sparksRef.current.push({
          x: e.clientX + (Math.random() - 0.5) * 10,
          y: e.clientY + (Math.random() - 0.5) * 10,
          vx: (Math.random() - 0.5) * 0.9,
          vy: -0.4 - Math.random() * 0.9,
          r: 1.3 + Math.random() * 2.1,
          life: 0,
          maxLife: 28 + Math.random() * 22,
          color:
            i === 0
              ? themeRef.current === "dawn"
                ? "#ec4899"
                : "#fde047"
              : "#f9a8d4",
          star: i === 0,
        });
      }
    };
    window.addEventListener("pointermove", handlePointerMove);

    // Seed glowing fireflies
    if (firefliesRef.current.length === 0) {
      const hues = ["#fde047", "#f9a8d4", "#a78bfa", "#67e8f9", "#fef08a"];
      for (let i = 0; i < 56; i++) {
        firefliesRef.current.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.55,
          vy: -0.18 - Math.random() * 0.42,
          r: 1.4 + Math.random() * 2.6,
          phase: Math.random() * Math.PI * 2,
          speed: 0.025 + Math.random() * 0.035,
          hue: hues[i % hues.length],
        });
      }
    }

    // Seed drifting petals
    if (petalsRef.current.length === 0) {
      for (let i = 0; i < 28; i++) {
        petalsRef.current.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: 0.35 + Math.random() * 0.65,
          vy: 0.35 + Math.random() * 0.6,
          size: 5 + Math.random() * 6.5,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.045,
          swayPhase: Math.random() * Math.PI * 2,
          color: PETAL_COLORS[i % PETAL_COLORS.length],
          alpha: 0.34 + Math.random() * 0.42,
        });
      }
    }

    // Seed luminous butterflies!
    if (butterfliesRef.current.length === 0) {
      for (let i = 0; i < 8; i++) {
        const pal = BUTTERFLY_PALETTES[i % BUTTERFLY_PALETTES.length];
        butterfliesRef.current.push({
          x: Math.random() * width,
          y: height * (0.25 + Math.random() * 0.55),
          vx: (Math.random() - 0.5) * 1.5,
          vy: (Math.random() - 0.5) * 1.0,
          wingPhase: Math.random() * Math.PI * 2,
          wingSpeed: 0.16 + Math.random() * 0.08,
          size: 9 + Math.random() * 5.5,
          color1: pal[0],
          color2: pal[1],
          targetX: width * (0.15 + Math.random() * 0.7),
          targetY: height * (0.3 + Math.random() * 0.5),
          retargetTimer: 80 + Math.random() * 140,
        });
      }
    }

    let frameCount = 0;

    const render = () => {
      frameCount += 1;
      ctx.clearRect(0, 0, width, height);
      const isDawn = themeRef.current === "dawn";

      // Smoothly decay wind boost
      windBoostRef.current *= 0.985;
      const windX = windBoostRef.current * 4.5;

      // Occasional shooting stars in night mode
      if (!isDawn && frameCount % 160 === 0 && Math.random() < 0.78) {
        shootingStarsRef.current.push({
          x: width * (0.05 + Math.random() * 0.65),
          y: height * (0.04 + Math.random() * 0.25),
          vx: 10 + Math.random() * 6,
          vy: 3.2 + Math.random() * 2.8,
          len: 110 + Math.random() * 80,
          life: 0,
          maxLife: 42,
        });
      }

      // 1. Shooting stars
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
        grad.addColorStop(0.35, `rgba(253, 224, 71, ${alpha * 0.65})`);
        grad.addColorStop(1, "rgba(255, 255, 255, 0)");

        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.shadowBlur = 14;
        ctx.shadowColor = "#fde047";
        drawFourPointStar(ctx, st.x, st.y, 2.4);
        ctx.shadowBlur = 0;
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
        const alpha = (1 - p) * 0.55;
        const beamWidth = 28 * (1 - p * 0.6);
        const grad = ctx.createLinearGradient(b.x, height, b.x, b.topY - 40);
        grad.addColorStop(0, "rgba(255,255,255,0)");
        grad.addColorStop(0.5, b.color);
        grad.addColorStop(1, "rgba(255,255,255,0)");

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = grad;
        ctx.fillRect(b.x - beamWidth / 2, b.topY - 40, beamWidth, height - b.topY + 40);
        ctx.restore();
      }

      // 3. Drifting 3D-tumbling flower petals
      for (const petal of petalsRef.current) {
        petal.swayPhase += 0.024;
        petal.x += petal.vx + windX + Math.sin(petal.swayPhase) * 0.55;
        petal.y += petal.vy;
        petal.rot += petal.vrot + windBoostRef.current * 0.08;
        petal.vx = petal.vx * 0.992 + 0.004;
        petal.vy = Math.min(1.2, petal.vy + 0.01);

        if (petal.y > height + 24) {
          petal.y = -20;
          petal.x = Math.random() * width;
          petal.vx = 0.35 + Math.random() * 0.6;
          petal.vy = 0.35 + Math.random() * 0.55;
        }
        if (petal.x > width + 24) petal.x = -20;
        if (petal.x < -40) petal.x = width + 20;

        ctx.save();
        ctx.translate(petal.x, petal.y);
        ctx.rotate(petal.rot);
        ctx.scale(1, 0.5 + Math.sin(petal.swayPhase) * 0.28);
        ctx.globalAlpha = isDawn ? petal.alpha : petal.alpha * 0.8;
        ctx.fillStyle = petal.color;
        ctx.shadowBlur = isDawn ? 0 : 8;
        ctx.shadowColor = petal.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, petal.size, petal.size * 0.56, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 4. Bioluminescent fireflies
      for (const f of firefliesRef.current) {
        f.phase += f.speed;
        f.vx += (Math.random() - 0.5) * 0.03;
        f.vx = Math.max(-0.65, Math.min(0.65, f.vx));
        f.x += f.vx + windX * 0.35;
        f.y += f.vy;

        if (f.y < -14) {
          f.y = height + 14;
          f.x = Math.random() * width;
        }
        if (f.x < -14) f.x = width + 14;
        if (f.x > width + 14) f.x = -14;

        const twinkle = 0.25 + 0.75 * Math.abs(Math.sin(f.phase));
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = isDawn ? "#ec4899" : f.hue;
        ctx.globalAlpha = isDawn ? twinkle * 0.45 : twinkle * 0.92;
        ctx.shadowBlur = isDawn ? 6 : 18;
        ctx.shadowColor = isDawn ? "#f472b6" : f.hue;
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // 5. Glowing flapping butterflies!
      for (const b of butterfliesRef.current) {
        b.wingPhase += b.wingSpeed;
        b.retargetTimer -= 1;

        if (b.retargetTimer <= 0) {
          b.targetX = width * (0.1 + Math.random() * 0.8);
          b.targetY = height * (0.2 + Math.random() * 0.58);
          b.retargetTimer = 90 + Math.random() * 160;
        }

        const dx = b.targetX - b.x;
        const dy = b.targetY - b.y;
        b.vx += dx * 0.00055;
        b.vy += dy * 0.00055;

        // Subtle flutter bobbing
        b.vy += Math.sin(b.wingPhase) * 0.04;
        b.vx *= 0.975;
        b.vy *= 0.975;

        const maxSpd = 2.6;
        const spd = Math.hypot(b.vx, b.vy);
        if (spd > maxSpd) {
          b.vx = (b.vx / spd) * maxSpd;
          b.vy = (b.vy / spd) * maxSpd;
        }

        b.x += b.vx + windX * 0.25;
        b.y += b.vy;

        // Occasional fairy dust drop behind butterfly
        if (frameCount % 9 === 0 && Math.random() < 0.45) {
          sparksRef.current.push({
            x: b.x,
            y: b.y,
            vx: (Math.random() - 0.5) * 0.3,
            vy: 0.2 + Math.random() * 0.3,
            r: 1.1,
            life: 0,
            maxLife: 26,
            color: b.color2,
          });
        }

        const heading = Math.atan2(b.vy, b.vx) + Math.PI / 2;
        const flap = 0.22 + 0.78 * Math.abs(Math.sin(b.wingPhase));
        const s = b.size;

        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(heading);
        ctx.shadowBlur = isDawn ? 8 : 16;
        ctx.shadowColor = b.color1;

        // Left upper & lower wing
        ctx.save();
        ctx.scale(flap, 1);
        ctx.fillStyle = b.color1;
        ctx.globalAlpha = 0.88;
        ctx.beginPath();
        ctx.ellipse(-s * 0.58, -s * 0.22, s * 0.65, s * 0.44, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = b.color2;
        ctx.beginPath();
        ctx.ellipse(-s * 0.44, s * 0.3, s * 0.44, s * 0.32, 0.35, 0, Math.PI * 2);
        ctx.fill();

        // Right upper & lower wing
        ctx.fillStyle = b.color1;
        ctx.beginPath();
        ctx.ellipse(s * 0.58, -s * 0.22, s * 0.65, s * 0.44, 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = b.color2;
        ctx.beginPath();
        ctx.ellipse(s * 0.44, s * 0.3, s * 0.44, s * 0.32, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Glowing body
        ctx.fillStyle = "#fffbeb";
        ctx.globalAlpha = 0.95;
        ctx.beginPath();
        ctx.ellipse(0, 0, s * 0.12, s * 0.42, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 6. Click fireworks & stardust sparks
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

        const radius = s.r * (1 - progress * 0.45);
        ctx.fillStyle = s.color;
        ctx.globalAlpha = 1 - progress;
        ctx.shadowBlur = 12;
        ctx.shadowColor = s.color;

        if (s.star) {
          drawFourPointStar(ctx, s.x, s.y, radius);
        } else {
          ctx.beginPath();
          ctx.arc(s.x, s.y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      ctx.shadowBlur = 0;
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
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
