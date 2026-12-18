import React, { useMemo } from 'react';
import * as THREE from 'three';
import { BowStyleId, WRAP_MAP, WrapPresetId } from '../data/catalog';
import { getRibbonSatinBump, getWrapTextures } from './textures';
import {
  buildRibbonLoopGeometry,
  buildRibbonTailGeometry,
  buildWrapSheetGeometry,
} from './geometry/wrapping';

interface BouquetWrapProps {
  wrapId: WrapPresetId;
  ribbonColor: string;
  bowStyle: BowStyleId;
  isDimmed: boolean;
}

export const BouquetWrap: React.FC<BouquetWrapProps> = ({
  wrapId,
  ribbonColor,
  bowStyle,
  isDimmed,
}) => {
  const wrapPreset = WRAP_MAP[wrapId];
  const { map: wrapMap, bumpMap: wrapBump } = useMemo(
    () => getWrapTextures(wrapPreset),
    [wrapPreset]
  );
  const satinBump = useMemo(() => getRibbonSatinBump(), []);

  // Layered folded paper wrap sheets cradling the bouquet
  const outerBackSheet = useMemo(
    () =>
      buildWrapSheetGeometry({
        startAngle: Math.PI * 0.72,
        arcSpan: Math.PI * 1.56,
        yBottom: -1.16,
        yTop: 0.24,
        rBottom: 0.085,
        rWaist: 0.142,
        rTop: 0.56,
        pleatCount: 7,
        pleatDepth: 0.018,
      }),
    []
  );

  const outerFrontLeftSheet = useMemo(
    () =>
      buildWrapSheetGeometry({
        startAngle: Math.PI * 0.12,
        arcSpan: Math.PI * 0.92,
        yBottom: -1.15,
        yTop: 0.08,
        rBottom: 0.09,
        rWaist: 0.148,
        rTop: 0.51,
        pleatCount: 4,
        pleatDepth: 0.014,
        collarDipFront: 0.14,
      }),
    []
  );

  const outerFrontRightSheet = useMemo(
    () =>
      buildWrapSheetGeometry({
        startAngle: -Math.PI * 0.08,
        arcSpan: Math.PI * 0.88,
        yBottom: -1.15,
        yTop: 0.09,
        rBottom: 0.092,
        rWaist: 0.151,
        rTop: 0.52,
        pleatCount: 4,
        pleatDepth: 0.014,
        collarDipFront: 0.15,
      }),
    []
  );

  const innerTissueCollar = useMemo(
    () =>
      buildWrapSheetGeometry({
        startAngle: 0,
        arcSpan: Math.PI * 2,
        yBottom: -0.78,
        yTop: 0.27,
        rBottom: 0.075,
        rWaist: 0.132,
        rTop: 0.505,
        pleatCount: 14,
        pleatDepth: 0.015,
        collarDipFront: 0.11,
      }),
    []
  );

  // Satin ribbon geometries
  const loopMainGeo = useMemo(() => buildRibbonLoopGeometry(0.145, 0.062, 0.038), []);
  const loopUpperGeo = useMemo(() => buildRibbonLoopGeometry(0.115, 0.052, 0.032), []);

  const classicTailL = useMemo(
    () =>
      buildRibbonTailGeometry(
        [
          new THREE.Vector3(-0.01, -0.01, 0.02),
          new THREE.Vector3(-0.05, -0.1, 0.05),
          new THREE.Vector3(-0.09, -0.22, 0.06),
          new THREE.Vector3(-0.11, -0.32, 0.04),
        ],
        0.032
      ),
    []
  );
  const classicTailR = useMemo(
    () =>
      buildRibbonTailGeometry(
        [
          new THREE.Vector3(0.01, -0.01, 0.02),
          new THREE.Vector3(0.055, -0.11, 0.05),
          new THREE.Vector3(0.095, -0.23, 0.055),
          new THREE.Vector3(0.115, -0.34, 0.035),
        ],
        0.032
      ),
    []
  );

  const longStreamerL = useMemo(
    () =>
      buildRibbonTailGeometry(
        [
          new THREE.Vector3(-0.012, -0.01, 0.02),
          new THREE.Vector3(-0.06, -0.16, 0.055),
          new THREE.Vector3(-0.12, -0.38, 0.07),
          new THREE.Vector3(-0.09, -0.58, 0.04),
          new THREE.Vector3(-0.14, -0.74, 0.055),
        ],
        0.034
      ),
    []
  );
  const longStreamerR = useMemo(
    () =>
      buildRibbonTailGeometry(
        [
          new THREE.Vector3(0.012, -0.01, 0.02),
          new THREE.Vector3(0.065, -0.17, 0.05),
          new THREE.Vector3(0.115, -0.36, 0.065),
          new THREE.Vector3(0.085, -0.55, 0.035),
          new THREE.Vector3(0.13, -0.71, 0.048),
        ],
        0.034
      ),
    []
  );

  const minimalTailL = useMemo(
    () =>
      buildRibbonTailGeometry(
        [
          new THREE.Vector3(-0.008, -0.01, 0.015),
          new THREE.Vector3(-0.035, -0.085, 0.035),
          new THREE.Vector3(-0.05, -0.16, 0.03),
        ],
        0.028
      ),
    []
  );
  const minimalTailR = useMemo(
    () =>
      buildRibbonTailGeometry(
        [
          new THREE.Vector3(0.008, -0.01, 0.015),
          new THREE.Vector3(0.038, -0.09, 0.035),
          new THREE.Vector3(0.055, -0.17, 0.028),
        ],
        0.028
      ),
    []
  );

  const wrapOpacity = isDimmed
    ? wrapPreset.opacity * 0.25
    : wrapPreset.opacity;
  const ribbonOpacity = isDimmed ? 0.28 : 1;

  const ribbonMatProps = {
    color: ribbonColor,
    roughness: 0.28,
    metalness: 0.06,
    bumpMap: satinBump,
    bumpScale: 0.002,
    sheen: 0.75,
    sheenRoughness: 0.35,
    sheenColor: '#ffffff',
    side: THREE.DoubleSide,
    transparent: isDimmed,
    opacity: ribbonOpacity,
  };

  return (
    <group>
      {/* Inner contrasting tissue lining */}
      <mesh geometry={innerTissueCollar} castShadow receiveShadow>
        <meshStandardMaterial
          color={wrapPreset.innerColor}
          roughness={0.86}
          side={THREE.DoubleSide}
          transparent={wrapOpacity < 0.99}
          opacity={wrapOpacity * 0.94}
        />
      </mesh>

      {/* Outer overlapping pleated wrap sheets */}
      {[outerBackSheet, outerFrontLeftSheet, outerFrontRightSheet].map((geo, idx) => (
        <mesh key={idx} geometry={geo} castShadow receiveShadow>
          <meshStandardMaterial
            map={wrapMap}
            bumpMap={wrapBump}
            bumpScale={0.006}
            roughness={wrapPreset.roughness}
            side={THREE.DoubleSide}
            transparent={wrapOpacity < 0.99}
            opacity={wrapOpacity}
          />
        </mesh>
      ))}

      {/* Satin waist wrap & interchangeable bow at y = -0.44 */}
      <group position={[0, -0.44, 0]}>
        {/* Triple-wrapped satin waist collar */}
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <torusGeometry args={[0.155, 0.022, 12, 36]} />
          <meshPhysicalMaterial {...ribbonMatProps} />
        </mesh>
        <mesh position={[0, 0.026, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.158, 0.016, 10, 36]} />
          <meshPhysicalMaterial {...ribbonMatProps} />
        </mesh>
        <mesh position={[0, -0.026, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.151, 0.016, 10, 36]} />
          <meshPhysicalMaterial {...ribbonMatProps} />
        </mesh>

        {/* Front bow attachment */}
        <group position={[0, 0, 0.168]}>
          {/* Center tailored knot */}
          <mesh scale={[1.15, 0.88, 0.8]} castShadow>
            <sphereGeometry args={[0.028, 12, 10]} />
            <meshPhysicalMaterial {...ribbonMatProps} />
          </mesh>

          {bowStyle === 'classic-bow' && (
            <group>
              <mesh geometry={loopMainGeo} rotation={[0.1, -0.18, 0.14]} castShadow>
                <meshPhysicalMaterial {...ribbonMatProps} />
              </mesh>
              <mesh
                geometry={loopMainGeo}
                rotation={[0.1, Math.PI + 0.18, -0.14]}
                castShadow
              >
                <meshPhysicalMaterial {...ribbonMatProps} />
              </mesh>
              <mesh geometry={classicTailL} castShadow>
                <meshPhysicalMaterial {...ribbonMatProps} />
              </mesh>
              <mesh geometry={classicTailR} castShadow>
                <meshPhysicalMaterial {...ribbonMatProps} />
              </mesh>
            </group>
          )}

          {bowStyle === 'double-loop' && (
            <group>
              {/* Lower lush loops */}
              <mesh geometry={loopMainGeo} rotation={[0.08, -0.16, -0.12]} castShadow>
                <meshPhysicalMaterial {...ribbonMatProps} />
              </mesh>
              <mesh
                geometry={loopMainGeo}
                rotation={[0.08, Math.PI + 0.16, 0.12]}
                castShadow
              >
                <meshPhysicalMaterial {...ribbonMatProps} />
              </mesh>
              {/* Upper stacked loops */}
              <mesh
                geometry={loopUpperGeo}
                position={[0, 0.014, 0.008]}
                rotation={[0.18, -0.26, 0.34]}
                castShadow
              >
                <meshPhysicalMaterial {...ribbonMatProps} />
              </mesh>
              <mesh
                geometry={loopUpperGeo}
                position={[0, 0.014, 0.008]}
                rotation={[0.18, Math.PI + 0.26, -0.34]}
                castShadow
              >
                <meshPhysicalMaterial {...ribbonMatProps} />
              </mesh>
              <mesh geometry={classicTailL} castShadow>
                <meshPhysicalMaterial {...ribbonMatProps} />
              </mesh>
              <mesh geometry={classicTailR} castShadow>
                <meshPhysicalMaterial {...ribbonMatProps} />
              </mesh>
            </group>
          )}

          {bowStyle === 'minimal-tie' && (
            <group>
              <mesh geometry={minimalTailL} castShadow>
                <meshPhysicalMaterial {...ribbonMatProps} />
              </mesh>
              <mesh geometry={minimalTailR} castShadow>
                <meshPhysicalMaterial {...ribbonMatProps} />
              </mesh>
            </group>
          )}

          {bowStyle === 'long-streamers' && (
            <group>
              <mesh geometry={loopMainGeo} rotation={[0.12, -0.16, 0.15]} castShadow>
                <meshPhysicalMaterial {...ribbonMatProps} />
              </mesh>
              <mesh
                geometry={loopMainGeo}
                rotation={[0.12, Math.PI + 0.16, -0.15]}
                castShadow
              >
                <meshPhysicalMaterial {...ribbonMatProps} />
              </mesh>
              <mesh geometry={longStreamerL} castShadow>
                <meshPhysicalMaterial {...ribbonMatProps} />
              </mesh>
              <mesh geometry={longStreamerR} castShadow>
                <meshPhysicalMaterial {...ribbonMatProps} />
              </mesh>
            </group>
          )}
        </group>
      </group>
    </group>
  );
};
