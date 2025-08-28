import React, { useRef, useState, useMemo, useEffect } from 'react'
import { Canvas, useFrame, useThree, extend } from '@react-three/fiber'
import { Physics, RigidBody, CuboidCollider } from '@react-three/rapier'
import { useGesture } from '@use-gesture/react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

// Extend R3F with OrbitControls
extend({ OrbitControls })

// Pure Three.js Camera Controls Component
function CameraControls() {
  const { camera, gl } = useThree()
  const controlsRef = useRef()

  useEffect(() => {
    const controls = new OrbitControls(camera, gl.domElement)
    controls.enablePan = false
    controls.minDistance = 8
    controls.maxDistance = 25
    controls.maxPolarAngle = Math.PI / 2
    controlsRef.current = controls
    
    return () => controls.dispose()
  }, [camera, gl])

  useFrame(() => controlsRef.current?.update())
  
  return null
}

// Pure Three.js Text Component (using HTML overlay instead of 3D text)
function DieNumber({ position, rotation, number, color = "#1f2937" }) {
  return null // We'll use simpler approach with colored faces instead of text
}

// Ultra-Light D6 Die Component
function UltraLightDie({ position, rotation, onResult }) {
  const dieRef = useRef()
  const [isSettled, setIsSettled] = useState(false)
  const [faceValue, setFaceValue] = useState(null)

  // Optimized die geometry with face colors instead of text
  const geometry = useMemo(() => new THREE.BoxGeometry(1, 1, 1), [])
  
  // Face materials with different colors for each number
  const materials = useMemo(() => [
    new THREE.MeshStandardMaterial({ color: '#ef4444' }), // 1 - red
    new THREE.MeshStandardMaterial({ color: '#f97316' }), // 2 - orange  
    new THREE.MeshStandardMaterial({ color: '#eab308' }), // 3 - yellow
    new THREE.MeshStandardMaterial({ color: '#22c55e' }), // 4 - green
    new THREE.MeshStandardMaterial({ color: '#3b82f6' }), // 5 - blue
    new THREE.MeshStandardMaterial({ color: '#8b5cf6' }), // 6 - purple
  ], [])

  // Check if die has settled and determine face value
  useFrame(() => {
    if (dieRef.current && !isSettled) {
      const velocity = dieRef.current.linvel()
      const angularVelocity = dieRef.current.angvel()
      
      // Check if die is settled (very low velocities)
      if (
        Math.abs(velocity.x) < 0.1 && 
        Math.abs(velocity.y) < 0.1 && 
        Math.abs(velocity.z) < 0.1 &&
        Math.abs(angularVelocity.x) < 0.1 && 
        Math.abs(angularVelocity.y) < 0.1 && 
        Math.abs(angularVelocity.z) < 0.1
      ) {
        // Get die rotation to determine which face is up
        const rotation = dieRef.current.rotation()
        const euler = new THREE.Euler().setFromQuaternion(
          new THREE.Quaternion(rotation.x, rotation.y, rotation.z, rotation.w)
        )
        
        // Face detection based on rotation - simplified approach
        const faces = [
          { normal: [0, 1, 0], value: 1 },   // top (red)
          { normal: [0, -1, 0], value: 6 },  // bottom (purple)
          { normal: [1, 0, 0], value: 3 },   // right (yellow)
          { normal: [-1, 0, 0], value: 4 },  // left (green)
          { normal: [0, 0, 1], value: 2 },   // front (orange)
          { normal: [0, 0, -1], value: 5 }   // back (blue)
        ]
        
        // Find which face is most "up"
        let maxDot = -1
        let topFace = 1
        
        faces.forEach(face => {
          const normal = new THREE.Vector3(...face.normal)
          normal.applyEuler(euler)
          const dot = normal.dot(new THREE.Vector3(0, 1, 0))
          if (dot > maxDot) {
            maxDot = dot
            topFace = face.value
          }
        })
        
        setFaceValue(topFace)
        setIsSettled(true)
        onResult && onResult(topFace)
      }
    }
  })

  return (
    <RigidBody
      ref={dieRef}
      position={position}
      rotation={rotation}
      mass={1}
      restitution={0.3}
      friction={0.8}
      angularDamping={0.5}
      linearDamping={0.2}
    >
      <mesh geometry={geometry} material={materials} castShadow receiveShadow />
    </RigidBody>
  )
}

// Pure Physics Boundaries (no Drei dependencies)
function PhysicsBoundaries() {
  return (
    <>
      {/* Ground */}
      <RigidBody type="fixed" position={[0, -2, 0]}>
        <CuboidCollider args={[10, 1, 10]} />
        <mesh position={[0, 1, 0]} receiveShadow>
          <boxGeometry args={[20, 2, 20]} />
          <meshStandardMaterial color="#374151" transparent opacity={0.3} />
        </mesh>
      </RigidBody>
      
      {/* Walls - invisible colliders only */}
      <RigidBody type="fixed" position={[10, 0, 0]}>
        <CuboidCollider args={[1, 5, 10]} />
      </RigidBody>
      <RigidBody type="fixed" position={[-10, 0, 0]}>
        <CuboidCollider args={[1, 5, 10]} />
      </RigidBody>
      <RigidBody type="fixed" position={[0, 0, 10]}>
        <CuboidCollider args={[10, 5, 1]} />
      </RigidBody>
      <RigidBody type="fixed" position={[0, 0, -10]}>
        <CuboidCollider args={[10, 5, 1]} />
      </RigidBody>
    </>
  )
}

// Manual Shadow Component (replacing Drei ContactShadows)
function SimpleShadows() {
  return (
    <mesh position={[0, -1.99, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[20, 20]} />
      <shadowMaterial transparent opacity={0.3} />
    </mesh>
  )
}

// Main Ultra-Light Dice Roller Component
export default function UltraLightDiceRoller() {
  const [dice, setDice] = useState([])
  const [results, setResults] = useState([])
  const [dragStart, setDragStart] = useState(null)
  const canvasRef = useRef()

  // Modern gesture handling (no Drei dependencies)
  const bind = useGesture({
    onDragStart: ({ event }) => {
      const rect = event.target.getBoundingClientRect()
      setDragStart({
        x: event.clientX - rect.left,
        y: event.clientY - rect.top
      })
    },
    onDragEnd: ({ movement: [mx, my], velocity: [vx, vy] }) => {
      if (!dragStart) return
      
      // Calculate throw parameters
      const force = Math.min(Math.sqrt(mx * mx + my * my) / 100, 5)
      const direction = {
        x: mx / 100,
        y: 2 + force,
        z: -my / 100
      }
      
      // Create new die
      const newDie = {
        id: Date.now(),
        position: [dragStart.x / 50 - 5, 5, dragStart.y / 50 - 5],
        rotation: [Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI],
        impulse: direction
      }
      
      setDice(prev => [...prev, newDie])
      setDragStart(null)
    }
  })

  const handleDieResult = (value) => {
    setResults(prev => [...prev, value])
  }

  const clearDice = () => {
    setDice([])
    setResults([])
  }

  const total = results.reduce((sum, val) => sum + val, 0)

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#0f172a' }}>
      {/* Ultra-minimal UI */}
      <div style={{
        position: 'absolute',
        top: 20,
        left: 20,
        zIndex: 10,
        color: 'white',
        fontFamily: 'system-ui'
      }}>
        <h1 style={{ margin: 0, fontSize: '24px', fontWeight: '600' }}>
          Ultra-Light Dice Roller
        </h1>
        <p style={{ margin: '8px 0', opacity: 0.8 }}>
          Pure R3F + Rapier 0.18.2 (No Drei!)
        </p>
        <button
          onClick={clearDice}
          style={{
            padding: '8px 16px',
            background: '#ef4444',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '500'
          }}
        >
          Clear Dice
        </button>
      </div>

      {/* Results with color-coded legend */}
      {results.length > 0 && (
        <div style={{
          position: 'absolute',
          bottom: 20,
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'rgba(0,0,0,0.8)',
          color: 'white',
          padding: '16px 24px',
          borderRadius: '12px',
          textAlign: 'center',
          zIndex: 10
        }}>
          <div style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>
            Results: {results.join(', ')}
          </div>
          <div style={{ fontSize: '24px', fontWeight: '700', marginBottom: '8px' }}>
            Total: {total}
          </div>
          <div style={{ fontSize: '12px', opacity: 0.7 }}>
            🔴1 🟠2 🟡3 🟢4 🔵5 🟣6
          </div>
        </div>
      )}

      {/* Instructions */}
      <div style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        color: 'rgba(255,255,255,0.6)',
        textAlign: 'center',
        pointerEvents: 'none',
        zIndex: 5
      }}>
        <h2 style={{ fontSize: '32px', margin: 0 }}>🎲</h2>
        <p style={{ fontSize: '18px', margin: '8px 0' }}>
          Drag anywhere to throw dice
        </p>
        <p style={{ fontSize: '14px', margin: 0 }}>
          Color-coded faces • No Drei • Pure R3F
        </p>
      </div>

      {/* Pure React Three Fiber Canvas */}
      <Canvas
        ref={canvasRef}
        {...bind()}
        shadows
        camera={{ position: [0, 10, 10], fov: 50 }}
        style={{ touchAction: 'none' }}
      >
        {/* Pure Three.js lighting */}
        <ambientLight intensity={0.4} />
        <directionalLight
          position={[10, 10, 5]}
          intensity={1}
          castShadow
          shadow-mapSize={[2048, 2048]}
        />
        
        {/* Pure Rapier Physics */}
        <Physics gravity={[0, -20, 0]}>
          <PhysicsBoundaries />
          
          {/* Render dice */}
          {dice.map((die) => (
            <UltraLightDie
              key={die.id}
              position={die.position}
              rotation={die.rotation}
              onResult={handleDieResult}
            />
          ))}
        </Physics>
        
        {/* Simple manual shadows */}
        <SimpleShadows />
        
        {/* Pure Three.js camera controls */}
        <CameraControls />
      </Canvas>
    </div>
  )
}