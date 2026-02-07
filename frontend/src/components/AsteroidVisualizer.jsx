import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Stars, OrbitControls, Float, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';

function Earth() {
    const earthRef = useRef();
    useFrame((state, delta) => {
        earthRef.current.rotation.y += delta * 0.1;
    });

    return (
        <mesh ref={earthRef}>
            <sphereGeometry args={[1.5, 64, 64]} />
            <meshStandardMaterial
                color="#1d4ed8"
                emissive="#1e3a8a"
                emissiveIntensity={0.5}
                wireframe
            />
        </mesh>
    );
}

function Asteroid({ position }) {
    const asteroidRef = useRef();
    useFrame((state, delta) => {
        asteroidRef.current.rotation.x += delta * 0.5;
        asteroidRef.current.rotation.z += delta * 0.3;
    });

    return (
        <Float speed={2} rotationIntensity={2} floatIntensity={2}>
            <mesh ref={asteroidRef} position={position}>
                <dodecahedronGeometry args={[0.3, 0]} />
                <meshStandardMaterial color="#94a3b8" roughness={0.8} />
            </mesh>
        </Float>
    );
}

export default function AsteroidVisualizer({ missDistanceKm = 5000000, diameterM = 100 }) {
    // Normalize distances for visualization
    // Moon is ~384,000 km. If we say Earth is 1.5 units, then 1 unit ~ 4000 km (scaled down massively)
    // Let's just use a relative scale for visual appeal.
    const distanceScale = Math.min(Math.max(missDistanceKm / 1000000, 3), 8);

    return (
        <div className="h-[400px] w-full bg-slate-900 rounded-3xl overflow-hidden border border-slate-800">
            <Canvas shadows>
                <PerspectiveCamera makeDefault position={[0, 5, 12]} />
                <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
                <ambientLight intensity={0.5} />
                <pointLight position={[10, 10, 10]} intensity={1.5} />
                <spotLight position={[-10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />

                <Earth />
                <Asteroid position={[distanceScale, 0, 0]} />

                {/* Orbit Path */}
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                    <ringGeometry args={[distanceScale - 0.01, distanceScale + 0.01, 64]} />
                    <meshBasicMaterial color="#312e81" transparent opacity={0.3} />
                </mesh>

                <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.5} />
            </Canvas>

            <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end pointer-events-none">
                <div className="bg-slate-950/80 backdrop-blur p-4 rounded-xl border border-slate-800">
                    <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-1 font-bold">Relative Distance</p>
                    <p className="text-xl font-mono text-blue-400 font-bold tracking-tighter">{(missDistanceKm / 384400).toFixed(2)} <span className="text-xs text-slate-600">LUNAR DISTANCES</span></p>
                </div>
            </div>
        </div>
    );
}
