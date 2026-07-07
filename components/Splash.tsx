"use client";

export default function Splash({ onSkip }: { onSkip: () => void }) {
  return (
    <div
      className="splash"
      onPointerDown={onSkip}
      role="presentation"
      aria-hidden="true"
    >
      <span className="splash-veil">
        <span className="splash-text">Attention is all you need</span>
      </span>
    </div>
  );
}
