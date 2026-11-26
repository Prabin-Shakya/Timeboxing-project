import { Canvas, useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Mesh } from 'three'

function FloatingForms() {
  const knot = useRef<Mesh>(null)
  const mint = useRef<Mesh>(null)
  const coral = useRef<Mesh>(null)

  useFrame(({ clock }) => {
    const time = clock.getElapsedTime()
    if (knot.current) {
      knot.current.rotation.y = time * 0.18
      knot.current.rotation.x = 0.42 + Math.sin(time * 0.35) * 0.08
      knot.current.position.y = Math.sin(time * 0.7) * 0.08
    }
    if (mint.current) {
      mint.current.rotation.y = time * 0.45
      mint.current.position.y = 0.9 + Math.sin(time * 0.9) * 0.12
    }
    if (coral.current) coral.current.rotation.x = time * 0.3
  })

  return (
    <>
      <ambientLight intensity={1.5} />
      <pointLight position={[4, 3, 5]} intensity={3} color="#ac8bff" />
      <pointLight position={[-3, -2, 4]} intensity={2} color="#4ad7cb" />
      <mesh ref={knot} rotation={[0.5, 0.3, 0.2]}>
        <torusKnotGeometry args={[1.15, 0.28, 140, 18, 2, 3]} />
        <meshStandardMaterial color="#8f79f4" metalness={0.75} roughness={0.22} emissive="#2e246b" emissiveIntensity={0.45} />
      </mesh>
      <mesh ref={mint} position={[1.45, 0.9, 0.35]} rotation={[0.45, 0.55, 0.2]} scale={0.34}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#53d6c3" metalness={0.65} roughness={0.24} />
      </mesh>
      <mesh ref={coral} position={[-1.45, -0.65, 0.5]} rotation={[0.3, 0.2, 0.6]} scale={0.23}>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#ffad8b" metalness={0.45} roughness={0.3} />
      </mesh>
    </>
  )
}

function ThreeAccent() {
  return (
    <Canvas camera={{ position: [0, 0, 7], fov: 36 }} dpr={[1, 1.35]} gl={{ alpha: true, antialias: true }}>
      <FloatingForms />
    </Canvas>
  )
}

export default ThreeAccent
