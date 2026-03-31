import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";

function buildNetwork() {
  const layers = [4, 6, 8, 6, 4, 3];
  const layerSpacing = 2.2;
  const nodes: [number, number, number][] = [];
  const edges: [number, number][] = [];

  layers.forEach((count, li) => {
    const x = (li - (layers.length - 1) / 2) * layerSpacing;
    for (let ni = 0; ni < count; ni++) {
      const y = (ni - (count - 1) / 2) * 1.1;
      const z = (Math.random() - 0.5) * 1.5;
      nodes.push([x, y, z]);
    }
  });

  let offset = 0;
  for (let li = 0; li < layers.length - 1; li++) {
    const nextOffset = offset + layers[li];
    for (let a = 0; a < layers[li]; a++) {
      for (let b = 0; b < layers[li + 1]; b++) {
        if (Math.random() < 0.5) {
          edges.push([offset + a, nextOffset + b]);
        }
      }
    }
    offset = nextOffset;
  }

  return { nodes, edges };
}

function Nodes({ positions }: { positions: [number, number, number][] }) {
  return (
    <>
      {positions.map((pos, i) => (
        <group key={i} position={pos}>
          {/* Core */}
          <mesh>
            <sphereGeometry args={[0.08, 16, 16]} />
            <meshStandardMaterial
              color="white"
              emissive="white"
              emissiveIntensity={0.8}
              transparent
              opacity={0.9}
            />
          </mesh>
          {/* Glow */}
          <mesh>
            <sphereGeometry args={[0.15, 16, 16]} />
            <meshStandardMaterial
              color="white"
              transparent
              opacity={0.08}
            />
          </mesh>
        </group>
      ))}
    </>
  );
}

function Edges({
  nodes,
  edges,
}: {
  nodes: [number, number, number][];
  edges: [number, number][];
}) {
  const linePositions = useMemo(() => {
    const arr: number[] = [];
    for (const [a, b] of edges) {
      arr.push(...nodes[a], ...nodes[b]);
    }
    return new Float32Array(arr);
  }, [nodes, edges]);

  return (
    <lineSegments>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[linePositions, 3]}
        />
      </bufferGeometry>
      <lineBasicMaterial color="white" transparent opacity={0.12} />
    </lineSegments>
  );
}

function SignalPulses({
  nodes,
  edges,
}: {
  nodes: [number, number, number][];
  edges: [number, number][];
}) {
  const count = 14;
  const meshRef = useRef<THREE.InstancedMesh>(null!);
  const matrix = useMemo(() => new THREE.Matrix4(), []);

  const signalEdges = useMemo(
    () => Array.from({ length: count }, () => Math.floor(Math.random() * edges.length)),
    [edges.length],
  );

  const progress = useMemo(
    () => Array.from({ length: count }, () => Math.random()),
    [],
  );
  const speeds = useMemo(
    () => Array.from({ length: count }, () => 0.12 + Math.random() * 0.2),
    [],
  );

  useFrame((_, delta) => {
    if (!meshRef.current) return;

    for (let i = 0; i < count; i++) {
      progress[i] = (progress[i] + delta * speeds[i]) % 1;
      const [a, b] = edges[signalEdges[i]];
      const t = progress[i];
      const x = nodes[a][0] + (nodes[b][0] - nodes[a][0]) * t;
      const y = nodes[a][1] + (nodes[b][1] - nodes[a][1]) * t;
      const z = nodes[a][2] + (nodes[b][2] - nodes[a][2]) * t;

      matrix.makeTranslation(x, y, z);
      meshRef.current.setMatrixAt(i, matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.04, 8, 8]} />
      <meshStandardMaterial
        color="white"
        emissive="white"
        emissiveIntensity={3}
        transparent
        opacity={0.95}
      />
    </instancedMesh>
  );
}

function Scene() {
  const { nodes, edges } = useMemo(() => buildNetwork(), []);
  const groupRef = useRef<THREE.Group>(null!);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.06;
    }
  });

  return (
    <group ref={groupRef}>
      <Edges nodes={nodes} edges={edges} />
      <Nodes positions={nodes} />
      <SignalPulses nodes={nodes} edges={edges} />
    </group>
  );
}

export function NeuralNetwork3D() {
  return (
    <div className="h-[320px] w-full cursor-grab active:cursor-grabbing">
      <Canvas
        camera={{ position: [0, 0, 9], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: "transparent" }}
      >
        <ambientLight intensity={0.4} />
        <pointLight position={[5, 5, 5]} intensity={0.6} />
        <pointLight position={[-5, -3, 3]} intensity={0.3} />
        <Scene />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate={false}
          rotateSpeed={0.5}
        />
      </Canvas>
    </div>
  );
}
