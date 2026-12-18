import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { AMBIANCE_MAP, BouquetState } from '../data/catalog';
import { BotanicalStem } from './BotanicalStem';
import { BouquetWrap } from './BouquetWrap';

interface BouquetSceneProps {
  state: BouquetState;
  selectedId: string | null;
  hoveredId: string | null;
  isIsolated: boolean;
  heroSpinTrigger: number;
  resetCameraTrigger: number;
  onHoverStem: (id: string | null, clientX?: number, clientY?: number) => void;
  onSelectStem: (id: string) => void;
  onClearSelection: () => void;
  onRegisterSnapshot?: (fn: () => void) => void;
}

const DEFAULT_CAM_POS = new THREE.Vector3(0.05, 0.58, 2.58);
const DEFAULT_CAM_TARGET = new THREE.Vector3(0, 0.05, 0);

const PetalDriftParticles: React.FC<{ color: string; enabled: boolean }> = ({
  color,
  enabled,
}) => {
  const count = 34;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: (Math.sin(i * 12.9898) * 43758.5453) % 1,
        y: (Math.sin(i * 78.233) * 19341.123) % 1,
        z: (Math.sin(i * 39.421) * 91234.51) % 1,
        speed: 0.14 + (i % 5) * 0.035,
        phase: i * 0.85,
        scale: 0.65 + (i % 4) * 0.22,
      })).map((p) => ({
        ...p,
        x: (p.x - 0.5) * 2.8,
        y: -0.9 + Math.abs(p.y) * 2.4,
        z: (p.z - 0.5) * 2.4,
      })),
    []
  );

  const petalChipGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(0.036, 0.052, 2, 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      const py = pos.getY(i);
      pos.setZ(i, Math.sin(px * 45) * 0.004 + Math.cos(py * 30) * 0.004);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  useFrame((state) => {
    if (!meshRef.current || !enabled) return;
    const t = state.clock.elapsedTime;
    particles.forEach((p, i) => {
      const cycleY = ((p.y - t * p.speed + 1.1) % 2.4 + 2.4) % 2.4 - 1.1;
      const driftX = p.x + Math.sin(t * 0.65 + p.phase) * 0.16;
      const driftZ = p.z + Math.cos(t * 0.52 + p.phase) * 0.14;
      dummy.position.set(driftX, cycleY, driftZ);
      dummy.rotation.set(
        t * 0.7 + p.phase,
        t * 0.9 + p.phase * 0.5,
        Math.sin(t + p.phase) * 0.6
      );
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  if (!enabled) return null;

  return (
    <instancedMesh ref={meshRef} args={[petalChipGeo, undefined, count]}>
      <meshStandardMaterial
        color={color}
        side={THREE.DoubleSide}
        roughness={0.5}
        transparent
        opacity={0.78}
      />
    </instancedMesh>
  );
};

interface InnerSceneProps extends BouquetSceneProps {
  stemHeadWorldPosRef: React.MutableRefObject<Record<string, THREE.Vector3>>;
}

const InnerBouquetScene: React.FC<InnerSceneProps> = ({
  state,
  selectedId,
  hoveredId,
  isIsolated,
  heroSpinTrigger,
  resetCameraTrigger,
  onHoverStem,
  onSelectStem,
  onRegisterSnapshot,
  stemHeadWorldPosRef,
}) => {
  const ambiance = AMBIANCE_MAP[state.ambiance];
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const bouquetRootRef = useRef<THREE.Group>(null);
  const pointerDownRef = useRef<{ x: number; y: number } | null>(null);
  const cameraGoalPosRef = useRef<THREE.Vector3 | null>(null);
  const cameraGoalTargetRef = useRef<THREE.Vector3 | null>(null);
  const heroSpinRemainingRef = useRef(0);

  const { camera, gl, scene } = useThree();

  // Register PNG snapshot export handler
  useEffect(() => {
    if (!onRegisterSnapshot) return;
    onRegisterSnapshot(() => {
      gl.render(scene, camera);
      const webglUrl = gl.domElement.toDataURL('image/png');
      const img = new Image();
      img.onload = () => {
        const exportCanvas = document.createElement('canvas');
        exportCanvas.width = gl.domElement.width;
        exportCanvas.height = gl.domElement.height;
        const ctx = exportCanvas.getContext('2d')!;

        // Paint matching studio radial gradient background
        const grad = ctx.createRadialGradient(
          exportCanvas.width * 0.5,
          exportCanvas.height * 0.36,
          exportCanvas.width * 0.05,
          exportCanvas.width * 0.5,
          exportCanvas.height * 0.5,
          exportCanvas.width * 0.72
        );
        grad.addColorStop(0, ambiance.sceneBg);
        grad.addColorStop(1, ambiance.fogColor);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);

        ctx.drawImage(img, 0, 0);

        // Subtle editorial stamp
        ctx.fillStyle = ambiance.isDark ? 'rgba(255,245,235,0.55)' : 'rgba(60,48,42,0.45)';
        ctx.font = `italic ${Math.round(exportCanvas.width * 0.018)}px Georgia, serif`;
        ctx.textAlign = 'right';
        ctx.fillText(
          'Atelier Lys',
          exportCanvas.width - exportCanvas.width * 0.03,
          exportCanvas.height - exportCanvas.height * 0.03
        );

        const link = document.createElement('a');
        link.download = `lily-bouquet-${Date.now()}.png`;
        link.href = exportCanvas.toDataURL('image/png');
        link.click();
      };
      img.src = webglUrl;
    });
  }, [onRegisterSnapshot, gl, scene, camera, ambiance]);

  // Reset camera smoothly when requested
  useEffect(() => {
    if (resetCameraTrigger === 0) return;
    cameraGoalPosRef.current = DEFAULT_CAM_POS.clone();
    cameraGoalTargetRef.current = DEFAULT_CAM_TARGET.clone();
  }, [resetCameraTrigger]);

  // Trigger dramatic hero rotation when Recipient Reveal opens
  useEffect(() => {
    if (heroSpinTrigger === 0) return;
    heroSpinRemainingRef.current = Math.PI * 2;
    cameraGoalPosRef.current = new THREE.Vector3(0.05, 0.55, 2.48);
    cameraGoalTargetRef.current = DEFAULT_CAM_TARGET.clone();
  }, [heroSpinTrigger]);

  // Isolate Mode camera glide to selected bloom or back to studio framing
  useEffect(() => {
    if (isIsolated && selectedId) {
      const stem = state.stems.find((s) => s.id === selectedId);
      if (stem) {
        const storedWorld = stemHeadWorldPosRef.current[selectedId];
        const dir = new THREE.Vector3(stem.pos[0], 0.16, stem.pos[2]);
        if (dir.lengthSq() < 0.015) dir.set(0.06, 0.24, 0.36);
        dir.normalize();
        const target = storedWorld
          ? storedWorld.clone().add(new THREE.Vector3(0, 0.05, 0))
          : new THREE.Vector3(
              stem.pos[0] + dir.x * 0.42,
              stem.pos[1] + 0.44,
              stem.pos[2] + dir.z * 0.42
            );

        // Approach from radial outward + slight elevation so flower fills frame gracefully
        const camOffset = dir.clone().multiplyScalar(0.76);
        camOffset.y += 0.24;
        if (camOffset.length() < 0.72) camOffset.setLength(0.76);

        cameraGoalTargetRef.current = target;
        cameraGoalPosRef.current = target.clone().add(camOffset);
      }
    } else if (!isIsolated && cameraGoalTargetRef.current !== null) {
      cameraGoalPosRef.current = DEFAULT_CAM_POS.clone();
      cameraGoalTargetRef.current = DEFAULT_CAM_TARGET.clone();
    }
  }, [isIsolated, selectedId, state.stems, stemHeadWorldPosRef]);

  useFrame((_, delta) => {
    // Smooth hero spin on wax-seal reveal
    if (bouquetRootRef.current) {
      if (heroSpinRemainingRef.current > 0.002) {
        const step = Math.min(heroSpinRemainingRef.current, delta * 3.2);
        bouquetRootRef.current.rotation.y += step;
        heroSpinRemainingRef.current -= step;
      } else {
        // Normalize rotation gently back toward 0 modulo 2PI
        const mod = bouquetRootRef.current.rotation.y % (Math.PI * 2);
        bouquetRootRef.current.rotation.y = THREE.MathUtils.damp(mod, 0, 4, delta);
      }
    }

    // Smooth camera glide when goal is active
    if (cameraGoalPosRef.current && cameraGoalTargetRef.current && controlsRef.current) {
      camera.position.lerp(cameraGoalPosRef.current, 1 - Math.exp(-5.5 * delta));
      controlsRef.current.target.lerp(
        cameraGoalTargetRef.current,
        1 - Math.exp(-6.5 * delta)
      );
      controlsRef.current.update();

      if (
        camera.position.distanceTo(cameraGoalPosRef.current) < 0.015 &&
        controlsRef.current.target.distanceTo(cameraGoalTargetRef.current) < 0.015
      ) {
        cameraGoalPosRef.current = null;
        cameraGoalTargetRef.current = null;
      }
    }
  });

  const handleRegisterHeadPos = (id: string, worldPos: THREE.Vector3) => {
    stemHeadWorldPosRef.current[id] = worldPos;
  };

  return (
    <>
      {/* Local procedural HDR lighting environment (no remote network fetches) */}
      <Environment resolution={256}>
        <Lightformer
          form="rect"
          intensity={1.6}
          color={ambiance.keyColor}
          position={[3, 4, 4]}
          scale={[5, 5, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="circle"
          intensity={0.9}
          color={ambiance.fillColor}
          position={[-4, 2, 2]}
          scale={[4, 4, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.2}
          color={ambiance.rimColor}
          position={[0, 4, -4]}
          scale={[5, 5, 1]}
          target={[0, 0, 0]}
        />
      </Environment>

      {/* Studio 3-Point Lighting Rig */}
      <ambientLight color={ambiance.ambientColor} intensity={ambiance.ambientIntensity} />
      <hemisphereLight
        args={[ambiance.keyColor, ambiance.groundColor, 0.55]}
      />
      <directionalLight
        position={ambiance.keyPos}
        color={ambiance.keyColor}
        intensity={ambiance.keyIntensity}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
        shadow-camera-near={1}
        shadow-camera-far={14}
        shadow-camera-left={-1.8}
        shadow-camera-right={1.8}
        shadow-camera-top={1.8}
        shadow-camera-bottom={-1.8}
      />
      <directionalLight
        position={[-3.5, 2.2, 2.5]}
        color={ambiance.fillColor}
        intensity={ambiance.fillIntensity}
      />
      <spotLight
        position={[0.5, 3.8, -3.5]}
        color={ambiance.rimColor}
        intensity={ambiance.rimIntensity * 8}
        angle={0.75}
        penumbra={0.9}
      />

      {/* Interactive Bouquet Root */}
      <group ref={bouquetRootRef}>
        <BouquetWrap
          wrapId={state.wrap}
          ribbonColor={state.ribbon.color}
          bowStyle={state.ribbon.bow}
          isDimmed={isIsolated && Boolean(selectedId)}
        />

        {state.stems.map((stem, idx) => (
          <BotanicalStem
            key={stem.id}
            stem={stem}
            index={idx}
            isSelected={selectedId === stem.id}
            isHovered={hoveredId === stem.id}
            isDimmed={isIsolated && Boolean(selectedId) && selectedId !== stem.id}
            onHover={onHoverStem}
            onSelect={(id) => onSelectStem(id)}
            pointerDownRef={pointerDownRef}
            registerHeadPos={handleRegisterHeadPos}
          />
        ))}
      </group>

      {/* Soft Studio Contact Shadow */}
      <ContactShadows
        position={[0, -1.24, 0]}
        opacity={ambiance.isDark ? 0.68 : 0.42}
        scale={3.6}
        blur={2.4}
        far={2.4}
        color={ambiance.groundColor}
      />

      {/* Optional Gentle Petal-Drift Particles */}
      <PetalDriftParticles color={ambiance.petalDriftColor} enabled={state.petals} />

      {/* 360° Smooth Damped OrbitControls */}
      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.07}
        enablePan={false}
        minDistance={0.62}
        maxDistance={4.3}
        minPolarAngle={0.14}
        maxPolarAngle={Math.PI * 0.52}
        onStart={() => {
          // Allow user to immediately override camera glide when manually orbiting
          cameraGoalPosRef.current = null;
          cameraGoalTargetRef.current = null;
        }}
      />
    </>
  );
};

export const BouquetScene: React.FC<BouquetSceneProps> = (props) => {
  const stemHeadWorldPosRef = useRef<Record<string, THREE.Vector3>>({});
  const pointerMissedDownRef = useRef<{ x: number; y: number } | null>(null);

  return (
    <div
      className="relative h-full w-full select-none"
      onPointerDown={(e) => {
        pointerMissedDownRef.current = { x: e.clientX, y: e.clientY };
      }}
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{
          position: [DEFAULT_CAM_POS.x, DEFAULT_CAM_POS.y, DEFAULT_CAM_POS.z],
          fov: 40,
          near: 0.1,
          far: 40,
        }}
        gl={{
          antialias: true,
          alpha: true,
          preserveDrawingBuffer: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
        }}
        onPointerMissed={(e) => {
          const down = pointerMissedDownRef.current;
          if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6) {
            props.onClearSelection();
          }
        }}
      >
        <InnerBouquetScene {...props} stemHeadWorldPosRef={stemHeadWorldPosRef} />
      </Canvas>
    </div>
  );
};
