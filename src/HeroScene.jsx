import { Canvas, useFrame, useThree, invalidate } from '@react-three/fiber';
import {
  Html,
  useGLTF,
  useProgress,
  ContactShadows,
  OrbitControls,
  Environment,
  Lightformer,
} from '@react-three/drei';
import { Suspense, forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

const MODEL_URL = '/hong_kong_food_stall.glb';
const CENTER = new THREE.Vector3(0, 0, 0);
const HOME_POS = new THREE.Vector3(0, 2.2, 9);

/* Hotspot meta — shared with the bottom dot-nav in App. */
export const HOTSPOT_META = [
  { id: 'menu', label: 'Menu' },
  { id: 'order', label: 'Order' },
  { id: 'visit', label: 'Visit' },
];

/* Initial hotspot positions (centered model space, roughly ±3).
   Fine-tune live with edit mode: press "E", pick a hotspot, click the model. */
const DEFAULT_HOTSPOTS = [
  { id: 'menu', label: 'Menu', position: [0, 1.6, 2.4] },
  { id: 'order', label: 'Order', position: [2.4, 0.2, 1.4] },
  { id: 'visit', label: 'Visit', position: [-2.4, 0.9, 1.4] },
];

function framing(hotspot) {
  const hp = new THREE.Vector3(...hotspot.position);
  const dir = hp.clone().sub(CENTER);
  dir.y = 0;
  if (dir.lengthSq() < 1e-4) dir.set(0, 0, 1);
  dir.normalize();
  const pos = hp.clone().add(dir.multiplyScalar(3.4)).add(new THREE.Vector3(0, 0.5, 0));
  return { pos, look: hp.clone() };
}

/* ------------------------------------------------------------- model */
function Stall({ onPlace }) {
  const { scene } = useGLTF(MODEL_URL);

  useLayoutEffect(() => {
    const box = new THREE.Box3().setFromObject(scene);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = 6 / maxDim;
    scene.scale.setScalar(scale);
    scene.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
    scene.traverse((o) => {
      if (o.isMesh && o.material) o.material.envMapIntensity = 1;
    });
    invalidate(); // render once now that the model is centered (demand mode)
  }, [scene]);

  return (
    <primitive
      object={scene}
      onClick={onPlace ? (e) => { e.stopPropagation(); onPlace(e.point); } : undefined}
    />
  );
}

/* ------------------------------------------------------------- hotspot */
function Hotspot({ data, editing, selected, onActivate, onSelect }) {
  return (
    <group position={data.position}>
      <Html center distanceFactor={9} zIndexRange={[30, 0]} prepend>
        <button
          className={`hotspot ${editing ? 'editing' : ''} ${selected ? 'selected' : ''}`}
          onClick={(e) => { e.stopPropagation(); editing ? onSelect() : onActivate(); }}
        >
          <span className="hs-ring" />
          <span className="hs-core" />
          <span className="hs-label">{data.label}</span>
        </button>
      </Html>
    </group>
  );
}

/* ------------------------------------------------------------- steam */
function Steam({ position = [0, 0, 0], count = 80 }) {
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const p = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    const sz = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const r = Math.random() * 0.5;
      const a = Math.random() * Math.PI * 2;
      p[i * 3] = Math.cos(a) * r;
      p[i * 3 + 1] = Math.random();
      p[i * 3 + 2] = Math.sin(a) * r;
      seed[i] = Math.random();
      sz[i] = 30 + Math.random() * 60;
    }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    g.setAttribute('aSize', new THREE.BufferAttribute(sz, 1));
    return g;
  }, [count]);

  useFrame((_, d) => { uniforms.uTime.value += d; });

  return (
    <points position={position} geometry={geometry}>
      <shaderMaterial
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={uniforms}
        vertexShader={`
          uniform float uTime; attribute float aSeed; attribute float aSize; varying float vA;
          void main(){
            float life = mod(uTime*0.25 + aSeed, 1.0);
            vec3 p = position; p.y += life*2.2;
            p.x += sin(uTime*0.8 + aSeed*12.0)*life*0.4;
            p.z += cos(uTime*0.6 + aSeed*9.0)*life*0.3;
            float s = 1.0 + life*1.5; p.x*=s; p.z*=s;
            vA = sin(life*3.14159)*0.4;
            vec4 mv = modelViewMatrix*vec4(p,1.0);
            gl_PointSize = aSize*(1.0+life)/-mv.z;
            gl_Position = projectionMatrix*mv;
          }`}
        fragmentShader={`
          varying float vA;
          void main(){
            float d = smoothstep(0.5,0.0,length(gl_PointCoord-0.5));
            gl_FragColor = vec4(0.95,0.93,0.88,d*vA);
          }`}
      />
    </points>
  );
}

/* ------------------------------------------------------------- camera rig */
function Rig({ controls, camTargetRef }) {
  const { camera } = useThree();
  const look = useRef(new THREE.Vector3(0, 0, 0));

  useFrame((_, delta) => {
    const c = controls.current;
    if (!c) return;
    const tgt = camTargetRef.current;
    if (!tgt) return;

    const k = 1 - Math.pow(0.0009, delta);
    c.enabled = false;
    camera.position.lerp(tgt.pos, k);
    look.current.lerp(tgt.look, k);
    camera.lookAt(look.current);

    if (camera.position.distanceTo(tgt.pos) < 0.07) {
      c.target.copy(tgt.look);
      c.enabled = true;
      c.update();
      camTargetRef.current = null;
    } else {
      invalidate(); // keep the fly animating in demand mode
    }
  });

  return null;
}

/* ------------------------------------------------------------- environment + lights */
function Studio({ mobile }) {
  return (
    <>
      <ambientLight intensity={0.35} color="#5a3a3c" />
      <directionalLight position={[6, 9, 5]} intensity={2} color="#ffd9a0" />
      <pointLight position={[-6, 3, -4]} intensity={45} color="#b31217" distance={20} />
      <pointLight position={[5, 1, 5]} intensity={22} color="#e8b85a" distance={16} />
      <Environment resolution={256} frames={1}>
        <Lightformer intensity={2.4} position={[0, 5, -3]} scale={[12, 6, 1]} color="#ffe7c2" />
        <Lightformer intensity={3} position={[-6, 2, -1]} scale={[4, 4, 1]} color="#b31217" />
        <Lightformer intensity={2.2} position={[6, 1, 2]} scale={[4, 4, 1]} color="#e8b85a" />
        <Lightformer intensity={1.4} position={[0, -4, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[12, 12, 1]} color="#3a1518" />
      </Environment>
    </>
  );
}

/* ------------------------------------------------------------- DOM loader */
function LoaderOverlay() {
  const { active, progress } = useProgress();
  if (!active && progress >= 100) return null;
  return (
    <div className="scene-loader">
      <div className="scene-loader-ring" />
      <div className="scene-loader-pct">{Math.round(progress)}%</div>
      <div className="scene-loader-text">Plating the night kitchen</div>
    </div>
  );
}

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
  } catch {
    return false;
  }
}

/* ------------------------------------------------------------- main */
export const HeroScene = forwardRef(function HeroScene({ onHotspot, paused }, ref) {
  const [hotspots, setHotspots] = useState(DEFAULT_HOTSPOTS);
  const [focused, setFocused] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [selected, setSelected] = useState(0);
  const webgl = useMemo(hasWebGL, []);
  const isMobile = useMemo(
    () => typeof window !== 'undefined' && (window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 820),
    []
  );

  const controlsRef = useRef(null);
  const camTargetRef = useRef(null);
  const selRef = useRef(selected);
  selRef.current = selected;
  const editRef = useRef(editMode);
  editRef.current = editMode;

  useEffect(() => {
    const onKey = (e) => {
      const k = e.key.toLowerCase();
      if (k === 'e') setEditMode((v) => !v);
      const n = parseInt(e.key, 10);
      if (!Number.isNaN(n) && n >= 1 && n <= hotspots.length) setSelected(n - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hotspots.length]);

  useEffect(() => {
    if (!paused) invalidate(); // repaint when returning from a panel
  }, [paused]);

  const handlePlace = (worldPoint) => {
    setHotspots((hs) =>
      hs.map((h, i) =>
        i === selRef.current
          ? { ...h, position: [+worldPoint.x.toFixed(2), +worldPoint.y.toFixed(2), +worldPoint.z.toFixed(2)] }
          : h
      )
    );
    invalidate();
  };

  const activate = (id) => {
    const h = hotspots.find((x) => x.id === id);
    if (h) camTargetRef.current = framing(h);
    setFocused(id);
    invalidate();
    onHotspot?.(id);
  };

  const resetView = () => {
    camTargetRef.current = { pos: HOME_POS.clone(), look: CENTER.clone(), home: true };
    setFocused(null);
    invalidate();
  };

  useImperativeHandle(ref, () => ({ focus: activate, reset: resetView }));

  const copyConfig = () => {
    navigator.clipboard?.writeText(JSON.stringify(hotspots, null, 2));
  };

  if (!webgl) {
    return (
      <div className="hero-scene webgl-fallback">
        <div className="wf-inner">
          <div className="wf-name">Nasi Malam Pak Sui</div>
          <p>Your device can't display the 3D kitchen — but the night menu is still here.</p>
          <div className="wf-actions">
            <button className="button primary" onClick={() => onHotspot?.('menu')}>View Menu</button>
            <button className="button ghost" onClick={() => onHotspot?.('order')}>Order Now</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="hero-scene">
      <Canvas
        dpr={isMobile ? [1, 1.2] : [1, 1.3]}
        frameloop={paused ? 'never' : 'demand'}
        gl={{ antialias: !isMobile, powerPreference: 'high-performance' }}
        camera={{ position: [0, 2.2, 9], fov: 42 }}
        onPointerMissed={() => { if (!editRef.current) setFocused(null); }}
      >
        <color attach="background" args={['#0b0809']} />
        <fog attach="fog" args={['#0b0809', 12, 28]} />
        <Studio mobile={isMobile} />
        <Suspense fallback={null}>
          <Stall onPlace={editMode ? handlePlace : null} />
          {hotspots.map((h, i) => (
            <Hotspot
              key={h.id}
              data={h}
              editing={editMode}
              selected={editMode && selected === i}
              onActivate={() => activate(h.id)}
              onSelect={() => setSelected(i)}
            />
          ))}
          <ContactShadows position={[0, -3, 0]} opacity={0.5} scale={18} blur={3} far={6} color="#000" frames={1} resolution={isMobile ? 256 : 512} />
        </Suspense>
        <OrbitControls
          ref={controlsRef}
          makeDefault
          enablePan={false}
          enableZoom
          minDistance={5}
          maxDistance={12}
          minPolarAngle={0.6}
          maxPolarAngle={1.5}
          enableDamping
          dampingFactor={0.08}
          target={CENTER}
          onStart={() => {
            camTargetRef.current = null;
            setFocused(null);
          }}
        />
        <Rig controls={controlsRef} camTargetRef={camTargetRef} />
      </Canvas>

      <div className="hero-vignette" />
      <LoaderOverlay />

      {focused && (
        <button className="reset-view" onClick={resetView}>Reset view</button>
      )}

      {editMode && (
        <div className="hotspot-editor">
          <div className="he-head">
            <strong>Hotspot editor</strong>
            <span>Press E to exit</span>
          </div>
          <p className="he-hint">Pick a hotspot (1-{hotspots.length}), then click the 3D model to place it.</p>
          {hotspots.map((h, i) => (
            <button key={h.id} className={`he-row ${selected === i ? 'on' : ''}`} onClick={() => setSelected(i)}>
              <span className="he-key">{i + 1}</span>
              <span className="he-name">{h.label}</span>
              <span className="he-pos">{h.position.map((v) => v.toFixed(1)).join(', ')}</span>
            </button>
          ))}
          <button className="he-copy" onClick={copyConfig}>Copy positions</button>
        </div>
      )}
    </div>
  );
});

useGLTF.preload(MODEL_URL);
