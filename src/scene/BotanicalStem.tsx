import React, { useMemo, useRef } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { FlowerTypeId, StemInstance } from '../data/catalog';
import { getPetalTexture } from './textures';
import { buildCurvedStemGeometry, buildLanceLeafGeometry } from './geometry/stemAndLeaves';
import {
  buildCallaSpadixGeometry,
  buildCallaSpatheGeometry,
  buildLilyPetalGeometry,
  buildPistilGeometry,
  buildStamenFilamentGeometry,
  LILY_MORPHOLOGIES,
} from './geometry/lilies';
import {
  buildBabysBreathBlossomGeometry,
  buildFreesiaArchCurve,
  buildFreesiaPetalGeometry,
  buildPeonyPetalGeometry,
} from './geometry/companions';
import { buildEucalyptusLeafGeometry, buildFernPinnaGeometry } from './geometry/foliage';

interface BotanicalStemProps {
  stem: StemInstance;
  index: number;
  isSelected: boolean;
  isHovered: boolean;
  isDimmed: boolean;
  onHover: (id: string | null, clientX?: number, clientY?: number) => void;
  onSelect: (id: string, pullTarget: THREE.Vector3) => void;
  pointerDownRef: React.MutableRefObject<{ x: number; y: number } | null>;
  registerHeadPos?: (id: string, worldPos: THREE.Vector3) => void;
}

// Shared static geometry cache per species so adding/duplicating stems is instant
const sharedGeoCache: Partial<Record<string, THREE.BufferGeometry>> = {};
function getCachedGeo(key: string, builder: () => THREE.BufferGeometry): THREE.BufferGeometry {
  if (!sharedGeoCache[key]) {
    sharedGeoCache[key] = builder();
  }
  return sharedGeoCache[key]!;
}

/**
 * Computes the smooth radial pull-out vector for a stem when clicked.
 */
export function computeStemPullOffset(stem: StemInstance): THREE.Vector3 {
  const dir = new THREE.Vector3(stem.pos[0], 0.16, stem.pos[2]);
  if (dir.lengthSq() < 0.015) {
    // Center stems pull gently forward & upward toward the viewer
    dir.set(0.06, 0.24, 0.36);
  }
  dir.normalize();
  return new THREE.Vector3(dir.x * 0.42, 0.22 + dir.y * 0.12, dir.z * 0.42);
}

const SixPetalLilyHead: React.FC<{
  type: 'white-oriental-lily' | 'stargazer-lily' | 'pink-asiatic-lily' | 'golden-tiger-lily';
  emissive: string;
  emissiveIntensity: number;
  dimFactor: number;
}> = ({ type, emissive, emissiveIntensity, dimFactor }) => {
  const morph = LILY_MORPHOLOGIES[type];
  const texture = useMemo(() => getPetalTexture(type), [type]);

  const innerPetalGeo = useMemo(
    () => getCachedGeo(`lily-inner-${type}`, () => buildLilyPetalGeometry(morph, true)),
    [type, morph]
  );
  const outerPetalGeo = useMemo(
    () => getCachedGeo(`lily-outer-${type}`, () => buildLilyPetalGeometry(morph, false)),
    [type, morph]
  );
  const filamentGeo = useMemo(
    () =>
      getCachedGeo(`lily-fil-${type}`, () =>
        buildStamenFilamentGeometry(morph.stamenLength, 0.044)
      ),
    [type, morph.stamenLength]
  );
  const pistilGeo = useMemo(
    () => getCachedGeo(`lily-pistil-${type}`, () => buildPistilGeometry(morph.stamenLength)),
    [type, morph.stamenLength]
  );

  const petalAnglesOuter = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];
  const petalAnglesInner = [Math.PI / 3, Math.PI, (Math.PI * 5) / 3];
  const stamenAngles = [0, 1, 2, 3, 4, 5].map((i) => (i * Math.PI) / 3 + 0.22);

  return (
    <group>
      {/* Green floral receptacle / calyx base */}
      <mesh position={[0, -0.012, 0]} castShadow>
        <coneGeometry args={[0.018, 0.038, 10]} />
        <meshStandardMaterial color="#587b46" roughness={0.68} />
      </mesh>

      {/* Outer whorl of 3 tepals */}
      {petalAnglesOuter.map((ang, i) => (
        <group key={`o-${i}`} rotation={[0, ang, 0]}>
          <mesh
            geometry={outerPetalGeo}
            castShadow
            receiveShadow
            rotation={[-0.08, 0, 0]}
          >
            <meshPhysicalMaterial
              map={texture}
              side={THREE.DoubleSide}
              roughness={0.42}
              metalness={0.0}
              transmission={0.08}
              thickness={0.15}
              sheen={0.35}
              sheenRoughness={0.55}
              sheenColor="#fff8f4"
              emissive={emissive}
              emissiveIntensity={emissiveIntensity}
              transparent={dimFactor < 1}
              opacity={dimFactor}
            />
          </mesh>
        </group>
      ))}

      {/* Inner whorl of 3 slightly broader tepals */}
      {petalAnglesInner.map((ang, i) => (
        <group key={`i-${i}`} rotation={[0, ang, 0]}>
          <mesh
            geometry={innerPetalGeo}
            castShadow
            receiveShadow
            position={[0, 0.005, 0]}
            rotation={[0.04, 0, 0]}
          >
            <meshPhysicalMaterial
              map={texture}
              side={THREE.DoubleSide}
              roughness={0.4}
              metalness={0.0}
              transmission={0.08}
              thickness={0.15}
              sheen={0.38}
              sheenRoughness={0.5}
              sheenColor="#ffffff"
              emissive={emissive}
              emissiveIntensity={emissiveIntensity}
              transparent={dimFactor < 1}
              opacity={dimFactor}
            />
          </mesh>
        </group>
      ))}

      {/* 6 curved stamens + pollen-dusted anthers */}
      {stamenAngles.map((ang, i) => (
        <group key={`st-${i}`} rotation={[0, ang, 0]}>
          <mesh geometry={filamentGeo}>
            <meshStandardMaterial color={morph.filamentColor} roughness={0.5} />
          </mesh>
          <mesh
            position={[0, morph.stamenLength + 0.002, 0.042]}
            rotation={[Math.PI * 0.42, 0, 0.15]}
            castShadow
          >
            <capsuleGeometry args={[0.0052, 0.022, 5, 8]} />
            <meshStandardMaterial
              color={morph.antherColor}
              roughness={0.88}
              emissive="#8a3d10"
              emissiveIntensity={0.08}
            />
          </mesh>
        </group>
      ))}

      {/* Central pistil & tri-lobed stigma */}
      <mesh geometry={pistilGeo}>
        <meshStandardMaterial color="#b9cb84" roughness={0.45} />
      </mesh>
      <mesh position={[0.01, morph.stamenLength * 1.09, 0.029]} castShadow>
        <dodecahedronGeometry args={[0.0085, 0]} />
        <meshStandardMaterial color="#9eb965" roughness={0.4} />
      </mesh>
    </group>
  );
};

const CallaLilyHead: React.FC<{
  emissive: string;
  emissiveIntensity: number;
  dimFactor: number;
}> = ({ emissive, emissiveIntensity, dimFactor }) => {
  const texture = useMemo(() => getPetalTexture('calla-lily'), []);
  const spatheGeo = useMemo(() => getCachedGeo('calla-spathe', buildCallaSpatheGeometry), []);
  const spadixGeo = useMemo(() => getCachedGeo('calla-spadix', buildCallaSpadixGeometry), []);

  return (
    <group rotation={[0.18, 0, 0]}>
      <mesh geometry={spatheGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          map={texture}
          side={THREE.DoubleSide}
          roughness={0.32}
          clearcoat={0.22}
          clearcoatRoughness={0.35}
          sheen={0.3}
          sheenColor="#fffdf6"
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
          transparent={dimFactor < 1}
          opacity={dimFactor}
        />
      </mesh>
      <mesh geometry={spadixGeo} castShadow>
        <meshStandardMaterial color="#e5b942" roughness={0.85} />
      </mesh>
    </group>
  );
};

const BlushPeonyHead: React.FC<{
  emissive: string;
  emissiveIntensity: number;
  dimFactor: number;
}> = ({ emissive, emissiveIntensity, dimFactor }) => {
  const texture = useMemo(() => getPetalTexture('blush-peony'), []);
  const innerGeo = useMemo(
    () => getCachedGeo('peony-inner', () => buildPeonyPetalGeometry(0.088, 0.072, 0.34, 0.025)),
    []
  );
  const midGeo = useMemo(
    () => getCachedGeo('peony-mid', () => buildPeonyPetalGeometry(0.112, 0.095, 0.68, 0.028)),
    []
  );
  const outerGeo = useMemo(
    () => getCachedGeo('peony-outer', () => buildPeonyPetalGeometry(0.132, 0.11, 1.05, 0.024)),
    []
  );

  const rings = useMemo(() => {
    const out: Array<{
      geo: THREE.BufferGeometry;
      ry: number;
      tilt: number;
      y: number;
    }> = [];
    for (let i = 0; i < 6; i++) {
      out.push({
        geo: innerGeo,
        ry: (i / 6) * Math.PI * 2 + 0.2,
        tilt: 0.1,
        y: 0.02,
      });
    }
    for (let i = 0; i < 8; i++) {
      out.push({
        geo: midGeo,
        ry: (i / 8) * Math.PI * 2 + 0.5,
        tilt: 0.15,
        y: 0.01,
      });
    }
    for (let i = 0; i < 9; i++) {
      out.push({
        geo: outerGeo,
        ry: (i / 9) * Math.PI * 2,
        tilt: 0.2,
        y: 0,
      });
    }
    return out;
  }, [innerGeo, midGeo, outerGeo]);

  return (
    <group>
      {/* Green calyx sepals */}
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh
          key={`sep-${i}`}
          position={[0, -0.008, 0]}
          rotation={[1.35, (i * Math.PI * 2) / 5, 0]}
        >
          <coneGeometry args={[0.022, 0.05, 5]} />
          <meshStandardMaterial color="#587c4b" roughness={0.7} />
        </mesh>
      ))}
      {/* Golden peony core */}
      <mesh position={[0, 0.032, 0]}>
        <sphereGeometry args={[0.022, 12, 10]} />
        <meshStandardMaterial color="#eec665" roughness={0.85} />
      </mesh>
      {rings.map((r, idx) => (
        <group key={idx} rotation={[0, r.ry, 0]} position={[0, r.y, 0]}>
          <mesh geometry={r.geo} rotation={[r.tilt, 0, 0]} castShadow receiveShadow>
            <meshPhysicalMaterial
              map={texture}
              side={THREE.DoubleSide}
              roughness={0.48}
              sheen={0.42}
              sheenColor="#fff2f5"
              emissive={emissive}
              emissiveIntensity={emissiveIntensity}
              transparent={dimFactor < 1}
              opacity={dimFactor}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
};

const LavenderFreesiaHead: React.FC<{
  emissive: string;
  emissiveIntensity: number;
  dimFactor: number;
}> = ({ emissive, emissiveIntensity, dimFactor }) => {
  const texture = useMemo(() => getPetalTexture('lavender-freesia'), []);
  const petalGeo = useMemo(() => getCachedGeo('freesia-petal', buildFreesiaPetalGeometry), []);
  const archGeo = useMemo(
    () =>
      getCachedGeo('freesia-arch', () => new THREE.TubeGeometry(buildFreesiaArchCurve(), 14, 0.0055, 6, false)),
    []
  );

  const florets = [
    { pos: [0.006, 0.025, 0.012] as [number, number, number], scale: 1.0, rot: [0.95, 0.1, 0] as [number, number, number] },
    { pos: [0.01, 0.062, 0.038] as [number, number, number], scale: 0.94, rot: [0.85, -0.2, 0] as [number, number, number] },
    { pos: [0.014, 0.095, 0.068] as [number, number, number], scale: 0.85, rot: [0.75, 0.15, 0] as [number, number, number] },
    { pos: [0.016, 0.112, 0.102] as [number, number, number], scale: 0.7, rot: [0.65, -0.1, 0] as [number, number, number] },
    { pos: [0.018, 0.118, 0.134] as [number, number, number], scale: 0.48, rot: [0.5, 0, 0] as [number, number, number] },
  ];

  return (
    <group>
      <mesh geometry={archGeo} castShadow>
        <meshStandardMaterial color="#5d8350" roughness={0.65} />
      </mesh>
      {florets.map((fl, idx) => (
        <group key={idx} position={fl.pos} rotation={fl.rot} scale={fl.scale}>
          {[0, 1, 2, 3, 4, 5].map((p) => (
            <group key={p} rotation={[0, (p * Math.PI) / 3, 0]}>
              <mesh geometry={petalGeo} rotation={[0.42, 0, 0]} castShadow>
                <meshPhysicalMaterial
                  map={texture}
                  side={THREE.DoubleSide}
                  roughness={0.44}
                  sheen={0.3}
                  emissive={emissive}
                  emissiveIntensity={emissiveIntensity}
                  transparent={dimFactor < 1}
                  opacity={dimFactor}
                />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 0.016, 0]}>
            <sphereGeometry args={[0.0045, 6, 6]} />
            <meshStandardMaterial color="#f0d978" roughness={0.6} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

const BabysBreathHead: React.FC<{
  emissive: string;
  emissiveIntensity: number;
  dimFactor: number;
}> = ({ emissive, emissiveIntensity, dimFactor }) => {
  const blossomGeo = useMemo(
    () => getCachedGeo('babys-breath-blossom', buildBabysBreathBlossomGeometry),
    []
  );

  const twigs = useMemo(() => {
    const branches: Array<{
      curve: THREE.CatmullRomCurve3;
      tip: THREE.Vector3;
      rot: [number, number, number];
      scale: number;
    }> = [];
    const dirs = [
      [0, 0.14, 0],
      [-0.075, 0.11, 0.055],
      [0.08, 0.115, 0.045],
      [-0.05, 0.12, -0.07],
      [0.065, 0.105, -0.065],
      [0.02, 0.085, 0.09],
      [-0.085, 0.08, -0.015],
      [0.09, 0.075, 0.01],
      [0.0, 0.095, -0.085],
    ];
    dirs.forEach((d, idx) => {
      const tip = new THREE.Vector3(d[0], d[1], d[2]);
      const mid = new THREE.Vector3(d[0] * 0.45, d[1] * 0.55, d[2] * 0.45);
      branches.push({
        curve: new THREE.CatmullRomCurve3([new THREE.Vector3(0, -0.01, 0), mid, tip]),
        tip,
        rot: [d[2] * 2.5, idx * 0.9, -d[0] * 2.5],
        scale: 0.88 + (idx % 3) * 0.14,
      });
    });
    return branches;
  }, []);

  return (
    <group>
      {twigs.map((tw, idx) => {
        const twigGeo = getCachedGeo(`bb-twig-${idx}`, () => new THREE.TubeGeometry(tw.curve, 8, 0.0024, 5, false));
        return (
          <group key={idx}>
            <mesh geometry={twigGeo}>
              <meshStandardMaterial color="#6b8e5a" roughness={0.68} />
            </mesh>
            {/* Primary cluster of 3 starry mini-blossoms at each panicle tip */}
            {[
              [0, 0, 0],
              [0.014, -0.008, 0.01],
              [-0.013, -0.006, -0.011],
            ].map((off, j) => (
              <group
                key={j}
                position={[tw.tip.x + off[0], tw.tip.y + off[1], tw.tip.z + off[2]]}
                rotation={[tw.rot[0] + j * 0.3, tw.rot[1] + j, tw.rot[2]]}
                scale={tw.scale * (j === 0 ? 1.0 : 0.82)}
              >
                <mesh geometry={blossomGeo} castShadow>
                  <meshStandardMaterial
                    color="#fffdf9"
                    side={THREE.DoubleSide}
                    roughness={0.55}
                    emissive={emissive}
                    emissiveIntensity={emissiveIntensity}
                    transparent={dimFactor < 1}
                    opacity={dimFactor}
                  />
                </mesh>
                <mesh position={[0, 0.0025, 0]}>
                  <sphereGeometry args={[0.0026, 6, 6]} />
                  <meshStandardMaterial color="#ebe29d" roughness={0.7} />
                </mesh>
              </group>
            ))}
          </group>
        );
      })}
    </group>
  );
};

const EucalyptusSprigHead: React.FC<{
  emissive: string;
  emissiveIntensity: number;
  dimFactor: number;
}> = ({ emissive, emissiveIntensity, dimFactor }) => {
  const leafGeo = useMemo(
    () => getCachedGeo('eucalyptus-leaf', () => buildEucalyptusLeafGeometry(0.038)),
    []
  );
  const archGeo = useMemo(
    () =>
      getCachedGeo(
        'euc-arch',
        () =>
          new THREE.TubeGeometry(
            new THREE.CatmullRomCurve3([
              new THREE.Vector3(0, -0.05, 0),
              new THREE.Vector3(0.01, 0.08, 0.015),
              new THREE.Vector3(0.025, 0.22, 0.035),
            ]),
            12,
            0.0052,
            6,
            false
          )
      ),
    []
  );

  const pairs = [
    { y: 0.01, z: 0.004, scale: 1.05, yaw: 0.1 },
    { y: 0.06, z: 0.011, scale: 0.96, yaw: 0.6 },
    { y: 0.11, z: 0.018, scale: 0.86, yaw: 0.2 },
    { y: 0.16, z: 0.026, scale: 0.74, yaw: 0.7 },
    { y: 0.205, z: 0.032, scale: 0.6, yaw: 0.3 },
  ];

  return (
    <group>
      <mesh geometry={archGeo} castShadow>
        <meshStandardMaterial color="#678679" roughness={0.74} />
      </mesh>
      {pairs.map((p, idx) => (
        <group key={idx} position={[idx * 0.004, p.y, p.z]} rotation={[0, p.yaw, 0]}>
          <mesh
            geometry={leafGeo}
            scale={p.scale}
            rotation={[0.25, 1.35, -0.25]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial
              color="#7ea395"
              side={THREE.DoubleSide}
              roughness={0.82}
              emissive={emissive}
              emissiveIntensity={emissiveIntensity}
              transparent={dimFactor < 1}
              opacity={dimFactor}
            />
          </mesh>
          <mesh
            geometry={leafGeo}
            scale={p.scale}
            rotation={[0.25, -1.35, 0.25]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial
              color="#74988b"
              side={THREE.DoubleSide}
              roughness={0.82}
              emissive={emissive}
              emissiveIntensity={emissiveIntensity}
              transparent={dimFactor < 1}
              opacity={dimFactor}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
};

const MaidenhairFernHead: React.FC<{
  emissive: string;
  emissiveIntensity: number;
  dimFactor: number;
}> = ({ emissive, emissiveIntensity, dimFactor }) => {
  const pinnaGeo = useMemo(
    () => getCachedGeo('fern-pinna', () => buildFernPinnaGeometry(0.033)),
    []
  );
  const rachisGeo = useMemo(
    () =>
      getCachedGeo(
        'fern-rachis',
        () =>
          new THREE.TubeGeometry(
            new THREE.CatmullRomCurve3([
              new THREE.Vector3(0, -0.04, 0),
              new THREE.Vector3(0, 0.07, 0.02),
              new THREE.Vector3(0, 0.16, 0.08),
              new THREE.Vector3(0, 0.2, 0.16),
            ]),
            14,
            0.0032,
            6,
            false
          )
      ),
    []
  );

  const pinnae = [
    { pos: [0, 0.03, 0.008], s: 1.05 },
    { pos: [0, 0.075, 0.024], s: 1.0 },
    { pos: [0, 0.115, 0.048], s: 0.9 },
    { pos: [0, 0.15, 0.078], s: 0.8 },
    { pos: [0, 0.175, 0.112], s: 0.68 },
    { pos: [0, 0.192, 0.145], s: 0.55 },
  ];

  return (
    <group>
      {/* Signature dark wiry maidenhair rachis */}
      <mesh geometry={rachisGeo} castShadow>
        <meshStandardMaterial color="#2a2420" roughness={0.65} />
      </mesh>
      {pinnae.map((p, idx) => (
        <group key={idx} position={p.pos as [number, number, number]}>
          <mesh
            geometry={pinnaGeo}
            scale={p.s}
            position={[0.006, 0, 0]}
            rotation={[0.28, 1.05, -0.2]}
            castShadow
          >
            <meshStandardMaterial
              color="#5d8e5f"
              side={THREE.DoubleSide}
              roughness={0.65}
              emissive={emissive}
              emissiveIntensity={emissiveIntensity}
              transparent={dimFactor < 1}
              opacity={dimFactor}
            />
          </mesh>
          <mesh
            geometry={pinnaGeo}
            scale={p.s}
            position={[-0.006, 0, 0]}
            rotation={[0.28, -1.05, 0.2]}
            castShadow
          >
            <meshStandardMaterial
              color="#548456"
              side={THREE.DoubleSide}
              roughness={0.65}
              emissive={emissive}
              emissiveIntensity={emissiveIntensity}
              transparent={dimFactor < 1}
              opacity={dimFactor}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
};

export const BotanicalStem: React.FC<BotanicalStemProps> = ({
  stem,
  index,
  isSelected,
  isHovered,
  isDimmed,
  onHover,
  onSelect,
  pointerDownRef,
  registerHeadPos,
}) => {
  const outerGroupRef = useRef<THREE.Group>(null);
  const headGroupRef = useRef<THREE.Group>(null);
  const pullProgressRef = useRef(0);
  const currentOffsetRef = useRef(new THREE.Vector3());

  const pullTarget = useMemo(() => computeStemPullOffset(stem), [stem]);

  // Dynamic curved green stem reaching down into the bouquet waist
  const { stemGeometry, leafAnchor } = useMemo(() => {
    const built = buildCurvedStemGeometry(stem.pos, stem.rot, 0.014, -0.44);
    const pt = built.curve.getPoint(0.66);
    return { stemGeometry: built.stemGeometry, leafAnchor: pt };
  }, [stem.pos, stem.rot]);

  const lanceLeafGeo = useMemo(
    () => getCachedGeo('lance-leaf', () => buildLanceLeafGeometry(0.18, 0.036, 0.052)),
    []
  );

  // Subtle idle breathing sway + smooth pull-out animation
  useFrame((state, delta) => {
    const targetPull = isSelected ? 1 : 0;
    pullProgressRef.current = THREE.MathUtils.damp(
      pullProgressRef.current,
      targetPull,
      6.5,
      delta
    );

    const t = state.clock.elapsedTime;
    const swayAmt = isSelected ? 0.004 : 0.012;
    const swayX = Math.sin(t * 1.15 + index * 0.9) * swayAmt;
    const swayZ = Math.cos(t * 0.95 + index * 1.3) * swayAmt;

    currentOffsetRef.current.copy(pullTarget).multiplyScalar(pullProgressRef.current);

    if (outerGroupRef.current) {
      outerGroupRef.current.position.set(
        stem.pos[0] + currentOffsetRef.current.x,
        stem.pos[1] + 0.18 + currentOffsetRef.current.y,
        stem.pos[2] + currentOffsetRef.current.z
      );
      outerGroupRef.current.rotation.set(
        stem.rot[0] + swayX,
        stem.rot[1],
        stem.rot[2] + swayZ
      );
    }

    if (headGroupRef.current && registerHeadPos) {
      const worldPos = new THREE.Vector3();
      headGroupRef.current.getWorldPosition(worldPos);
      registerHeadPos(stem.id, worldPos);
    }
  });

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = 'pointer';
    onHover(stem.id, e.clientX, e.clientY);
  };

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (isHovered) {
      e.stopPropagation();
      onHover(stem.id, e.clientX, e.clientY);
    }
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = 'auto';
    onHover(null);
  };

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    pointerDownRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    const down = pointerDownRef.current;
    if (!down) return;
    const dist = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    if (dist < 6) {
      const worldPull = new THREE.Vector3(
        stem.pos[0] + pullTarget.x,
        stem.pos[1] + 0.18 + pullTarget.y + 0.08,
        stem.pos[2] + pullTarget.z
      );
      onSelect(stem.id, worldPull);
    }
  };

  const emissive = isSelected ? '#ffe0c8' : isHovered ? '#ffd4e0' : '#000000';
  const emissiveIntensity = isSelected ? 0.18 : isHovered ? 0.22 : 0;
  const dimFactor = isDimmed ? 0.22 : 1;
  const isLilyStem =
    stem.type === 'white-oriental-lily' ||
    stem.type === 'stargazer-lily' ||
    stem.type === 'pink-asiatic-lily' ||
    stem.type === 'golden-tiger-lily';

  const renderHead = (type: FlowerTypeId) => {
    switch (type) {
      case 'white-oriental-lily':
      case 'stargazer-lily':
      case 'pink-asiatic-lily':
      case 'golden-tiger-lily':
        return (
          <SixPetalLilyHead
            type={type}
            emissive={emissive}
            emissiveIntensity={emissiveIntensity}
            dimFactor={dimFactor}
          />
        );
      case 'calla-lily':
        return (
          <CallaLilyHead
            emissive={emissive}
            emissiveIntensity={emissiveIntensity}
            dimFactor={dimFactor}
          />
        );
      case 'blush-peony':
        return (
          <BlushPeonyHead
            emissive={emissive}
            emissiveIntensity={emissiveIntensity}
            dimFactor={dimFactor}
          />
        );
      case 'lavender-freesia':
        return (
          <LavenderFreesiaHead
            emissive={emissive}
            emissiveIntensity={emissiveIntensity}
            dimFactor={dimFactor}
          />
        );
      case 'babys-breath':
        return (
          <BabysBreathHead
            emissive={emissive}
            emissiveIntensity={emissiveIntensity}
            dimFactor={dimFactor}
          />
        );
      case 'eucalyptus-sprig':
        return (
          <EucalyptusSprigHead
            emissive={emissive}
            emissiveIntensity={emissiveIntensity}
            dimFactor={dimFactor}
          />
        );
      case 'maidenhair-fern':
        return (
          <MaidenhairFernHead
            emissive={emissive}
            emissiveIntensity={emissiveIntensity}
            dimFactor={dimFactor}
          />
        );
    }
  };

  return (
    <group
      ref={outerGroupRef}
      position={[stem.pos[0], stem.pos[1] + 0.18, stem.pos[2]]}
      rotation={stem.rot}
      onPointerOver={handlePointerOver}
      onPointerMove={handlePointerMove}
      onPointerOut={handlePointerOut}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
    >
      {/* Curved green botanical stem converging cleanly into the bouquet waist */}
      <mesh geometry={stemGeometry} castShadow>
        <meshStandardMaterial
          color={stem.type === 'maidenhair-fern' ? '#36332c' : '#527947'}
          roughness={0.72}
          transparent={dimFactor < 1}
          opacity={dimFactor}
        />
      </mesh>

      {/* Upper stem lance leaves kept safely inside the upper collar */}
      {isLilyStem && (
        <group position={[leafAnchor.x, leafAnchor.y, leafAnchor.z]}>
          <mesh
            geometry={lanceLeafGeo}
            rotation={[-0.35, 0.55, 0.25]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial
              color="#4f7c44"
              side={THREE.DoubleSide}
              roughness={0.58}
              transparent={dimFactor < 1}
              opacity={dimFactor}
            />
          </mesh>
          <mesh
            geometry={lanceLeafGeo}
            rotation={[-0.4, -2.2, -0.2]}
            scale={0.85}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial
              color="#58854c"
              side={THREE.DoubleSide}
              roughness={0.58}
              transparent={dimFactor < 1}
              opacity={dimFactor}
            />
          </mesh>
        </group>
      )}

      {/* Botanical Bloom Head */}
      <group ref={headGroupRef} scale={stem.scale}>
        {renderHead(stem.type)}
      </group>
    </group>
  );
};
