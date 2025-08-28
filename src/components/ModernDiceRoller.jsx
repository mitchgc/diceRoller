import React, { useRef, useState, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Text, Environment, ContactShadows } from '@react-three/drei'
import { Physics, RigidBody, CuboidCollider } from '@react-three/rapier'
import { useGesture } from '@use-gesture/react'
import * as THREE from 'three'

// Modern D6 Die Component with Rapier Physics
function Die({ position, rotation, onResult }) {
  const dieRef = useRef()
  const [isSettled, setIsSettled] = useState(false)
  const [faceValue, setFaceValue] = useState(null)

  // Die geometry with rounded edges (modern approach)
  const geometry = useMemo(() => {
    const geo = new THREE.BoxGeometry(1, 1, 1, 10, 10, 10)
    // Apply slight rounding to edges for realistic look
    const vertices = geo.attributes.position.array
    for (let i = 0; i < vertices.length; i += 3) {
      const x = vertices[i]
      const y = vertices[i + 1] 
      const z = vertices[i + 2]
      const factor = 0.95
      vertices[i] = x * factor
      vertices[i + 1] = y * factor
      vertices[i + 2] = z * factor
    }
    return geo
  }, [])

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
        
        // Simple face detection based on rotation
        const faces = [
          { normal: [0, 1, 0], value: 1 },   // top
          { normal: [0, -1, 0], value: 6 },  // bottom  
          { normal: [1, 0, 0], value: 3 },   // right
          { normal: [-1, 0, 0], value: 4 },  // left
          { normal: [0, 0, 1], value: 2 },   // front
          { normal: [0, 0, -1], value: 5 }   // back
        ]
        
        // Find which face is most "up" (closest to Y+ direction)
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
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshStandardMaterial 
          color={isSettled ? "#4ade80" : "#f3f4f6"}
          roughness={0.3}
          metalness={0.1}
        />
      </mesh>
      
      {/* Die faces with numbers */}
      {[1, 2, 3, 4, 5, 6].map((number, index) => {
        const positions = [
          [0, 0.51, 0],    // top (1)
          [0, 0, 0.51],    // front (2) 
          [0.51, 0, 0],    // right (3)
          [-0.51, 0, 0],   // left (4)
          [0, 0, -0.51],   // back (5)
          [0, -0.51, 0]    // bottom (6)
        ]
        const rotations = [
          [0, 0, 0],           // top
          [Math.PI/2, 0, 0],   // front
          [0, 0, Math.PI/2],   // right
          [0, 0, -Math.PI/2],  // left  
          [-Math.PI/2, 0, 0],  // back
          [Math.PI, 0, 0]      // bottom
        ]
        
        return (
          <Text
            key={number}
            position={positions[index]}
            rotation={rotations[index]}
            fontSize={0.3}
            color="#1f2937"
            anchorX="center"
            anchorY="middle"
          >
            {number}
          </Text>
        )
      })}
    </RigidBody>
  )
}

// Physics boundaries (modern approach with Rapier)
function PhysicsGround() {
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
      
      {/* Walls */}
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

// Main Modern Dice Roller Component
export default function ModernDiceRoller() {
  const [dice, setDice] = useState([])
  const [results, setResults] = useState([])
  const [dragStart, setDragStart] = useState(null)
  const canvasRef = useRef()

  // Modern gesture handling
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
        y: 2 + force, // Always throw upward
        z: -my / 100
      }
      
      // Create new die with physics impulse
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
      {/* Modern UI */}
      <div style={{
        position: 'absolute',
        top: 20,
        left: 20,
        zIndex: 10,
        color: 'white',
        fontFamily: 'system-ui'
      }}>
        <h1 style={{ margin: 0, fontSize: '24px', fontWeight: '600' }}>
          Modern Dice Roller
        </h1>
        <p style={{ margin: '8px 0', opacity: 0.8 }}>
          Rapier Physics + React Three Fiber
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

      {/* Results */}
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
          <div style={{ fontSize: '18px', fontWeight: '600' }}>
            Results: {results.join(', ')}
          </div>
          <div style={{ fontSize: '24px', fontWeight: '700', marginTop: '8px' }}>
            Total: {total}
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
          Powered by Rapier Physics Engine
        </p>
      </div>

      {/* 3D Canvas with modern React Three Fiber */}
      <Canvas
        ref={canvasRef}
        {...bind()}
        shadows
        camera={{ position: [0, 10, 10], fov: 50 }}
        style={{ touchAction: 'none' }}
      >
        {/* Modern lighting */}
        <ambientLight intensity={0.4} />
        <directionalLight
          position={[10, 10, 5]}
          intensity={1}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-far={50}
          shadow-camera-left={-20}
          shadow-camera-right={20}
          shadow-camera-top={20}
          shadow-camera-bottom={-20}
        />
        
        {/* Modern environment */}
        <Environment preset="city" />
        
        {/* Physics world with Rapier */}
        <Physics gravity={[0, -20, 0]} debug={false}>
          <PhysicsGround />
          
          {/* Render dice */}
          {dice.map((die) => (
            <Die
              key={die.id}
              position={die.position}
              rotation={die.rotation}
              onResult={handleDieResult}
            />
          ))}
        </Physics>
        
        {/* Modern contact shadows */}
        <ContactShadows 
          position={[0, -1.99, 0]} 
          opacity={0.5} 
          scale={20} 
          blur={2} 
          far={4}
        />
        
        {/* Camera controls */}
        <OrbitControls 
          enablePan={false} 
          minDistance={8} 
          maxDistance={25}
          maxPolarAngle={Math.PI / 2}
        />
      </Canvas>
    </div>
  )
}