import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { FireworksEngine } from '../../animations/fireworks/fireworksEngine';
import './FireworksCanvas.css';

/**
 * Fixed transparent WebGL fireworks overlay using Three.js + UnrealBloomPass.
 * Never blocks buttons, text, scrolling, or booking interactions.
 */
const FireworksCanvas = forwardRef(function FireworksCanvas({ onFinalePeak }, ref) {
  const canvasRef = useRef(null);
  const veilRef = useRef(null);
  const bloomRef = useRef(null);
  const engineRef = useRef(null);
  const onFinalePeakRef = useRef(onFinalePeak);
  const [webglDisabled, setWebglDisabled] = useState(false);

  useEffect(() => {
    onFinalePeakRef.current = onFinalePeak;
  }, [onFinalePeak]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || !canvasRef.current) {
      setWebglDisabled(true);
      if (prefersReduced && onFinalePeakRef.current) {
        onFinalePeakRef.current();
      }
      return undefined;
    }

    const engine = new FireworksEngine(canvasRef.current, {
      onAtmosphere: (intensity, mode) => {
        const veil = veilRef.current;
        if (!veil) return;
        if (intensity <= 0.004) {
          veil.style.opacity = '0';
          return;
        }
        veil.style.opacity = String(Math.min(1, intensity));
        if (mode === 'electric') {
          veil.style.background =
            'radial-gradient(ellipse 88% 72% at 50% 28%, rgba(4, 24, 62, 0.78) 0%, rgba(2, 12, 34, 0.88) 58%, rgba(1, 5, 16, 0.94) 100%)';
        } else {
          veil.style.background =
            'radial-gradient(ellipse 90% 70% at 50% 28%, rgba(56, 14, 18, 0.56) 0%, rgba(30, 8, 12, 0.72) 65%, rgba(18, 5, 8, 0.82) 100%)';
        }
      },
      onIllumination: (intensity, color) => {
        const bloom = bloomRef.current;
        if (!bloom) return;
        if (intensity <= 0.004) {
          bloom.style.opacity = '0';
          return;
        }
        const { r, g, b } = color;
        bloom.style.opacity = String(Math.min(1, intensity));
        bloom.style.background = `radial-gradient(circle at 50% 30%, rgba(${r}, ${g}, ${b}, 0.65) 0%, rgba(${r}, ${g}, ${b}, 0.3) 38%, rgba(${r}, ${g}, ${b}, 0.08) 70%, transparent 100%)`;
      },
      onFinalePeak: () => {
        if (onFinalePeakRef.current) {
          onFinalePeakRef.current();
        }
      },
    });

    if (engine.disposed) {
      setWebglDisabled(true);
      return undefined;
    }

    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useImperativeHandle(ref, () => ({
    triggerOpeningShow: () => {
      engineRef.current?.triggerOpeningShow();
    },
    triggerFinaleShow: () => {
      if (engineRef.current) {
        engineRef.current.triggerFinaleShow();
      } else if (onFinalePeakRef.current) {
        onFinalePeakRef.current();
      }
    },
  }));

  if (webglDisabled) return null;

  return (
    <>
      <div
        ref={veilRef}
        className="fireworks-veil"
        aria-hidden="true"
      />
      <div
        ref={bloomRef}
        className="fireworks-illumination"
        aria-hidden="true"
      />
      <canvas
        ref={canvasRef}
        className="fireworks-canvas"
        aria-hidden="true"
      />
    </>
  );
});

export default FireworksCanvas;
