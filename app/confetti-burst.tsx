'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

// O confetti é puramente decorativo: carregar o chunk só depois da hidratação
// mantém o JS inicial da página menor.
const Confetti = dynamic(() => import('react-confetti'), {
  ssr: false,
  loading: () => null,
});

type Viewport = { width: number; height: number };

const CONFETTI_STYLE = {
  position: 'fixed',
  top: 0,
  left: 0,
  zIndex: 10,
  pointerEvents: 'none',
} as const;

export default function ConfettiBurst() {
  const [viewport, setViewport] = useState<Viewport | null>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    function updateViewport() {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    }

    updateViewport();
    window.addEventListener('resize', updateViewport);
    return () => window.removeEventListener('resize', updateViewport);
  }, []);

  if (!viewport) return null;

  return (
    <Confetti
      width={viewport.width}
      height={viewport.height}
      numberOfPieces={300}
      recycle={false}
      style={CONFETTI_STYLE}
    />
  );
}
