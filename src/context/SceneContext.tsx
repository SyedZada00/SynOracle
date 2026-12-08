import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
} from 'react';
import type { AppRoute } from '../hooks/useRouter';

export interface ScenePresetConfig {
  route: AppRoute;
  label: string;
  coreColor: string;
  accentColor: string;
  emissiveColor: string;
  rotationSpeed: number;
  morphSpread: number;
  cameraTargetX: number;
  cameraTargetY: number;
  cameraDistance: number;
}

export interface GlobeStoryState {
  stageIndex: number;
  progress: number;
}

export interface GlobeTouchImpulse {
  dx: number;
  dy: number;
  isDragging: boolean;
}

export function getScenePresetForRoute(route: AppRoute): ScenePresetConfig {
  switch (route) {
    case '/pricing':
      return {
        route: '/pricing',
        label: 'Tiered Prism',
        coreColor: '#291868',
        accentColor: '#a78bfa',
        emissiveColor: '#4f46e5',
        rotationSpeed: 0.24,
        morphSpread: 0.94,
        cameraTargetX: 2.35,
        cameraTargetY: 0.24,
        cameraDistance: 8.4,
      };
    case '/about':
      return {
        route: '/about',
        label: 'Architecture Node',
        coreColor: '#281a72',
        accentColor: '#8b5cf6',
        emissiveColor: '#4f46e5',
        rotationSpeed: 0.22,
        morphSpread: 0.96,
        cameraTargetX: 2.25,
        cameraTargetY: 0.2,
        cameraDistance: 8.1,
      };
    case '/solutions':
      return {
        route: '/solutions',
        label: 'Modular Matrix',
        coreColor: '#311f8c',
        accentColor: '#a78bfa',
        emissiveColor: '#7c3aed',
        rotationSpeed: 0.3,
        morphSpread: 1.08,
        cameraTargetX: 2.3,
        cameraTargetY: 0.28,
        cameraDistance: 8.2,
      };
    case '/features':
      return {
        route: '/features',
        label: 'Topology Core',
        coreColor: '#24186b',
        accentColor: '#8b5cf6',
        emissiveColor: '#4f46e5',
        rotationSpeed: 0.26,
        morphSpread: 1.0,
        cameraTargetX: 2.35,
        cameraTargetY: 0.22,
        cameraDistance: 8.3,
      };
    case '/download':
      return {
        route: '/download',
        label: 'Distribution Node',
        coreColor: '#27196f',
        accentColor: '#8b5cf6',
        emissiveColor: '#4f46e5',
        rotationSpeed: 0.24,
        morphSpread: 0.98,
        cameraTargetX: 2.32,
        cameraTargetY: 0.22,
        cameraDistance: 8.25,
      };
    case '/faq':
      return {
        route: '/faq',
        label: 'Knowledge Core',
        coreColor: '#2b1b7d',
        accentColor: '#a78bfa',
        emissiveColor: '#4f46e5',
        rotationSpeed: 0.2,
        morphSpread: 0.94,
        cameraTargetX: 2.35,
        cameraTargetY: 0.24,
        cameraDistance: 8.4,
      };
    case '/contact':
      return {
        route: '/contact',
        label: 'Signal Beacon',
        coreColor: '#311f8c',
        accentColor: '#8b5cf6',
        emissiveColor: '#7c3aed',
        rotationSpeed: 0.32,
        morphSpread: 1.02,
        cameraTargetX: -2.15,
        cameraTargetY: -0.15,
        cameraDistance: 8.1,
      };
    case '/':
    default:
      return {
        route: '/',
        label: 'Synoracle Nano Globe',
        coreColor: '#291868',
        accentColor: '#7c3aed',
        emissiveColor: '#4f46e5',
        rotationSpeed: 0.28,
        morphSpread: 1.0,
        cameraTargetX: 1.88,
        cameraTargetY: 0.14,
        cameraDistance: 6.95,
      };
  }
}

type EnergyListener = (energy: number) => void;
type StoryListener = (story: GlobeStoryState) => void;
type TouchImpulseListener = (impulse: GlobeTouchImpulse) => void;
type ViewportActiveListener = (active: boolean) => void;

interface SceneContextValue {
  preset: ScenePresetConfig;
  setEnergyBoost: (value: number) => void;
  getEnergyBoost: () => number;
  subscribeEnergy: (listener: EnergyListener) => () => void;
  setStoryState: (stageIndex: number, progress: number) => void;
  subscribeStory: (listener: StoryListener) => () => void;
  pushTouchImpulse: (dx: number, dy: number, isDragging: boolean) => void;
  subscribeTouchImpulse: (listener: TouchImpulseListener) => () => void;
  setZoneActive: (zoneId: string, active: boolean) => void;
  isViewportActive: () => boolean;
  subscribeViewportActive: (listener: ViewportActiveListener) => () => void;
}

const SceneContext = createContext<SceneContextValue | null>(null);

export function SceneProvider({
  currentPath,
  children,
}: {
  currentPath: AppRoute;
  children: React.ReactNode;
}) {
  // All high-frequency WebGL controls remain imperative outside React state (zero re-renders)
  const energyRef = useRef(0);
  const storyRef = useRef<GlobeStoryState>({ stageIndex: 0, progress: 0 });
  const activeZonesRef = useRef<Map<string, boolean>>(new Map());
  const viewportActiveRef = useRef(true);

  const energyListenersRef = useRef<Set<EnergyListener>>(new Set());
  const storyListenersRef = useRef<Set<StoryListener>>(new Set());
  const touchListenersRef = useRef<Set<TouchImpulseListener>>(new Set());
  const viewportListenersRef = useRef<Set<ViewportActiveListener>>(new Set());

  const preset = useMemo(() => getScenePresetForRoute(currentPath), [currentPath]);

  const setEnergyBoost = useCallback((value: number) => {
    if (energyRef.current === value) return;
    energyRef.current = value;
    energyListenersRef.current.forEach((cb) => cb(value));
  }, []);

  const getEnergyBoost = useCallback(() => energyRef.current, []);

  const subscribeEnergy = useCallback((listener: EnergyListener) => {
    energyListenersRef.current.add(listener);
    listener(energyRef.current);
    return () => {
      energyListenersRef.current.delete(listener);
    };
  }, []);

  const setStoryState = useCallback((stageIndex: number, progress: number) => {
    const clampedProgress = Math.max(0, Math.min(1, progress));
    if (
      storyRef.current.stageIndex === stageIndex &&
      Math.abs(storyRef.current.progress - clampedProgress) < 0.002
    ) {
      return;
    }
    storyRef.current = { stageIndex, progress: clampedProgress };
    storyListenersRef.current.forEach((cb) => cb(storyRef.current));
  }, []);

  const subscribeStory = useCallback((listener: StoryListener) => {
    storyListenersRef.current.add(listener);
    listener(storyRef.current);
    return () => {
      storyListenersRef.current.delete(listener);
    };
  }, []);

  const pushTouchImpulse = useCallback((dx: number, dy: number, isDragging: boolean) => {
    const payload = { dx, dy, isDragging };
    touchListenersRef.current.forEach((cb) => cb(payload));
  }, []);

  const subscribeTouchImpulse = useCallback((listener: TouchImpulseListener) => {
    touchListenersRef.current.add(listener);
    return () => {
      touchListenersRef.current.delete(listener);
    };
  }, []);

  const setZoneActive = useCallback((zoneId: string, active: boolean) => {
    if (active) {
      activeZonesRef.current.set(zoneId, true);
    } else {
      activeZonesRef.current.delete(zoneId);
    }

    // If no zones are explicitly registered yet on secondary routes, stay active unless explicitly paused
    const nextActive =
      activeZonesRef.current.size === 0 ? true : Array.from(activeZonesRef.current.values()).some(Boolean);

    if (nextActive !== viewportActiveRef.current) {
      viewportActiveRef.current = nextActive;
      viewportListenersRef.current.forEach((cb) => cb(nextActive));
    }
  }, []);

  const isViewportActive = useCallback(() => viewportActiveRef.current, []);

  const subscribeViewportActive = useCallback((listener: ViewportActiveListener) => {
    viewportListenersRef.current.add(listener);
    listener(viewportActiveRef.current);
    return () => {
      viewportListenersRef.current.delete(listener);
    };
  }, []);

  const value = useMemo(
    () => ({
      preset,
      setEnergyBoost,
      getEnergyBoost,
      subscribeEnergy,
      setStoryState,
      subscribeStory,
      pushTouchImpulse,
      subscribeTouchImpulse,
      setZoneActive,
      isViewportActive,
      subscribeViewportActive,
    }),
    [
      preset,
      setEnergyBoost,
      getEnergyBoost,
      subscribeEnergy,
      setStoryState,
      subscribeStory,
      pushTouchImpulse,
      subscribeTouchImpulse,
      setZoneActive,
      isViewportActive,
      subscribeViewportActive,
    ]
  );

  return <SceneContext.Provider value={value}>{children}</SceneContext.Provider>;
}

export function useScene(): SceneContextValue {
  const ctx = useContext(SceneContext);
  if (!ctx) {
    return {
      preset: getScenePresetForRoute('/'),
      setEnergyBoost: () => {},
      getEnergyBoost: () => 0,
      subscribeEnergy: () => () => {},
      setStoryState: () => {},
      subscribeStory: () => () => {},
      pushTouchImpulse: () => {},
      subscribeTouchImpulse: () => () => {},
      setZoneActive: () => {},
      isViewportActive: () => true,
      subscribeViewportActive: () => () => {},
    };
  }
  return ctx;
}

/**
 * Registers an element with SceneContext so WebGL rendering automatically pauses when
 * all registered globe showcase regions leave the viewport.
 */
export function useGlobeViewportZone(
  zoneId: string,
  ref: React.RefObject<HTMLElement | null>
) {
  const { setZoneActive } = useScene();

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setZoneActive(zoneId, true);
      return () => setZoneActive(zoneId, false);
    }

    setZoneActive(zoneId, true);
    const observer = new IntersectionObserver(
      (entries) => {
        setZoneActive(zoneId, Boolean(entries[0]?.isIntersecting));
      },
      { rootMargin: '120px 0px' }
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      setZoneActive(zoneId, false);
    };
  }, [zoneId, ref, setZoneActive]);
}
