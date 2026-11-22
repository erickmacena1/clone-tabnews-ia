'use client';

import { useEffect, useState } from 'react';
import Confetti from 'react-confetti';

type Viewport = { width: number; height: number };

export default function ConfettiBurst() {
  const [viewport, setViewport] = useState<Viewport | null>(null);

  useEffect(() => {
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
      style={{ position: 'fixed', top: 0, left: 0, zIndex: 10, pointerEvents: 'none' }}
    />
  );
}
