import { useEffect, useRef, useState } from 'react';
import { useScene } from '../../context/SceneContext';
import { mountNeuralCoreScene, type NeuralSceneHandle } from './NeuralCore';

export function SceneCanvas() {
  const mountRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<NeuralSceneHandle | null>(null);
  const {
    preset,
    getEnergyBoost,
    subscribeEnergy,
    subscribeStory,
    subscribeTouchImpulse,
    subscribeViewportActive,
  } = useScene();
  const initialPresetRef = useRef(preset);
  const [contextLost, setContextLost] = useState(false);

  // Mount WebGLRenderer once at root, letting initial HTML boot paint first
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let cancelled = false;
    let handle: NeuralSceneHandle | null = null;
    const rafId = requestAnimationFrame(() => {
      if (cancelled || !mountRef.current) return;
      handle = mountNeuralCoreScene(
        mountRef.current,
        initialPresetRef.current,
        () => setContextLost(true),
        () => setContextLost(false)
      );
      handle.setEnergy(getEnergyBoost());
      handleRef.current = handle;
    });

    const unsubscribeEnergy = subscribeEnergy((energy) => {
      handleRef.current?.setEnergy(energy);
    });
    const unsubscribeStory = subscribeStory((story) => {
      handleRef.current?.setStory(story);
    });
    const unsubscribeTouch = subscribeTouchImpulse((impulse) => {
      handleRef.current?.applyTouchImpulse(impulse);
    });
    const unsubscribeViewport = subscribeViewportActive((active) => {
      handleRef.current?.setViewportActive(active);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      unsubscribeEnergy();
      unsubscribeStory();
      unsubscribeTouch();
      unsubscribeViewport();
      handle?.dispose();
      handleRef.current = null;
    };
  }, [
    getEnergyBoost,
    subscribeEnergy,
    subscribeStory,
    subscribeTouchImpulse,
    subscribeViewportActive,
  ]);

  useEffect(() => {
    handleRef.current?.updateConfig(preset, getEnergyBoost());
  }, [preset, getEnergyBoost]);

  return (
    <div
      aria-hidden="true"
      data-scene-route={preset.route}
      data-scene-preset={preset.label}
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#030208]"
    >
      {/* Dedicated empty mount node for Three.js WebGL canvas */}
      <div ref={mountRef} className="h-full w-full" />

      {/* Subtle curved indigo-violet light-arc overlays matching Synoracle brand motif */}
      <svg
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
      >
        <defs>
          <linearGradient id="syn-arc-tl" x1="0" y1="0" x2="420" y2="260" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.1" />
            <stop offset="55%" stopColor="#7C3AED" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#030208" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="syn-arc-br" x1="1440" y1="900" x2="960" y2="600" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.1" />
            <stop offset="50%" stopColor="#8B5CF6" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#030208" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M-40 240 C 170 210, 320 120, 440 -30"
          stroke="url(#syn-arc-tl)"
          strokeWidth="2"
        />
        <path
          d="M1480 650 C 1240 660, 1060 760, 920 930"
          stroke="url(#syn-arc-br)"
          strokeWidth="2"
        />
      </svg>

      {/* Left-focused text readability vignette leaving the right-side 3D nano globe bright and crisp */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(3,2,8,0.82)_0%,rgba(3,2,8,0.34)_46%,rgba(3,2,8,0.02)_100%)]" />

      {contextLost && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#030208]/95">
          <img
            src="/assets/synoracle-banner.webp"
            alt="Synoracle Technologies brand visual"
            referrerPolicy="no-referrer"
            className="max-h-96 w-auto rounded-2xl object-contain opacity-75"
          />
        </div>
      )}
    </div>
  );
}
