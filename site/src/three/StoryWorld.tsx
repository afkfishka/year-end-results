import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { useEffect, useMemo, useRef } from 'react';
import { CatmullRomCurve3, DoubleSide, Shape, Vector3 } from 'three';
import type { Group, Mesh } from 'three';
import gsap from 'gsap';

type Props = {
  scene: number;
  envelopeOpened: boolean;
  onEnvelopeClick: () => void;
  reducedMotion: boolean;
};

function triangle(a: [number, number], b: [number, number], c: [number, number]) {
  const shape = new Shape();
  shape.moveTo(...a);
  shape.lineTo(...b);
  shape.lineTo(...c);
  shape.closePath();
  return shape;
}

function Thread({ color, offset, reducedMotion }: { color: string; offset: number; reducedMotion: boolean }) {
  const group = useRef<Group>(null);
  const curve = useMemo(() => new CatmullRomCurve3(
    Array.from({ length: 60 }, (_, index) => {
      const t = index / 59;
      const theta = 2 * Math.PI * t + offset;
      return new Vector3(Math.cos(theta) * 2.12, Math.sin(theta) * 1.22, -0.8 - t * 0.04);
    }),
  ), [offset]);
  useFrame(({ clock }) => {
    if (group.current && !reducedMotion) {
      group.current.rotation.z = Math.sin(clock.elapsedTime * 0.3 + offset) * 0.04;
    }
  });
  return (
    <group ref={group}>
      <mesh>
        <tubeGeometry args={[curve, 100, 0.025, 6, false]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.45} roughness={0.32} />
      </mesh>
    </group>
  );
}

function Envelope({ opened, onClick, reducedMotion }: { opened: boolean; onClick: () => void; reducedMotion: boolean }) {
  const root = useRef<Group>(null);
  const flap = useRef<Group>(null);
  const card = useRef<Group>(null);
  const { size } = useThree();
  // Orthographic zoom is 85 pixels per world unit. Fit within this visual zone,
  // including the card while it rises from the envelope.
  const fit = Math.min(1, (size.width - 18) / 370, (size.height - 18) / 254);
  const shapes = useMemo(() => ({
    left: triangle([-1.85, 1.12], [0, -0.25], [-1.85, -1.12]),
    right: triangle([1.85, 1.12], [1.85, -1.12], [0, -0.25]),
    bottom: triangle([-1.85, -1.11], [1.85, -1.11], [0, 0.12]),
    flap: triangle([-1.85, 0], [1.85, 0], [0, -1.12]),
  }), []);

  useFrame(({ clock }) => {
    if (!root.current) return;
    const time = clock.elapsedTime;
    root.current.position.y = reducedMotion ? 0 : Math.sin(time * 0.85) * 0.045;
    root.current.rotation.y = -0.11 + (reducedMotion ? 0 : Math.sin(time * 0.4) * 0.045);
    root.current.rotation.z = reducedMotion ? -0.035 : -0.035 + Math.sin(time * 0.32) * 0.018;
  });

  useEffect(() => {
    if (!flap.current || !card.current) return;
    const tl = gsap.timeline();
    tl.to(flap.current.rotation, { x: opened ? -2.85 : 0, duration: reducedMotion ? 0 : 0.72, ease: 'power2.inOut' })
      .to(card.current.position, {
        y: opened ? 0.78 : 0,
        z: opened ? 0.34 : 0,
        duration: reducedMotion ? 0 : 0.72,
        ease: 'power2.out',
      }, opened ? '-=0.16' : 0);
    return () => { tl.kill(); };
  }, [opened, reducedMotion]);

  return (
    <group scale={fit}>
      <Thread color="#ffc8ff" offset={0} reducedMotion={reducedMotion} />
      <Thread color="#e5ff9b" offset={0.73} reducedMotion={reducedMotion} />
      <group ref={root} onClick={(event) => { event.stopPropagation(); onClick(); }}>
        <RoundedBox args={[3.74, 2.25, 0.17]} radius={0.13} smoothness={5}>
          <meshPhysicalMaterial color="#a564d7" metalness={0.08} roughness={0.32} clearcoat={0.8} />
        </RoundedBox>
        <group ref={card} position={[0, 0, 0.13]}>
          <RoundedBox args={[3.10, 1.82, 0.035]} radius={0.06} smoothness={4}>
            <meshStandardMaterial color="#fff4e8" roughness={0.75} />
          </RoundedBox>
          <mesh position={[-0.38, 0.39, 0.025]}>
            <boxGeometry args={[1.75, 0.07, 0.015]} />
            <meshBasicMaterial color="#cfa5ca" />
          </mesh>
          <mesh position={[-0.63, 0.15, 0.025]}>
            <boxGeometry args={[1.24, 0.055, 0.015]} />
            <meshBasicMaterial color="#e5bfd8" />
          </mesh>
          <mesh position={[-0.38, -0.1, 0.025]}>
            <boxGeometry args={[1.75, 0.055, 0.015]} />
            <meshBasicMaterial color="#e5bfd8" />
          </mesh>
        </group>
        <mesh position={[0, 0, 0.16]}>
          <shapeGeometry args={[shapes.left]} />
          <meshStandardMaterial color="#b984e4" roughness={0.48} side={DoubleSide} />
        </mesh>
        <mesh position={[0, 0, 0.162]}>
          <shapeGeometry args={[shapes.right]} />
          <meshStandardMaterial color="#c58ee8" roughness={0.48} side={DoubleSide} />
        </mesh>
        <mesh position={[0, 0, 0.17]}>
          <shapeGeometry args={[shapes.bottom]} />
          <meshPhysicalMaterial color="#edb8f5" roughness={0.34} clearcoat={0.65} side={DoubleSide} />
        </mesh>
        <group ref={flap} position={[0, 1.11, 0.19]}>
          <mesh>
            <shapeGeometry args={[shapes.flap]} />
            <meshStandardMaterial color="#e9b9f4" roughness={0.44} side={DoubleSide} />
          </mesh>
        </group>
        <mesh position={[0, -0.22, 0.22]}>
          <cylinderGeometry args={[0.24, 0.24, 0.04, 48]} />
          <meshStandardMaterial color="#f0dd96" emissive="#a37b29" emissiveIntensity={0.18} metalness={0.55} roughness={0.26} />
        </mesh>
        <mesh position={[0, -0.22, 0.25]}>
          <torusGeometry args={[0.13, 0.025, 8, 40]} />
          <meshStandardMaterial color="#9b5b88" roughness={0.38} />
        </mesh>
      </group>
    </group>
  );
}

const bubbleLayout: Array<[number, number, number, string]> = [
  [-2.26, 0.84, 0.58, '#fff3f9'],
  [2.26, 0.95, 0.60, '#cc9af1'],
  [-2.35, -0.87, 0.68, '#a97de9'],
  [2.28, -0.82, 0.57, '#fff0fc'],
  [-1.45, 1.18, 0.31, '#eab9ed'],
  [1.48, -1.20, 0.36, '#f2b5dc'],
];

function MessageBubbles({ reducedMotion }: { reducedMotion: boolean }) {
  const group = useRef<Group>(null);
  const { size } = useThree();
  const fit = Math.min(1, (size.width - 18) / 385, (size.height - 18) / 222);
  useFrame(({ clock }) => {
    if (group.current && !reducedMotion) group.current.position.y = Math.sin(clock.elapsedTime * 0.48) * 0.065;
  });
  return (
    <group ref={group} scale={fit}>
      {bubbleLayout.map(([x, y, scale, color], i) => (
        <group key={i} position={[x, y, -0.5]} scale={scale} rotation={[0.08, i % 2 ? -0.25 : 0.2, i % 2 ? -0.12 : 0.15]}>
          <RoundedBox args={[1.22, 0.78, 0.24]} radius={0.17} smoothness={4}>
            <meshPhysicalMaterial color={color} roughness={0.38} clearcoat={0.42} />
          </RoundedBox>
          <mesh position={[0.38, -0.3, 0]} rotation={[0, 0, 0.25]}>
            <coneGeometry args={[0.16, 0.36, 3]} />
            <meshStandardMaterial color={color} roughness={0.44} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Lens({ reducedMotion }: { reducedMotion: boolean }) {
  const group = useRef<Group>(null);
  const glint = useRef<Mesh>(null);
  const { size } = useThree();
  const radius = Math.min(size.width * 0.36, size.height * 0.44, 142) / 85;
  useFrame(({ clock }) => {
    if (group.current && !reducedMotion) group.current.rotation.z = Math.sin(clock.elapsedTime * 0.42) * 0.02;
    if (glint.current && !reducedMotion) glint.current.rotation.z = clock.elapsedTime * 0.08;
  });
  return (
    <group ref={group} scale={radius}>
      <mesh>
        <torusGeometry args={[1, 0.06, 14, 96]} />
        <meshPhysicalMaterial color="#f7cbdc" metalness={0.25} roughness={0.26} clearcoat={0.85} />
      </mesh>
      <mesh ref={glint}>
        <torusGeometry args={[1.09, 0.012, 8, 96, Math.PI * 1.30]} />
        <meshBasicMaterial color="#fcf1d8" />
      </mesh>
    </group>
  );
}

export default function StoryWorld({ scene, envelopeOpened, onEnvelopeClick, reducedMotion }: Props) {
  return (
    <Canvas
      orthographic
      camera={{ position: [0, 0, 10], zoom: 85, near: 0.1, far: 30 }}
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ position: 'absolute', inset: 0, pointerEvents: scene === 0 ? 'auto' : 'none' }}
      aria-label="Объёмный объект сцены"
    >
      <ambientLight intensity={1.7} />
      <directionalLight position={[3, 5, 6]} intensity={3} color="#fff4ff" />
      <pointLight position={[-2.8, 1.2, 4]} intensity={15} distance={9} color={scene === 1 ? '#c29cfa' : '#f2adff'} />
      {scene === 0 && <Envelope opened={envelopeOpened} onClick={onEnvelopeClick} reducedMotion={reducedMotion} />}
      {scene === 1 && <MessageBubbles reducedMotion={reducedMotion} />}
      {scene === 2 && <Lens reducedMotion={reducedMotion} />}
    </Canvas>
  );
}
