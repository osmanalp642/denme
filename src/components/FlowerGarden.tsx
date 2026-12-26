"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Flower,
  FLOWER_PALETTES,
  FlowerItem,
  FlowerPaletteKey,
  PALETTE_KEYS,
} from "./Flower";
import { BurstEvent, FirefliesCanvas } from "./FirefliesCanvas";
import { playArpeggioShow, playBloomChime } from "@/lib/chimeAudio";

type PaletteSelection = FlowerPaletteKey | "karisik";

interface RippleItem {
  id: number;
  x: number;
  y: number;
  color: string;
}

function createInitialBouquet(seed: number): FlowerItem[] {
  return [
    {
      id: `hero-far-l-${seed}`,
      xPercent: 20,
      stemHeight: 175,
      scale: 0.78,
      palette: "aycicegi",
      delay: 0.7,
      tilt: -8,
      swayDuration: 6.4,
      curve: -20,
      zIndex: 3,
    },
    {
      id: `hero-left-${seed}`,
      xPercent: 35,
      stemHeight: 225,
      scale: 0.9,
      palette: "orkide",
      delay: 0.4,
      tilt: -5,
      swayDuration: 6.8,
      curve: -16,
      zIndex: 5,
    },
    {
      id: `hero-right-${seed}`,
      xPercent: 65,
      stemHeight: 230,
      scale: 0.92,
      palette: "lotus",
      delay: 0.55,
      tilt: 5,
      swayDuration: 6.2,
      curve: 16,
      zIndex: 6,
    },
    {
      id: `hero-far-r-${seed}`,
      xPercent: 80,
      stemHeight: 180,
      scale: 0.8,
      palette: "gunbatimi",
      delay: 0.85,
      tilt: 8,
      swayDuration: 6.6,
      curve: 20,
      zIndex: 4,
    },
    {
      id: `hero-center-${seed}`,
      xPercent: 50,
      stemHeight: 290,
      scale: 1.15,
      palette: "sakayik",
      delay: 0.08,
      tilt: 0,
      swayDuration: 7.2,
      curve: 8,
      zIndex: 10,
    },
  ];
}

function createGrandShow(
  seed: number,
  selected: PaletteSelection
): FlowerItem[] {
  const spots = [
    { x: 9, h: 155, s: 0.72, tilt: -9, curve: -20, d: 0.65 },
    { x: 18, h: 215, s: 0.84, tilt: -7, curve: -16, d: 0.5 },
    { x: 27, h: 260, s: 0.94, tilt: -5, curve: -12, d: 0.35 },
    { x: 35, h: 190, s: 0.82, tilt: -3, curve: 14, d: 0.22 },
    { x: 43, h: 250, s: 0.96, tilt: -2, curve: -10, d: 0.14 },
    { x: 50, h: 315, s: 1.18, tilt: 0, curve: 6, d: 0.04 },
    { x: 57, h: 255, s: 0.96, tilt: 2, curve: 10, d: 0.14 },
    { x: 65, h: 195, s: 0.84, tilt: 3, curve: -14, d: 0.22 },
    { x: 73, h: 265, s: 0.95, tilt: 5, curve: 14, d: 0.35 },
    { x: 82, h: 220, s: 0.86, tilt: 7, curve: 16, d: 0.5 },
    { x: 91, h: 160, s: 0.74, tilt: 9, curve: 20, d: 0.65 },
  ];

  return spots.map((spot, idx) => ({
    id: `show-${seed}-${idx}`,
    xPercent: spot.x,
    stemHeight: spot.h,
    scale: spot.s,
    palette:
      selected === "karisik"
        ? PALETTE_KEYS[idx % PALETTE_KEYS.length]
        : selected,
    delay: spot.d,
    tilt: spot.tilt,
    swayDuration: 5.2 + (idx % 4) * 0.75,
    curve: spot.curve,
    zIndex: Math.floor(420 - spot.h),
  }));
}

const GRASS_BLADES = [
  { x: 40, h: 85, c: -16, d: "4.1s", delay: "0s", fill: "var(--grass-dark)" },
  { x: 95, h: 112, c: 18, d: "4.8s", delay: "0.4s", fill: "var(--grass-mid)" },
  { x: 165, h: 92, c: -14, d: "3.9s", delay: "0.9s", fill: "var(--grass-light)" },
  { x: 245, h: 120, c: 20, d: "5.2s", delay: "0.2s", fill: "var(--grass-dark)" },
  { x: 330, h: 96, c: -18, d: "4.4s", delay: "1.1s", fill: "var(--grass-mid)" },
  { x: 420, h: 108, c: 14, d: "4.6s", delay: "0.6s", fill: "var(--grass-light)" },
  { x: 515, h: 88, c: -15, d: "3.8s", delay: "1.3s", fill: "var(--grass-dark)" },
  { x: 610, h: 116, c: 18, d: "5.0s", delay: "0.3s", fill: "var(--grass-mid)" },
  { x: 705, h: 94, c: -20, d: "4.3s", delay: "0.8s", fill: "var(--grass-light)" },
  { x: 800, h: 122, c: 16, d: "5.4s", delay: "0.5s", fill: "var(--grass-dark)" },
  { x: 895, h: 98, c: -14, d: "4.2s", delay: "1.2s", fill: "var(--grass-mid)" },
  { x: 985, h: 110, c: 22, d: "4.7s", delay: "0.1s", fill: "var(--grass-light)" },
  { x: 1080, h: 86, c: -18, d: "4.0s", delay: "0.7s", fill: "var(--grass-dark)" },
  { x: 1170, h: 118, c: 16, d: "5.1s", delay: "1.0s", fill: "var(--grass-mid)" },
  { x: 1265, h: 95, c: -16, d: "4.5s", delay: "0.4s", fill: "var(--grass-light)" },
  { x: 1360, h: 106, c: 18, d: "4.9s", delay: "0.9s", fill: "var(--grass-dark)" },
];

export const FlowerGarden: React.FC = () => {
  const searchParams = useSearchParams();

  const [replaySeed, setReplaySeed] = useState(1);
  const [flowers, setFlowers] = useState<FlowerItem[]>(() =>
    createInitialBouquet(1)
  );
  const [selectedPalette, setSelectedPalette] =
    useState<PaletteSelection>("karisik");
  const [theme, setTheme] = useState<"night" | "dawn">("night");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [burst, setBurst] = useState<BurstEvent | null>(null);
  const [windTrigger, setWindTrigger] = useState(0);
  const [ripples, setRipples] = useState<RippleItem[]>([]);

  // Dedication note
  const [recipient, setRecipient] = useState("");
  const [message, setMessage] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [draftRecipient, setDraftRecipient] = useState("");
  const [draftMessage, setDraftMessage] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const isim = searchParams.get("isim") ?? "";
    const mesaj = searchParams.get("mesaj") ?? "";
    if (isim) setRecipient(isim);
    if (mesaj) setMessage(mesaj);
  }, [searchParams]);

  const pickPalette = useCallback((): FlowerPaletteKey => {
    if (selectedPalette !== "karisik") return selectedPalette;
    return PALETTE_KEYS[Math.floor(Math.random() * PALETTE_KEYS.length)];
  }, [selectedPalette]);

  const spawnRipple = useCallback((x: number, y: number, color: string) => {
    const rippleId = Date.now() + Math.random();
    setRipples((prev) => [...prev.slice(-8), { id: rippleId, x, y, color }]);
    setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== rippleId));
    }, 1250);
  }, []);

  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest(".control-dock") || target.closest(".modal-backdrop")) {
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const xPercent = Math.max(
      6,
      Math.min(94, ((e.clientX - rect.left) / rect.width) * 100)
    );
    const distFromBottom = rect.bottom - e.clientY;
    const stemHeight = Math.max(125, Math.min(400, distFromBottom - 70));
    const palette = pickPalette();
    const scale = 0.75 + Math.random() * 0.45;
    const now = Date.now();
    const id = `f-${now}-${Math.floor(Math.random() * 10000)}`;
    const glowColor = FLOWER_PALETTES[palette].outerEnd;

    const newFlower: FlowerItem = {
      id,
      xPercent,
      stemHeight,
      scale,
      palette,
      delay: 0,
      tilt: (Math.random() - 0.5) * 10,
      swayDuration: 5.0 + Math.random() * 3.0,
      curve: (Math.random() - 0.5) * 34,
      zIndex: Math.floor(450 - stemHeight),
    };

    setFlowers((prev) => {
      const trimmed = prev.length >= 30 ? prev.slice(prev.length - 29) : prev;
      return [...trimmed, newFlower];
    });

    setBurst({
      x: e.clientX,
      y: e.clientY,
      color: glowColor,
      id: now,
    });

    spawnRipple(e.clientX, e.clientY, glowColor);

    if (soundEnabled) {
      playBloomChime();
    }
  };

  const handleGrandShow = () => {
    const nextSeed = replaySeed + 1;
    setReplaySeed(nextSeed);
    setFlowers(createGrandShow(nextSeed, selectedPalette));
    setWindTrigger((w) => w + 1);

    const cx = window.innerWidth / 2;
    const cy = window.innerHeight * 0.48;
    setBurst({
      x: cx,
      y: cy,
      color: "#fbcfe8",
      id: Date.now(),
      grand: true,
    });
    spawnRipple(cx, cy, "#fde047");

    if (soundEnabled) {
      playArpeggioShow();
    }
  };

  const handleWindGust = () => {
    setWindTrigger((w) => w + 1);
    if (soundEnabled) {
      playBloomChime(5);
    }
  };

  const openNoteModal = () => {
    setDraftRecipient(recipient);
    setDraftMessage(message);
    setCopied(false);
    setModalOpen(true);
  };

  const handleSaveNote = () => {
    setRecipient(draftRecipient.trim());
    setMessage(draftMessage.trim());
    setModalOpen(false);
  };

  const handleCopyShareLink = async () => {
    const r = draftRecipient.trim();
    const m = draftMessage.trim();
    setRecipient(r);
    setMessage(m);

    const url = new URL(window.location.href);
    if (r) url.searchParams.set("isim", r);
    else url.searchParams.delete("isim");

    if (m) url.searchParams.set("mesaj", m);
    else url.searchParams.delete("mesaj");

    try {
      await navigator.clipboard.writeText(url.toString());
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.history.replaceState({}, "", url.toString());
      setCopied(true);
    }
  };

  return (
    <main
      className="garden-shell"
      data-theme={theme}
      onClick={handleStageClick}
    >
      <div className="aurora-layer" />
      <div className="celestial-orb" />
      <div className="stars-layer" />

      <FirefliesCanvas
        burst={burst}
        windTrigger={windTrigger}
        theme={theme}
      />

      {/* Double shockwave magic ripples on click */}
      {ripples.map((r) => (
        <React.Fragment key={r.id}>
          <span
            className="magic-ripple"
            style={
              {
                left: r.x,
                top: r.y,
                "--ripple-color": r.color,
              } as React.CSSProperties
            }
          />
          <span
            className="magic-ripple secondary"
            style={
              {
                left: r.x,
                top: r.y,
                "--ripple-color": "#fde047",
              } as React.CSSProperties
            }
          />
        </React.Fragment>
      ))}

      <header className="top-overlay">
        <div className="eyebrow">
          <span className="eyebrow-dot" />
          <span>{flowers.length} çiçek açtı</span>
        </div>

        <h1 className="hero-title">Çiçek Açsın</h1>
        <p className="hero-subtitle">
          Ekrana dokun, her dokunuşta yeni bir çiçek ışık şöleniyle açsın.
        </p>

        {(recipient || message) && (
          <div className="dedication-card">
            {recipient && <div className="dedication-to">{recipient} için</div>}
            {message && <p className="dedication-text">{message}</p>}
          </div>
        )}
      </header>

      <section className="flowers-stage" aria-label="Çiçek bahçesi">
        {flowers.map((flower) => (
          <Flower key={flower.id} flower={flower} />
        ))}
      </section>

      {/* Swaying layered meadow grass */}
      <div className="meadow-layer" aria-hidden="true">
        <svg
          className="meadow-svg"
          viewBox="0 0 1400 150"
          preserveAspectRatio="none"
        >
          {GRASS_BLADES.map((b, idx) => (
            <path
              key={idx}
              className="grass-blade"
              style={
                {
                  "--gd": b.d,
                  "--gdelay": b.delay,
                } as React.CSSProperties
              }
              d={`M ${b.x - 10} 155 Q ${b.x + b.c} ${150 - b.h * 0.55} ${
                b.x + b.c * 1.4
              } ${150 - b.h} Q ${b.x + b.c * 0.4 + 8} ${150 - b.h * 0.45} ${
                b.x + 12
              } 155 Z`}
              fill={b.fill}
              opacity="0.9"
            />
          ))}
        </svg>
      </div>
      <div className="meadow-mist" />

      <nav className="control-dock" aria-label="Bahçe kontrolleri">
        <div className="palette-group" role="group" aria-label="Çiçek rengi">
          <button
            type="button"
            className={`swatch-btn ${
              selectedPalette === "karisik" ? "active" : ""
            }`}
            title="Karışık Renkler"
            aria-label="Karışık Renkler"
            style={{
              background:
                "conic-gradient(#ec4899, #f59e0b, #8b5cf6, #38bdf8, #ec4899)",
            }}
            onClick={() => setSelectedPalette("karisik")}
          />
          {PALETTE_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              className={`swatch-btn ${selectedPalette === key ? "active" : ""}`}
              title={FLOWER_PALETTES[key].name}
              aria-label={FLOWER_PALETTES[key].name}
              style={{ background: FLOWER_PALETTES[key].swatch }}
              onClick={() => setSelectedPalette(key)}
            />
          ))}
        </div>

        <button
          type="button"
          className="dock-btn magic"
          onClick={handleGrandShow}
        >
          Sihirli Şölen ✨
        </button>

        <button type="button" className="dock-btn" onClick={handleWindGust}>
          Rüzgâr Estir 🌬️
        </button>

        <button
          type="button"
          className="dock-btn"
          onClick={() => setTheme((t) => (t === "night" ? "dawn" : "night"))}
        >
          {theme === "night" ? "Sabah ☀️" : "Gece 🌙"}
        </button>

        <button
          type="button"
          className="dock-btn"
          onClick={() => setSoundEnabled((s) => !s)}
        >
          {soundEnabled ? "Ses Açık 🔊" : "Ses Kapalı 🔇"}
        </button>

        <button
          type="button"
          className="dock-btn primary"
          onClick={openNoteModal}
        >
          Not Ekle & Paylaş
        </button>
      </nav>

      {modalOpen && (
        <div
          className="modal-backdrop"
          onClick={() => setModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="note-modal-title"
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 id="note-modal-title" className="modal-title">
              Kişisel Not Ekle
            </h2>
            <p className="modal-desc">
              İstersen bu çiçek bahçesini birine hediye et. Linki kopyaladığında
              notun otomatik olarak ekranda görünür.
            </p>

            <label className="field-label" htmlFor="recipient-input">
              Kime (isteğe bağlı)
            </label>
            <input
              id="recipient-input"
              className="field-input"
              type="text"
              placeholder="Örn: Zeynep"
              maxLength={40}
              value={draftRecipient}
              onChange={(e) => setDraftRecipient(e.target.value)}
            />

            <label className="field-label" htmlFor="message-input">
              Mesajın
            </label>
            <textarea
              id="message-input"
              className="field-textarea"
              placeholder="Örn: Hayatın hep bu çiçekler kadar güzel açsın..."
              maxLength={180}
              value={draftMessage}
              onChange={(e) => setDraftMessage(e.target.value)}
            />

            <div className="modal-actions">
              <button
                type="button"
                className="dock-btn"
                onClick={() => setModalOpen(false)}
              >
                Vazgeç
              </button>
              <button
                type="button"
                className="dock-btn"
                onClick={handleSaveNote}
              >
                Ekranda Göster
              </button>
              <button
                type="button"
                className="dock-btn primary"
                onClick={handleCopyShareLink}
              >
                {copied ? "Link Kopyalandı ✓" : "Linki Kopyala"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
