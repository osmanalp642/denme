"use client";

import React from "react";

export type FlowerPaletteKey =
  | "sakayik"
  | "lotus"
  | "orkide"
  | "gunbatimi"
  | "aycicegi";

export interface FlowerPalette {
  name: string;
  outerStart: string;
  outerEnd: string;
  midStart: string;
  midEnd: string;
  innerStart: string;
  innerEnd: string;
  core: string;
  glow: string;
  swatch: string;
}

export const FLOWER_PALETTES: Record<FlowerPaletteKey, FlowerPalette> = {
  sakayik: {
    name: "Pembe Şakayık",
    outerStart: "#9d174d",
    outerEnd: "#fbcfe8",
    midStart: "#ec4899",
    midEnd: "#fce7f3",
    innerStart: "#f472b6",
    innerEnd: "#fff1f2",
    core: "#fde047",
    glow: "rgba(244, 114, 182, 0.7)",
    swatch: "linear-gradient(135deg, #db2777, #fbcfe8)",
  },
  lotus: {
    name: "Altın Lotus",
    outerStart: "#b45309",
    outerEnd: "#fde68a",
    midStart: "#f59e0b",
    midEnd: "#fef3c7",
    innerStart: "#fbbf24",
    innerEnd: "#fffbeb",
    core: "#fff7ed",
    glow: "rgba(251, 191, 36, 0.68)",
    swatch: "linear-gradient(135deg, #d97706, #fef3c7)",
  },
  orkide: {
    name: "Gece Orkidesi",
    outerStart: "#5b21b6",
    outerEnd: "#ddd6fe",
    midStart: "#8b5cf6",
    midEnd: "#ede9fe",
    innerStart: "#a78bfa",
    innerEnd: "#faf5ff",
    core: "#fef08a",
    glow: "rgba(167, 139, 250, 0.72)",
    swatch: "linear-gradient(135deg, #7c3aed, #ede9fe)",
  },
  gunbatimi: {
    name: "Gün Batımı",
    outerStart: "#be123c",
    outerEnd: "#fdba74",
    midStart: "#f43f5e",
    midEnd: "#fed7aa",
    innerStart: "#fb7185",
    innerEnd: "#fff7ed",
    core: "#fde047",
    glow: "rgba(251, 146, 60, 0.68)",
    swatch: "linear-gradient(135deg, #e11d48, #fdba74)",
  },
  aycicegi: {
    name: "Ay Çiçeği",
    outerStart: "#0369a1",
    outerEnd: "#bae6fd",
    midStart: "#38bdf8",
    midEnd: "#e0f2fe",
    innerStart: "#7dd3fc",
    innerEnd: "#f0f9ff",
    core: "#fef08a",
    glow: "rgba(56, 189, 248, 0.68)",
    swatch: "linear-gradient(135deg, #0284c7, #e0f2fe)",
  },
};

export const PALETTE_KEYS: FlowerPaletteKey[] = [
  "sakayik",
  "lotus",
  "orkide",
  "gunbatimi",
  "aycicegi",
];

export interface FlowerItem {
  id: string;
  xPercent: number;
  stemHeight: number;
  scale: number;
  palette: FlowerPaletteKey;
  delay: number;
  tilt: number;
  swayDuration: number;
  curve: number;
  zIndex: number;
}

const SEPAL_ANGLES = [18, 90, 162, 234, 306];
const OUTER_ANGLES = [0, 36, 72, 108, 144, 180, 216, 252, 288, 324];
const MID_ANGLES = [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5];
const INNER_ANGLES = [0, 60, 120, 180, 240, 300];

const STAMEN_DOTS = [
  { cx: 110, cy: 95, r: 2.5 },
  { cx: 122, cy: 102, r: 2.2 },
  { cx: 123, cy: 115, r: 2.3 },
  { cx: 112, cy: 124, r: 2.2 },
  { cx: 98, cy: 117, r: 2.3 },
  { cx: 97, cy: 103, r: 2.2 },
  { cx: 110, cy: 110, r: 3.6 },
];

const FLOATING_POLLEN = [
  { cx: 98, cy: 100, px: "-16px", pdelay: "0s" },
  { cx: 122, cy: 102, px: "18px", pdelay: "0.7s" },
  { cx: 110, cy: 94, px: "5px", pdelay: "1.4s" },
  { cx: 104, cy: 108, px: "-10px", pdelay: "2.1s" },
  { cx: 116, cy: 110, px: "12px", pdelay: "2.8s" },
];

export const Flower: React.FC<{ flower: FlowerItem }> = React.memo(
  ({ flower }) => {
    const palette = FLOWER_PALETTES[flower.palette];
    const uid = flower.id;

    const svgHeight = 120 + flower.stemHeight;
    const stemBottomY = svgHeight;
    const ctrlX = 110 + flower.curve;
    const ctrlY = 110 + flower.stemHeight * 0.54;

    const leafLeftY = 110 + flower.stemHeight * 0.6;
    const leafRightY = 110 + flower.stemHeight * 0.44;
    const leafLeftX = 110 + flower.curve * 0.48;
    const leafRightX = 110 + flower.curve * 0.42;

    return (
      <div
        className="flower-anchor"
        style={{
          left: `${flower.xPercent}%`,
          zIndex: flower.zIndex,
          transform: `translateX(-50%) scale(${flower.scale})`,
        }}
      >
        <div
          className="flower-sway"
          style={
            {
              "--bloom-delay": `${flower.delay}s`,
              "--tilt": `${flower.tilt}deg`,
              "--sway-duration": `${flower.swayDuration}s`,
              "--sway-delay": `${flower.delay + 1.8}s`,
            } as React.CSSProperties
          }
        >
          <svg
            className="flower-svg"
            width={220}
            height={svgHeight}
            viewBox={`0 0 220 ${svgHeight}`}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id={`stem-${uid}`}
                x1="110"
                y1={stemBottomY}
                x2="110"
                y2="110"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#0f3324" />
                <stop offset="52%" stopColor="#2d6a4f" />
                <stop offset="100%" stopColor="#6ee7b7" />
              </linearGradient>

              <linearGradient
                id={`leaf-${uid}`}
                x1="0%"
                y1="100%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor="#143d2c" />
                <stop offset="55%" stopColor="#2d6a4f" />
                <stop offset="100%" stopColor="#74c69d" />
              </linearGradient>

              <linearGradient
                id={`outer-${uid}`}
                x1="110"
                y1="110"
                x2="110"
                y2="22"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor={palette.outerStart} />
                <stop offset="100%" stopColor={palette.outerEnd} />
              </linearGradient>

              <linearGradient
                id={`mid-${uid}`}
                x1="110"
                y1="110"
                x2="110"
                y2="38"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor={palette.midStart} />
                <stop offset="100%" stopColor={palette.midEnd} />
              </linearGradient>

              <linearGradient
                id={`inner-${uid}`}
                x1="110"
                y1="110"
                x2="110"
                y2="56"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor={palette.innerStart} />
                <stop offset="100%" stopColor={palette.innerEnd} />
              </linearGradient>

              <radialGradient id={`glow-${uid}`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor={palette.glow} />
                <stop offset="55%" stopColor={palette.glow} stopOpacity="0.28" />
                <stop offset="100%" stopColor="rgba(0,0,0,0)" />
              </radialGradient>
            </defs>

            {/* Curved stem */}
            <path
              className="stem-path"
              d={`M 110 ${stemBottomY} Q ${ctrlX} ${ctrlY} 110 112`}
              stroke={`url(#stem-${uid})`}
              strokeWidth="5"
              strokeLinecap="round"
            />

            {/* Rising glowing orb */}
            <circle
              className="stem-glow-orb"
              cx="110"
              cy="110"
              r="18"
              fill={`url(#glow-${uid})`}
            />

            {/* Left leaf */}
            <g className="leaf-left">
              <path
                d={`M ${leafLeftX} ${leafLeftY} C ${leafLeftX - 44} ${
                  leafLeftY - 10
                }, ${leafLeftX - 60} ${leafLeftY - 44}, ${leafLeftX - 36} ${
                  leafLeftY - 56
                } C ${leafLeftX - 16} ${leafLeftY - 46}, ${leafLeftX - 5} ${
                  leafLeftY - 22
                }, ${leafLeftX} ${leafLeftY} Z`}
                fill={`url(#leaf-${uid})`}
                opacity="0.95"
              />
              <path
                d={`M ${leafLeftX} ${leafLeftY} Q ${leafLeftX - 24} ${
                  leafLeftY - 22
                } ${leafLeftX - 36} ${leafLeftY - 52}`}
                stroke="rgba(255,255,255,0.25)"
                strokeWidth="1"
                strokeLinecap="round"
              />
            </g>

            {/* Right leaf */}
            <g className="leaf-right">
              <path
                d={`M ${leafRightX} ${leafRightY} C ${leafRightX + 44} ${
                  leafRightY - 12
                }, ${leafRightX + 60} ${leafRightY - 46}, ${leafRightX + 36} ${
                  leafRightY - 58
                } C ${leafRightX + 16} ${leafRightY - 48}, ${leafRightX + 5} ${
                  leafRightY - 20
                }, ${leafRightX} ${leafRightY} Z`}
                fill={`url(#leaf-${uid})`}
                opacity="0.95"
              />
              <path
                d={`M ${leafRightX} ${leafRightY} Q ${leafRightX + 24} ${
                  leafRightY - 22
                } ${leafRightX + 36} ${leafRightY - 54}`}
                stroke="rgba(255,255,255,0.25)"
                strokeWidth="1"
                strokeLinecap="round"
              />
            </g>

            {/* Bloom head */}
            <g className="bloom-head">
              {/* Bioluminescent halo */}
              <circle
                className="bloom-glow"
                cx="110"
                cy="110"
                r="104"
                fill={`url(#glow-${uid})`}
              />

              {/* Rotating fairy halo ring behind the flower */}
              <circle
                className="magic-halo-ring"
                cx="110"
                cy="110"
                r="82"
                stroke={palette.outerEnd}
                strokeWidth="1.2"
                strokeDasharray="4 10"
              />

              {/* Sepals */}
              {SEPAL_ANGLES.map((angle, idx) => (
                <path
                  key={`s-${angle}`}
                  className="sepal-petal"
                  style={
                    {
                      "--angle": `${angle}deg`,
                      "--stagger": `${idx * 0.03}s`,
                    } as React.CSSProperties
                  }
                  d="M 110 110 C 100 92, 99 68, 110 54 C 121 68, 120 92, 110 110 Z"
                  fill={`url(#leaf-${uid})`}
                />
              ))}

              {/* Outer petals (10) */}
              {OUTER_ANGLES.map((angle, idx) => (
                <g
                  key={`o-${angle}`}
                  className="petal-outer"
                  style={
                    {
                      "--angle": `${angle}deg`,
                      "--stagger": `${idx * 0.042}s`,
                    } as React.CSSProperties
                  }
                >
                  <path
                    d="M 110 110 C 83 82, 79 40, 110 22 C 141 40, 137 82, 110 110 Z"
                    fill={`url(#outer-${uid})`}
                    stroke="rgba(255,255,255,0.34)"
                    strokeWidth="0.95"
                  />
                  <path
                    d="M 110 106 L 110 36"
                    stroke="rgba(255,255,255,0.22)"
                    strokeWidth="0.85"
                    strokeLinecap="round"
                  />
                </g>
              ))}

              {/* Middle petals (8) */}
              {MID_ANGLES.map((angle, idx) => (
                <path
                  key={`m-${angle}`}
                  className="petal-mid"
                  style={
                    {
                      "--angle": `${angle}deg`,
                      "--stagger": `${idx * 0.04}s`,
                    } as React.CSSProperties
                  }
                  d="M 110 110 C 87 86, 86 52, 110 38 C 134 52, 133 86, 110 110 Z"
                  fill={`url(#mid-${uid})`}
                  stroke="rgba(255,255,255,0.38)"
                  strokeWidth="0.9"
                />
              ))}

              {/* Inner cupped petals (6) */}
              {INNER_ANGLES.map((angle, idx) => (
                <path
                  key={`i-${angle}`}
                  className="petal-inner"
                  style={
                    {
                      "--angle": `${angle}deg`,
                      "--stagger": `${idx * 0.042}s`,
                    } as React.CSSProperties
                  }
                  d="M 110 110 C 94 92, 94 66, 110 54 C 126 66, 126 92, 110 110 Z"
                  fill={`url(#inner-${uid})`}
                  stroke="rgba(255,255,255,0.48)"
                  strokeWidth="0.85"
                />
              ))}

              {/* Radiant golden core */}
              <g className="flower-core">
                <circle
                  cx="110"
                  cy="110"
                  r="20"
                  fill={palette.core}
                  opacity="0.36"
                />
                <circle
                  cx="110"
                  cy="110"
                  r="11"
                  fill={palette.core}
                  opacity="0.94"
                />
                {STAMEN_DOTS.map((dot, idx) => (
                  <circle
                    key={idx}
                    cx={dot.cx}
                    cy={dot.cy}
                    r={dot.r}
                    fill="#fffbeb"
                    opacity="0.98"
                  />
                ))}
              </g>

              {/* Rising glowing pollen motes */}
              {FLOATING_POLLEN.map((mote, idx) => (
                <circle
                  key={`p-${idx}`}
                  className="pollen-float"
                  style={
                    {
                      "--px": mote.px,
                      "--pdelay": mote.pdelay,
                    } as React.CSSProperties
                  }
                  cx={mote.cx}
                  cy={mote.cy}
                  r="2.4"
                  fill="#fef08a"
                />
              ))}
            </g>
          </svg>
        </div>
      </div>
    );
  }
);

Flower.displayName = "Flower";
