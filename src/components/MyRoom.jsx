import React, { useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Box, Cylinder, Sphere } from '@react-three/drei';
import { updateProfile } from '../lib/supabaseClient';
import { FURNITURE_ITEMS } from './Shop';
import { playClick, playCoin } from '../lib/sounds';

// Simple 3D representations of the furniture
const FurnitureModel = ({ itemId }) => {
  switch(itemId) {
    case 'furn_bed': 
      return (
        <group>
          <Box args={[2, 0.5, 4]} position={[0, 0.25, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#3498db" />
          </Box>
          <Box args={[1.8, 0.3, 0.8]} position={[0, 0.6, -1.4]} castShadow>
            <meshStandardMaterial color="#ecf0f1" />
          </Box>
        </group>
      );
    case 'furn_desk': 
      return (
        <group>
          <Box args={[3, 0.1, 1.5]} position={[0, 1.4, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#e67e22" />
          </Box>
          <Cylinder args={[0.1, 0.1, 1.4]} position={[-1.4, 0.7, -0.6]} castShadow><meshStandardMaterial color="#7f8c8d" /></Cylinder>
          <Cylinder args={[0.1, 0.1, 1.4]} position={[1.4, 0.7, -0.6]} castShadow><meshStandardMaterial color="#7f8c8d" /></Cylinder>
          <Cylinder args={[0.1, 0.1, 1.4]} position={[-1.4, 0.7, 0.6]} castShadow><meshStandardMaterial color="#7f8c8d" /></Cylinder>
          <Cylinder args={[0.1, 0.1, 1.4]} position={[1.4, 0.7, 0.6]} castShadow><meshStandardMaterial color="#7f8c8d" /></Cylinder>
        </group>
      );
    case 'furn_plant': 
      return (
        <group>
          <Cylinder args={[0.4, 0.3, 0.8]} position={[0, 0.4, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#c0392b" />
          </Cylinder>
          <Sphere args={[0.6]} position={[0, 1.2, 0]} castShadow>
            <meshStandardMaterial color="#2ecc71" roughness={0.8} />
          </Sphere>
          <Sphere args={[0.4]} position={[0.3, 1.5, 0.2]} castShadow>
            <meshStandardMaterial color="#27ae60" roughness={0.8} />
          </Sphere>
          <Sphere args={[0.5]} position={[-0.3, 1.4, -0.2]} castShadow>
            <meshStandardMaterial color="#2ecc71" roughness={0.8} />
          </Sphere>
        </group>
      );
    case 'furn_teddy': 
      return (
        <group>
          {/* Body */}
          <Sphere args={[0.6]} position={[0, 0.6, 0]} castShadow><meshStandardMaterial color="#8e44ad" /></Sphere>
          {/* Head */}
          <Sphere args={[0.5]} position={[0, 1.5, 0]} castShadow><meshStandardMaterial color="#8e44ad" /></Sphere>
          {/* Ears */}
          <Sphere args={[0.2]} position={[-0.4, 1.8, 0]} castShadow><meshStandardMaterial color="#9b59b6" /></Sphere>
          <Sphere args={[0.2]} position={[0.4, 1.8, 0]} castShadow><meshStandardMaterial color="#9b59b6" /></Sphere>
        </group>
      );
    case 'furn_sofa': 
      return (
        <group>
          {/* Base */}
          <Box args={[4, 0.6, 2]} position={[0, 0.3, 0]} castShadow receiveShadow><meshStandardMaterial color="#e74c3c" /></Box>
          {/* Back */}
          <Box args={[4, 1.2, 0.6]} position={[0, 1.2, -0.7]} castShadow><meshStandardMaterial color="#e74c3c" /></Box>
          {/* Arms */}
          <Box args={[0.6, 1, 2]} position={[-1.7, 0.8, 0]} castShadow><meshStandardMaterial color="#c0392b" /></Box>
          <Box args={[0.6, 1, 2]} position={[1.7, 0.8, 0]} castShadow><meshStandardMaterial color="#c0392b" /></Box>
        </group>
      );
    default: 
      return <Box args={[1,1,1]} position={[0,0.5,0]}><meshStandardMaterial color="gray" /></Box>;
  }
}

export default function MyRoom({ profile, viewProfile, isOwner, onUpdateProfile, onBack }) {
  // If viewProfile is provided, we view someone else's room. Otherwise our own.
  const targetProfile = viewProfile || profile;
  const layout = targetProfile.roomlayout || [];
  
  const [selectedId, setSelectedId] = useState(null);
  const [localLayout, setLocalLayout] = useState(layout);
  const [saving, setSaving] = useState(false);

  // Inventar des Besitzers (nur Möbel)
  const ownedFurnitureIds = targetProfile.inventory?.filter(id => id.startsWith('furn_')) || [];
  const ownedFurniture = FURNITURE_ITEMS.filter(item => ownedFurnitureIds.includes(item.id));

  const handleAddFurniture = (itemId) => {
    if (!isOwner) return;
    playClick();
    const newItem = {
      id: crypto.randomUUID(),
      itemId: itemId,
      position: [0, 0, 0], // Center
      rotation: [0, 0, 0]
    };
    const newLayout = [...localLayout, newItem];
    setLocalLayout(newLayout);
    setSelectedId(newItem.id);
  };

  const handleMove = (dx, dz) => {
    if (!isOwner || !selectedId) return;
    setLocalLayout(prev => prev.map(item => {
      if (item.id === selectedId) {
        return { ...item, position: [item.position[0] + dx, item.position[1], item.position[2] + dz] };
      }
      return item;
    }));
  };

  const handleRotate = () => {
    if (!isOwner || !selectedId) return;
    setLocalLayout(prev => prev.map(item => {
      if (item.id === selectedId) {
        return { ...item, rotation: [item.rotation[0], item.rotation[1] + Math.PI / 2, item.rotation[2]] };
      }
      return item;
    }));
  };

  const handleRemove = () => {
    if (!isOwner || !selectedId) return;
    setLocalLayout(prev => prev.filter(item => item.id !== selectedId));
    setSelectedId(null);
  };

  const handleSave = async () => {
    if (!isOwner) return;
    setSaving(true);
    const synced = await updateProfile(profile.id, { roomlayout: localLayout });
    if (synced) {
      playCoin();
      if (onUpdateProfile) onUpdateProfile(synced);
    }
    setSaving(false);
  };

  return (
    <div className="app-container" style={{ padding: 0, overflow: 'hidden' }}>
      
      {/* HEADER */}
      <div style={{ position: 'absolute', top: 20, left: 20, right: 20, zIndex: 10, display: 'flex', justifyContent: 'space-between', pointerEvents: 'none' }}>
        <div className="glass-panel" style={{ pointerEvents: 'auto', padding: '16px' }}>
          <h2 style={{ margin: 0 }}>{isOwner ? "🏠 Mein Zimmer" : `🏠 Zimmer von ${targetProfile.name}`}</h2>
          <button className="btn-primary" style={{ marginTop: '16px', background: 'var(--color-secondary)' }} onClick={onBack}>Zurück</button>
        </div>

        {isOwner && (
          <div className="glass-panel" style={{ pointerEvents: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <button className="btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? "Speichere..." : "💾 Speichern"}
            </button>
            {JSON.stringify(layout) !== JSON.stringify(localLayout) && (
              <span style={{ fontSize: '0.8rem', color: '#e74c3c', textAlign: 'center' }}>Ungespeicherte Änderungen!</span>
            )}
          </div>
        )}
      </div>

      {/* 3D SCENE */}
      <div style={{ width: '100vw', height: '100vh', background: '#2c3e50' }}>
        <Canvas shadows camera={{ position: [8, 8, 8], fov: 45 }}>
          <ambientLight intensity={0.6} />
          <directionalLight position={[10, 15, 10]} castShadow intensity={1.5} shadow-mapSize={[2048, 2048]} />
          
          <Suspense fallback={null}>
            <group position={[0, -1, 0]}>
              {/* Floor */}
              <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <planeGeometry args={[10, 10]} />
                <meshStandardMaterial color="#bdc3c7" />
              </mesh>
              {/* Walls */}
              <mesh position={[0, 2.5, -5]} receiveShadow>
                <planeGeometry args={[10, 5]} />
                <meshStandardMaterial color="#ecf0f1" />
              </mesh>
              <mesh position={[-5, 2.5, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
                <planeGeometry args={[10, 5]} />
                <meshStandardMaterial color="#ecf0f1" />
              </mesh>

              {/* Grid Lines for visual help */}
              <gridHelper args={[10, 10, '#95a5a6', '#7f8c8d']} position={[0, 0.01, 0]} />

              {/* Furniture */}
              {localLayout.map(item => (
                <group 
                  key={item.id} 
                  position={item.position} 
                  rotation={item.rotation}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (isOwner) setSelectedId(item.id);
                  }}
                >
                  <FurnitureModel itemId={item.itemId} />
                  {/* Selection Highlight */}
                  {selectedId === item.id && (
                    <mesh position={[0, 0.1, 0]} rotation={[-Math.PI/2, 0, 0]}>
                      <ringGeometry args={[1.5, 1.7, 32]} />
                      <meshBasicMaterial color="#f1c40f" />
                    </mesh>
                  )}
                </group>
              ))}
            </group>
          </Suspense>

          <OrbitControls 
            enablePan={false} 
            maxPolarAngle={Math.PI / 2.1} 
            minPolarAngle={Math.PI / 6} 
            minDistance={5} 
            maxDistance={25} 
          />
        </Canvas>
      </div>

      {/* CONTROLS (Only for owner) */}
      {isOwner && (
        <div className="glass-panel" style={{ position: 'absolute', bottom: 20, left: '50%', transform: 'translateX(-50%)', zIndex: 10, display: 'flex', gap: '24px', alignItems: 'center' }}>
          
          {/* Add Menu */}
          <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', padding: '8px' }}>
            {ownedFurniture.length === 0 && <span style={{ color: 'var(--color-text-muted)' }}>Keine Möbel im Inventar. Gehe in den Shop!</span>}
            {ownedFurniture.map(furn => (
              <button 
                key={furn.id} 
                onClick={() => handleAddFurniture(furn.id)}
                style={{ background: 'white', border: 'none', borderRadius: '8px', padding: '8px 16px', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
              >
                <span style={{ fontSize: '2rem' }}>{furn.icon}</span>
                <span style={{ fontSize: '0.8rem' }}>Einfügen</span>
              </button>
            ))}
          </div>

          {/* Edit Controls */}
          {selectedId && (
            <div style={{ display: 'flex', gap: '8px', borderLeft: '2px solid var(--color-border)', paddingLeft: '24px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '4px' }}>
                <div />
                <button onClick={() => handleMove(0, -1)} style={controlBtnStyle}>⬆️</button>
                <div />
                <button onClick={() => handleMove(-1, 0)} style={controlBtnStyle}>⬅️</button>
                <button onClick={() => handleMove(0, 1)} style={controlBtnStyle}>⬇️</button>
                <button onClick={() => handleMove(1, 0)} style={controlBtnStyle}>➡️</button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginLeft: '16px' }}>
                <button onClick={handleRotate} style={{ ...controlBtnStyle, background: '#3498db', color: 'white' }}>🔄 Drehen</button>
                <button onClick={handleRemove} style={{ ...controlBtnStyle, background: '#e74c3c', color: 'white' }}>❌ Entfernen</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const controlBtnStyle = {
  background: 'white', border: '1px solid #ccc', borderRadius: '4px', padding: '8px', cursor: 'pointer', fontWeight: 'bold'
};
