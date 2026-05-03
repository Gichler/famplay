import React, { useState, useRef, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Cylinder, Sphere, Text } from '@react-three/drei';
import { TRACK_COORDS, HOME_COORDS, BASE_COORDS, LUDO_COLOR_HEX, ENTRY_POINTS } from '../lib/ludoLogic';
import { playClick, playWin } from '../lib/sounds';
import confetti from 'canvas-confetti';

const to3D = (x, y) => [x - 5, 0, y - 5];

function Pawn({ position, color, avatar, onClick, isSelectable }) {
  const meshRef = useRef();
  
  useFrame((state) => {
    if (isSelectable) {
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 5) * 0.2 + 0.2;
    } else {
      meshRef.current.position.y = position[1];
    }
  });

  return (
    <group ref={meshRef} position={position} onClick={onClick}>
      <Cylinder args={[0.3, 0.4, 1, 16]} position={[0, 0.5, 0]} castShadow>
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.1} />
      </Cylinder>
      <Sphere args={[0.35, 16, 16]} position={[0, 1.15, 0]} castShadow>
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.1} />
      </Sphere>
      {isSelectable && (
        <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
           <ringGeometry args={[0.5, 0.6, 32]} />
           <meshBasicMaterial color="white" />
        </mesh>
      )}
      <Text position={[0, 1.8, 0]} fontSize={0.5} outlineWidth={0.05} outlineColor="black">
        {avatar}
      </Text>
    </group>
  );
}

function Board3D({ ludoState, myColor, handlePieceClick, players }) {
  const baseColors = ['red', 'blue', 'yellow', 'green'];
  const baseCenters = { red: [1.5, 1.5], blue: [8.5, 1.5], yellow: [8.5, 8.5], green: [1.5, 8.5] };

  return (
    <group>
      <mesh position={[0, -0.2, 0]} receiveShadow>
        <boxGeometry args={[12, 0.2, 12]} />
        <meshStandardMaterial color="#f0f0f0" />
      </mesh>

      {baseColors.map(color => (
        <mesh key={`base-${color}`} position={[baseCenters[color][0] - 5, -0.05, baseCenters[color][1] - 5]} receiveShadow>
          <boxGeometry args={[3.5, 0.15, 3.5]} />
          <meshStandardMaterial color={LUDO_COLOR_HEX[color]} opacity={0.3} transparent />
        </mesh>
      ))}

      {TRACK_COORDS.map((coord, i) => {
        let color = '#ffffff';
        if (i === ENTRY_POINTS.red) color = LUDO_COLOR_HEX.red;
        if (i === ENTRY_POINTS.blue) color = LUDO_COLOR_HEX.blue;
        if (i === ENTRY_POINTS.yellow) color = LUDO_COLOR_HEX.yellow;
        if (i === ENTRY_POINTS.green) color = LUDO_COLOR_HEX.green;

        const [x, y, z] = to3D(coord[0], coord[1]);
        return (
          <mesh key={`t-${i}`} position={[x, 0, z]} receiveShadow>
            <boxGeometry args={[0.9, 0.1, 0.9]} />
            <meshStandardMaterial color={color} />
          </mesh>
        );
      })}

      {Object.keys(HOME_COORDS).map(color => 
        HOME_COORDS[color].map((coord, i) => {
          const [x, y, z] = to3D(coord[0], coord[1]);
          return (
            <mesh key={`h-${color}-${i}`} position={[x, 0, z]} receiveShadow>
              <boxGeometry args={[0.9, 0.1, 0.9]} />
              <meshStandardMaterial color={LUDO_COLOR_HEX[color]} />
            </mesh>
          );
        })
      )}

      {ludoState.pieces.map(piece => {
        let cx = 0, cy = 0;
        if (piece.positionType === 'base') {
          [cx, cy] = BASE_COORDS[piece.color][piece.positionIndex];
        } else if (piece.positionType === 'track') {
          [cx, cy] = TRACK_COORDS[piece.positionIndex];
        } else if (piece.positionType === 'home') {
          [cx, cy] = HOME_COORDS[piece.color][piece.positionIndex];
        }
        const [x, y, z] = to3D(cx, cy);

        const ownerId = ludoState.colorsAssigned.find(c => c.color === piece.color)?.playerId;
        const avatar = players.find(p => p.id === ownerId)?.avatar || '';

        return (
          <Pawn 
            key={piece.id}
            position={[x, 0.1, z]}
            color={LUDO_COLOR_HEX[piece.color]}
            avatar={avatar}
            onClick={(e) => { e.stopPropagation(); handlePieceClick(piece); }}
            isSelectable={piece.color === myColor && ludoState.turnPhase === 'move'}
          />
        );
      })}
    </group>
  );
}

import { checkAchievement } from '../lib/achievements';

export default function LudoGame({ room, updateRoomState, myProfile, onGoHome, onUpdateProfile }) {
  const [diceAnim, setDiceAnim] = useState(false);

  useEffect(() => {
    if (myProfile && room && room.status === 'playing') {
      checkAchievement(myProfile, 'board_master').then(p => {
        if (p && onUpdateProfile) onUpdateProfile(p);
      });
    }
  }, [room?.status, myProfile, onUpdateProfile]);

  if (!room || room.status === 'waiting' || !room.ludoState) {
    return (
      <div className="app-container" style={{ justifyContent: 'center' }}>
        <h2>Warte auf Mitspieler...</h2>
      </div>
    );
  }

  const ludo = room.ludoState;
  const isMyTurn = room.players[room.currentPlayerIndex]?.id === myProfile.id;
  const myColorObj = ludo.colorsAssigned.find(c => c.playerId === myProfile.id);
  const myColor = myColorObj ? myColorObj.color : null;
  const activeColor = ludo.colorsAssigned.find(c => c.playerId === room.players[room.currentPlayerIndex]?.id)?.color;

  const handleRollDice = () => {
    if (!isMyTurn || ludo.turnPhase !== 'roll') return;
    playClick();
    setDiceAnim(true);
    
    setTimeout(() => {
      setDiceAnim(false);
      const val = Math.floor(Math.random() * 6) + 1;
      
      const newState = { ...room };
      newState.ludoState = { ...ludo, diceValue: val, turnPhase: 'move' };
      
      const myPieces = ludo.pieces.filter(p => p.color === myColor);
      const allInBase = myPieces.every(p => p.positionType === 'base');
      
      if (allInBase && val !== 6) {
         newState.ludoState.turnPhase = 'roll';
         newState.ludoState.diceValue = null;
         newState.currentPlayerIndex = (newState.currentPlayerIndex + 1) % newState.players.length;
      }
      
      updateRoomState(newState);
    }, 500);
  };

  const handlePieceClick = (piece) => {
    if (!isMyTurn || ludo.turnPhase !== 'move' || piece.color !== myColor) return;
    
    let newPieces = JSON.parse(JSON.stringify(ludo.pieces));
    let movedPiece = newPieces.find(p => p.id === piece.id);
    let validMove = false;

    if (movedPiece.positionType === 'base') {
      if (ludo.diceValue === 6) {
        movedPiece.positionType = 'track';
        movedPiece.positionIndex = ENTRY_POINTS[myColor];
        validMove = true;
      }
    } else if (movedPiece.positionType === 'track') {
      movedPiece.positionIndex = (movedPiece.positionIndex + ludo.diceValue) % 40;
      validMove = true;
    }

    if (validMove) {
      playClick();
      newPieces.forEach(p => {
        if (p.id !== movedPiece.id && p.positionType === 'track' && p.positionIndex === movedPiece.positionIndex) {
          p.positionType = 'base';
          p.positionIndex = parseInt(p.id.split('-')[1]);
        }
      });

      const newState = { ...room };
      newState.ludoState = { 
        ...ludo, 
        pieces: newPieces, 
        turnPhase: 'roll', 
        diceValue: null 
      };
      
      if (ludo.diceValue !== 6) {
        newState.currentPlayerIndex = (newState.currentPlayerIndex + 1) % newState.players.length;
      }
      
      updateRoomState(newState);
    }
  };

  return (
    <div className="app-container" style={{ overflow: 'hidden' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', marginBottom: '16px' }}>
        <h2>Mensch ärgere dich nicht (3D)</h2>
        <div style={{ padding: '8px 16px', background: 'white', borderRadius: '16px', fontWeight: 'bold', color: LUDO_COLOR_HEX[activeColor] }}>
          {isMyTurn ? "Du bist am Zug!" : `Warte auf ${room.players[room.currentPlayerIndex]?.name}...`}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '32px', flex: 1, alignItems: 'stretch' }}>
        <div className="glass-panel" style={{ width: '200px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
          <h3>Würfel</h3>
          <div style={{
            width: '80px', height: '80px', background: 'white', borderRadius: '16px', 
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem',
            boxShadow: 'inset 0 0 20px rgba(0,0,0,0.1), var(--shadow-sm)',
            transform: diceAnim ? 'rotate(360deg) scale(1.2)' : 'none',
            transition: 'all 0.3s'
          }}>
            {ludo.diceValue || '🎲'}
          </div>
          
          <button 
            className="btn-primary" 
            disabled={!isMyTurn || ludo.turnPhase !== 'roll'}
            onClick={handleRollDice}
            style={{ opacity: (!isMyTurn || ludo.turnPhase !== 'roll') ? 0.5 : 1 }}
          >
            Würfeln
          </button>
          
          {ludo.turnPhase === 'move' && isMyTurn && (
            <p style={{ color: 'var(--color-primary)', fontWeight: 'bold', textAlign: 'center' }}>
              Wähle eine Figur!
            </p>
          )}
        </div>

        <div style={{ flex: 1, background: '#1a1a2e', borderRadius: '24px', overflow: 'hidden', position: 'relative' }}>
          <Canvas shadows camera={{ position: [0, 8, 8], fov: 50 }}>
            <ambientLight intensity={0.5} />
            <directionalLight position={[10, 10, 5]} castShadow intensity={1} shadow-mapSize={[1024, 1024]} />
            <Suspense fallback={null}>
              <Board3D 
                ludoState={ludo} 
                myColor={myColor} 
                handlePieceClick={handlePieceClick} 
                players={room.players}
              />
            </Suspense>
            <OrbitControls 
              enablePan={false} 
              maxPolarAngle={Math.PI / 2.2} 
              minPolarAngle={Math.PI / 4} 
              minDistance={5} 
              maxDistance={20} 
            />
          </Canvas>
        </div>
      </div>

      <button className="btn-primary" style={{ marginTop: '32px', background: 'transparent', color: 'var(--color-text)', boxShadow: 'none' }} onClick={onGoHome}>
        Spiel abbrechen
      </button>
    </div>
  );
}
