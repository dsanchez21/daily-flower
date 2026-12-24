'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import FlowerGenerator from '@/components/FlowerGenerator';
import { getQuoteForDay } from '@/data/quotes';

function HomeContent() {
  const searchParams = useSearchParams();
  const [todayDayNumber, setTodayDayNumber] = useState(0);
  const [viewingDay, setViewingDay] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);
  const [isChristmasSeason, setIsChristmasSeason] = useState(false);
  const [isGiftOpen, setIsGiftOpen] = useState(false);

  useEffect(() => {
    // Calculate the number of days since the reference date
    const referenceDate = new Date(2026, 0, 1);
    const today = new Date();

    // Reset hours to compare only dates
    today.setHours(0, 0, 0, 0);
    referenceDate.setHours(0, 0, 0, 0);
    const christmasStart = new Date(2026, 11, 24);
    const christmasEnd = new Date(2027, 0, 6);

    const msPerDay = 24 * 60 * 60 * 1000;
    const days = Math.round((today.getTime() - referenceDate.getTime()) / msPerDay);
    const todayNum = Math.max(0, days);
    setTodayDayNumber(todayNum);
    setIsChristmasSeason(today >= christmasStart && today <= christmasEnd);

    // Check for ?day= query param
    const dayParam = searchParams.get('day');
    if (dayParam !== null) {
      const parsed = parseInt(dayParam, 10);
      if (!isNaN(parsed) && parsed >= 0 && parsed <= todayNum) {
        setViewingDay(parsed);
      } else {
        setViewingDay(null);
      }
    } else {
      setViewingDay(null);
    }

    setMounted(true);
  }, [searchParams]);

  useEffect(() => {
    if (!isGiftOpen) {
      return;
    }

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsGiftOpen(false);
      }
    };

    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [isGiftOpen]);

  if (!mounted) {
    return null;
  }

  const dayNumber = viewingDay !== null ? viewingDay : todayDayNumber;
  const isToday = dayNumber === todayDayNumber;
  const isViewingPast = viewingDay !== null && viewingDay !== todayDayNumber;

  const quote = getQuoteForDay(dayNumber);

  // Calculate date for the displayed day
  const referenceDate = new Date(2026, 0, 1);
  referenceDate.setHours(0, 0, 0, 0);
  const displayDate = new Date(referenceDate);
  displayDate.setDate(displayDate.getDate() + dayNumber);
  const dateString = displayDate.toLocaleDateString('es-ES', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  // Match the flower's curated watercolor palette for background harmony
  const seededRandom = (day: number, index: number): number => {
    let h = ((day * 2654435761) ^ (index * 2246822519)) >>> 0;
    h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
    h = Math.imul(h ^ (h >>> 13), 0x45d9f3b);
    h = (h ^ (h >>> 16)) >>> 0;
    return h / 4294967296;
  };
  const paletteHues = [350, 268, 18, 218, 38, 138, 328, 4]; // matches FlowerGenerator palettes
  let paletteIndex = Math.floor(seededRandom(dayNumber, 50) * paletteHues.length);
  const yesterdayPaletteIndex = Math.floor(seededRandom(dayNumber - 1, 50) * paletteHues.length);
  if (paletteIndex === yesterdayPaletteIndex) {
    paletteIndex = (paletteIndex + 1) % paletteHues.length;
  }
  const mainHue = paletteHues[paletteIndex];

  const canGoPrev = dayNumber > 0;
  const canGoNext = dayNumber < todayDayNumber;

  const prevUrl = canGoPrev
    ? (dayNumber - 1 === todayDayNumber ? './' : `?day=${dayNumber - 1}`)
    : undefined;
  const nextUrl = canGoNext
    ? (dayNumber + 1 === todayDayNumber ? './' : `?day=${dayNumber + 1}`)
    : undefined;

  return (
    <main
      className={isChristmasSeason ? 'container christmas-container' : 'container'}
      style={{ '--hue': mainHue } as React.CSSProperties}
    >
      {/* Dynamic Background Blobs */}
      <div className="blob blob-1"></div>
      <div className="blob blob-2"></div>
      <div className="blob blob-3"></div>

      {isChristmasSeason && (
        <>
          <div className="snowfall" aria-hidden="true">
            {Array.from({ length: 44 }, (_, index) => (
              <span
                key={index}
                style={{
                  '--snow-left': `${(index * 29 + 7) % 100}%`,
                  '--snow-delay': `${-(index * 0.43) % 16}s`,
                  '--snow-duration': `${7 + (index % 8)}s`,
                  '--snow-size': `${index % 5 === 0 ? 14 : 5 + (index % 4)}px`,
                  '--snow-drift': `${(index % 2 === 0 ? 1 : -1) * (18 + (index % 5) * 8)}px`,
                } as React.CSSProperties}
              >
                {index % 5 === 0 ? '❄' : ''}
              </span>
            ))}
          </div>
        </>
      )}

      {/* Glass Card */}
      <div className="content">
        {/* Back to today banner when viewing past */}
        {isViewingPast && (
          <a href="./" style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            marginBottom: '16px',
            padding: '5px 14px',
            borderRadius: '999px',
            background: 'linear-gradient(135deg, rgba(244, 114, 182, 0.15), rgba(192, 132, 252, 0.15))',
            border: '1px solid rgba(244, 114, 182, 0.2)',
            color: '#94a3b8',
            fontSize: '0.78em',
            fontWeight: 600,
            textDecoration: 'none',
            fontFamily: 'var(--font-outfit), sans-serif',
            transition: 'all 0.25s ease',
            letterSpacing: '0.3px',
          }}>
            ← Volver a hoy
          </a>
        )}

        <h1 className="title">
          {isToday ? 'Tu Flor del Día' : 'Tu Flor'}
        </h1>

        {/* Day navigation */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '16px',
          marginBottom: '24px',
        }}>
          <a
            href={prevUrl}
            className="nav-btn"
            aria-label="Día anterior"
            aria-disabled={!canGoPrev}
            style={!canGoPrev ? { opacity: 0.3, pointerEvents: 'none' } : {}}
          >
            ‹
          </a>

          <p className="date" style={{ margin: 0 }}>{dateString}</p>

          <a
            href={nextUrl}
            className="nav-btn"
            aria-label="Día siguiente"
            aria-disabled={!canGoNext}
            style={!canGoNext ? { opacity: 0.3, pointerEvents: 'none' } : {}}
          >
            ›
          </a>
        </div>

        {isChristmasSeason ? (
          <div className="christmas-flower-wrap">
            <div className="christmas-forest" aria-hidden="true">
              <div className="forest-snow" />
              <div className="snow-tree forest-tree-left">
                <i /><i /><i />
                <span className="forest-gift gift-red" />
                <span className="forest-gift gift-gold" />
              </div>
              <div className="snow-tree forest-tree-right">
                <i /><i /><i />
                <span className="forest-gift gift-blue" />
                <span className="forest-gift gift-pink" />
              </div>
            </div>
            <span className="christmas-flake christmas-flake-one" aria-hidden="true">❄</span>
            <span className="christmas-flake christmas-flake-two" aria-hidden="true">✦</span>
            <span className="christmas-flake christmas-flake-three" aria-hidden="true">❄</span>
            <button
              type="button"
              className="christmas-flower-button"
              onClick={() => setIsGiftOpen(true)}
              aria-label="Toca la flor para abrir tu regalo de Navidad"
            >
              <FlowerGenerator key={dayNumber} dayNumber={dayNumber} size={300} />
              <span className="christmas-gift-badge" aria-hidden="true">🎁</span>
            </button>
            <p className="christmas-flower-hint">Toca la flor para abrir tu regalo 🎁</p>
          </div>
        ) : (
          <FlowerGenerator key={dayNumber} dayNumber={dayNumber} size={300} />
        )}

        <div className="quote-container">
          <blockquote className="quote">
            {quote.text}
          </blockquote>
          {quote.author && <div className="author">— {quote.author}</div>}
        </div>

        {/* Garden link */}
        <div style={{ marginTop: '32px' }}>
          <a href="./history" className="garden-link">
            🌿 Mi Jardín
          </a>
        </div>

        <p className="footer">
          Cada día, una nueva flor para ti 🌸<br />
          Te amo Ruth.
        </p>
      </div>

      {isGiftOpen && isChristmasSeason && (
        <div
          className="gift-modal-backdrop"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setIsGiftOpen(false);
            }
          }}
        >
          <section
            className="gift-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="gift-modal-title"
            aria-describedby="gift-modal-message"
          >
            <button
              type="button"
              className="gift-modal-close"
              onClick={() => setIsGiftOpen(false)}
              aria-label="Cerrar regalo"
              autoFocus
            >
              ×
            </button>
            <div className="gift-modal-icon" aria-hidden="true">🎁</div>
            <p className="gift-modal-eyebrow">Un regalo para ti</p>
            <h2 id="gift-modal-title">¡Feliz Navidad, Ruth!</h2>
            <p id="gift-modal-message" className="gift-modal-message">
              Feliceeees fieeeestas Ruuuuth, espero que podais disfrutar de estas festividades en compañía de quienes más te quieren.
              Sé que las cosas no son perfectas y que estan siendo dias difíciles, espero que en estas dificultades
              podais encontrar fortalezas para seguir juntos adelante. Esto es parte del regalo, a ver como te puedo dar lo otro, eso
              ya lo gestionare por discord jajaja.
              Por mi parte nada mas, sabes cuales son mis sentimientos y
              siempre estaré a tu lado de la forma en la que sea. Te quiero mucho, nunca cambies Ruth. 🩵✨
            </p>
            <button
              type="button"
              className="gift-modal-button"
              onClick={() => setIsGiftOpen(false)}
            >
              Gracias 💝
            </button>
          </section>
        </div>
      )}

      <style jsx>{`
        .container {
          min-height: 100vh;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          overflow: hidden;
          background-color: #f8fafc;
        }

        .christmas-container {
          background: linear-gradient(180deg, #eef7fb 0%, #f8fafc 68%, #dceaf1 100%);
        }

        .snowfall {
          position: absolute;
          z-index: 3;
          inset: 0;
          overflow: hidden;
          pointer-events: none;
        }

        .snowfall span {
          position: absolute;
          top: -20px;
          left: var(--snow-left);
          width: var(--snow-size);
          height: var(--snow-size);
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.92);
          box-shadow: 0 0 5px rgba(255, 255, 255, 0.7);
          color: rgba(255,255,255,0.95);
          font-size: var(--snow-size);
          line-height: 1;
          text-align: center;
          text-shadow: 0 0 5px rgba(96,165,250,0.45);
          animation: snowfall var(--snow-duration) linear var(--snow-delay) infinite;
        }

        .snowfall span:empty {
          background: rgba(255, 255, 255, 0.92);
        }

        .christmas-forest {
          position: absolute;
          z-index: 0;
          bottom: 36px;
          left: 50%;
          width: 480px;
          height: 250px;
          transform: translateX(-50%);
          overflow: visible;
          pointer-events: none;
        }

        .forest-snow {
          position: absolute;
          right: 10%;
          bottom: 8px;
          left: 10%;
          height: 38px;
          border-radius: 50%;
          background: rgba(248, 250, 252, 0.96);
          box-shadow: 0 8px 18px rgba(148, 163, 184, 0.18);
        }

        .snow-tree {
          position: absolute;
          bottom: 28px;
          width: 96px;
          height: 190px;
          filter: drop-shadow(0 8px 8px rgba(51, 65, 85, 0.12));
        }

        .snow-tree::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 50%;
          width: 12px;
          height: 34px;
          transform: translateX(-50%);
          background: #6b4a35;
          border-radius: 2px;
        }

        .snow-tree i {
          position: absolute;
          left: 50%;
          width: 0;
          height: 0;
          transform: translateX(-50%);
          border-right: 52px solid transparent;
          border-bottom: 62px solid #315d50;
          border-left: 52px solid transparent;
        }

        .snow-tree i:nth-child(1) {
          bottom: 78px;
          border-right-width: 34px;
          border-bottom-width: 50px;
          border-left-width: 34px;
        }

        .snow-tree i:nth-child(2) {
          bottom: 48px;
          border-right-width: 44px;
          border-bottom-width: 58px;
          border-left-width: 44px;
        }

        .snow-tree i:nth-child(3) {
          bottom: 16px;
        }

        .snow-tree i::after {
          content: '';
          position: absolute;
          top: -3px;
          left: 50%;
          width: 58%;
          height: 9px;
          transform: translateX(-50%);
          border-radius: 50%;
          background: rgba(255,255,255,0.95);
        }

        .forest-tree-left {
          left: 6%;
          transform: scale(0.92);
        }

        .forest-tree-right {
          right: 6%;
          transform: scale(0.92);
        }

        .forest-gift {
          position: absolute;
          z-index: 4;
          bottom: -2px;
          width: 28px;
          height: 24px;
          border: 2px solid rgba(255,255,255,0.65);
          border-radius: 3px;
          box-shadow: 0 5px 8px rgba(51,65,85,0.16);
        }

        .forest-gift::before {
          content: '';
          position: absolute;
          top: -2px;
          bottom: -2px;
          left: 50%;
          width: 5px;
          transform: translateX(-50%);
          background: #fef3c7;
        }

        .forest-gift::after {
          content: '';
          position: absolute;
          top: -8px;
          left: 50%;
          width: 16px;
          height: 8px;
          transform: translateX(-50%);
          border: 3px solid #fef3c7;
          border-bottom: 0;
          border-radius: 10px 10px 0 0;
        }

        .gift-red { left: 18px; background: #be123c; }
        .gift-gold { right: 10px; bottom: 2px; background: #d97706; transform: scale(0.82); }
        .gift-blue { left: 12px; background: #2563eb; }
        .gift-pink { right: 8px; bottom: 2px; background: #db2777; transform: scale(0.82); }

        @keyframes snowfall {
          0% { transform: translate3d(0, -20px, 0) rotate(0deg); }
          50% { transform: translate3d(var(--snow-drift), 55vh, 0) rotate(180deg); }
          100% { transform: translate3d(12px, 110vh, 0) rotate(360deg); }
        }

        .blob {
          position: absolute;
          filter: blur(80px);
          z-index: 0;
          opacity: 0.6;
          border-radius: 50%;
          animation: blob 15s infinite alternate ease-in-out;
        }

        .blob-1 {
          top: -10%;
          left: -10%;
          width: 50vw;
          height: 50vw;
          background: hsl(var(--hue), 80%, 80%);
          animation-delay: 0s;
        }

        .blob-2 {
          bottom: -20%;
          right: -10%;
          width: 60vw;
          height: 60vw;
          background: hsl(calc(var(--hue) + 40), 80%, 75%);
          animation-delay: -3s;
        }

        .blob-3 {
          top: 40%;
          left: 60%;
          width: 40vw;
          height: 40vw;
          background: hsl(calc(var(--hue) - 30), 80%, 85%);
          animation-delay: -6s;
        }

        .content {
          position: relative;
          z-index: 2;
          background: rgba(255, 255, 255, 0.45);
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
          border: 1px solid rgba(255, 255, 255, 0.6);
          border-radius: 30px;
          padding: 50px 40px;
          max-width: 550px;
          width: 100%;
          box-shadow: 0 30px 60px rgba(0, 0, 0, 0.08), inset 0 0 0 1px rgba(255, 255, 255, 0.4);
          text-align: center;
          animation: fadeUp 1s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        .title {
          font-size: 2.2em;
          color: #0f172a;
          margin-bottom: 5px;
          font-weight: 800;
          letter-spacing: -0.5px;
        }

        .date {
          color: #64748b;
          font-size: 1em;
          text-transform: capitalize;
          margin-bottom: 30px;
          font-weight: 500;
        }

        @keyframes christmasTwinkle {
          from { opacity: 0.55; transform: scale(0.85) rotate(-8deg); }
          to { opacity: 1; transform: scale(1.12) rotate(8deg); }
        }

        @keyframes giftWiggle {
          0%, 88%, 100% { transform: rotate(0); }
          92% { transform: rotate(-9deg); }
          96% { transform: rotate(9deg); }
        }

        @keyframes giftPopIn {
          from { opacity: 0; transform: translateY(10px) scale(0.94); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        .christmas-flower-wrap {
          position: relative;
          width: fit-content;
          margin: 0 auto;
        }

        .christmas-flower-button {
          position: relative;
          z-index: 2;
          display: block;
          padding: 0;
          border: 0;
          background: transparent;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }

        .christmas-flower-button:focus-visible {
          outline: 3px solid #b91c1c;
          outline-offset: 6px;
          border-radius: 50%;
        }

        .christmas-gift-badge {
          position: absolute;
          top: 28px;
          right: 12px;
          display: grid;
          width: 48px;
          height: 48px;
          place-items: center;
          border: 2px solid rgba(255, 255, 255, 0.9);
          border-radius: 50%;
          background: linear-gradient(145deg, #fff, #fef3c7);
          box-shadow: 0 6px 18px rgba(127, 29, 29, 0.18);
          font-size: 1.6em;
          animation: giftWiggle 2.5s ease-in-out infinite;
        }

        .christmas-flake {
          position: absolute;
          z-index: 1;
          color: #60a5fa;
          pointer-events: none;
          animation: christmasTwinkle 2.4s ease-in-out infinite alternate;
        }

        .christmas-flake-one {
          top: 48px;
          left: 16px;
          font-size: 1.5em;
        }

        .christmas-flake-two {
          top: 112px;
          right: -2px;
          color: #d4a017;
          font-size: 1.2em;
          animation-delay: 0.7s;
        }

        .christmas-flake-three {
          bottom: 72px;
          left: 8px;
          font-size: 1.1em;
          animation-delay: 1.2s;
        }

        .christmas-flower-hint {
          margin: -4px 0 0;
          color: #9f1239;
          font-size: 0.85em;
          font-weight: 600;
        }

        .gift-modal-backdrop {
          position: fixed;
          z-index: 10;
          inset: 0;
          display: grid;
          place-items: center;
          padding: 20px;
          background: rgba(15, 23, 42, 0.48);
          backdrop-filter: blur(6px);
          -webkit-backdrop-filter: blur(6px);
          animation: fadeUp 0.2s ease-out;
        }

        .gift-modal {
          position: relative;
          width: min(100%, 420px);
          padding: 38px 30px 30px;
          border: 1px solid rgba(255, 255, 255, 0.85);
          border-radius: 28px;
          background: linear-gradient(155deg, #fffdf7, #fff1f2);
          box-shadow: 0 24px 70px rgba(15, 23, 42, 0.25);
          text-align: center;
          animation: giftPopIn 0.35s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .gift-modal-close {
          position: absolute;
          top: 12px;
          right: 14px;
          width: 36px;
          height: 36px;
          border: 0;
          border-radius: 50%;
          background: rgba(148, 163, 184, 0.12);
          color: #64748b;
          font-size: 1.6em;
          line-height: 1;
          cursor: pointer;
        }

        .gift-modal-icon {
          font-size: 3.5em;
          line-height: 1.2;
        }

        .gift-modal-eyebrow {
          margin-top: 10px;
          color: #b45309;
          font-size: 0.78em;
          font-weight: 700;
          letter-spacing: 1.5px;
          text-transform: uppercase;
        }

        .gift-modal h2 {
          margin-top: 8px;
          color: #9f1239;
          font-family: var(--font-playfair), serif;
          font-size: 1.8em;
        }

        .gift-modal-message {
          margin-top: 14px;
          color: #475569;
          font-family: var(--font-playfair), serif;
          font-size: 1.1em;
          line-height: 1.65;
          max-height: clamp(180px, 45vh, 360px);
          overflow-y: auto;
          overscroll-behavior: contain;
          padding: 0 8px;
          scrollbar-gutter: stable;
          text-align: left;
        }

        .gift-modal-message::-webkit-scrollbar {
          width: 6px;
        }

        .gift-modal-message::-webkit-scrollbar-thumb {
          border-radius: 999px;
          background: rgba(159, 18, 57, 0.35);
        }

        .gift-modal-button {
          margin-top: 24px;
          padding: 11px 26px;
          border: 0;
          border-radius: 999px;
          background: linear-gradient(135deg, #be123c, #e11d48);
          box-shadow: 0 8px 20px rgba(190, 18, 60, 0.2);
          color: white;
          font: inherit;
          font-weight: 700;
          cursor: pointer;
        }

        .quote-container {
          margin: 40px 0 20px 0;
          padding: 0 20px;
          position: relative;
        }

        .quote-mark {
          position: absolute;
          top: -50px;
          left: 50%;
          transform: translateX(-50%);
          font-family: var(--font-playfair), serif;
          font-size: 140px;
          color: rgba(0, 0, 0, 0.04);
          z-index: -1;
          line-height: 1;
          user-select: none;
        }

        .quote {
          font-family: var(--font-playfair), serif;
          font-size: 1.4em;
          color: #334155;
          line-height: 1.5;
          font-style: italic;
          position: relative;
          z-index: 1;
        }

        .author {
          font-family: var(--font-outfit), sans-serif;
          color: #64748b;
          font-size: 0.95em;
          font-weight: 600;
          margin-top: 15px;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .footer {
          color: #94a3b8;
          font-size: 0.9em;
          margin-top: 40px;
          font-weight: 500;
        }

        @media (max-width: 600px) {
          .content {
            padding: 40px 20px;
            border-radius: 24px;
          }

          .title {
            font-size: 1.8em;
          }

          .quote {
            font-size: 1.2em;
          }
          
          .blob {
            filter: blur(50px);
          }

          .gift-modal {
            padding: 36px 22px 26px;
          }

          .christmas-forest {
            width: 480px;
            transform: translateX(-50%) scale(0.72);
            transform-origin: bottom center;
          }
        }
      `}</style>
    </main>
  );
}

// Wrap in Suspense boundary for useSearchParams
import { Suspense } from 'react';

export default function Home() {
  return (
    <Suspense fallback={null}>
      <HomeContent />
    </Suspense>
  );
}
