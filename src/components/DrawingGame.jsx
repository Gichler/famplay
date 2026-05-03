import React, { useEffect, useRef, useState } from 'react';
import { getRandomWord } from '../lib/words';
import { updateProfile } from '../lib/supabaseClient';
import confetti from 'canvas-confetti';
import { playWin } from '../lib/sounds';

export default function DrawingGame({ room, channel, updateRoomState, myProfile, onGoHome, onUpdateProfile }) {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [guess, setGuess] = useState('');
  const [chatLog, setChatLog] = useState([]);
  const [color, setColor] = useState('#000000');
  
  // Power-Up States
  const [rainbowMode, setRainbowMode] = useState(false);
  const hueRef = useRef(0);
  const [hintCount, setHintCount] = useState(0);
  const [revealedIndices, setRevealedIndices] = useState([]);

  const isHost = room?.players?.[0]?.id === myProfile.id;
  const isDrawer = room?.players?.[room?.currentPlayerIndex || 0]?.id === myProfile.id;

  useEffect(() => {
    if (isHost && !room?.currentWord && room?.status === 'playing') {
      updateRoomState({
        ...room,
        currentWord: getRandomWord('einfach'),
        timeLeft: 90,
        gamePhase: 'drawing'
      });
    }
  }, [isHost, room?.currentWord, room?.status]);

  useEffect(() => {
    if (room?.gamePhase === 'finished') {
      playWin();
      confetti({ particleCount: 200, spread: 100, origin: { y: 0.6 } });
    }
  }, [room?.gamePhase]);

  useEffect(() => {
    if (!channel) return;

    const subscription = channel.on('broadcast', { event: 'sync_drawing' }, ({ payload }) => {
      if (isDrawer) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      
      if (payload.action === 'start') {
        ctx.beginPath();
        ctx.moveTo(payload.x * canvas.width, payload.y * canvas.height);
      } else if (payload.action === 'draw') {
        ctx.strokeStyle = payload.color;
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.lineTo(payload.x * canvas.width, payload.y * canvas.height);
        ctx.stroke();
      } else if (payload.action === 'clear') {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    });

    return () => {};
  }, [channel, isDrawer]);

  useEffect(() => {
    if (!channel) return;
    const chatSub = channel.on('broadcast', { event: 'chat_message' }, ({ payload }) => {
      setChatLog((prev) => [...prev, payload]);
      
      if (room?.currentWord && payload.text.toLowerCase() === room.currentWord.toLowerCase() && room.gamePhase === 'drawing') {
        if (isHost) {
          updateRoomState({
            ...room,
            gamePhase: 'finished',
            winner: room.players.find(p => p.name === payload.sender)
          });
        }
      }
    });
    return () => {};
  }, [channel, isHost, room]);

  if (!room || room.status === 'waiting') {
    return (
      <div className="app-container" style={{ justifyContent: 'center' }}>
        <h2>Warte auf Mitspieler...</h2>
      </div>
    );
  }

  const startDrawing = (e) => {
    if (!isDrawer || room.gamePhase !== 'drawing') return;
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const ctx = canvas.getContext('2d');
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);

    channel.send({
      type: 'broadcast',
      event: 'sync_drawing',
      payload: { action: 'start', x: x / canvas.width, y: y / canvas.height }
    });
  };

  const draw = (e) => {
    if (!isDrawing || !isDrawer || room.gamePhase !== 'drawing') return;
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const ctx = canvas.getContext('2d');
    
    let drawColor = color;
    if (rainbowMode) {
      hueRef.current = (hueRef.current + 5) % 360;
      drawColor = `hsl(${hueRef.current}, 100%, 50%)`;
    }

    ctx.strokeStyle = drawColor;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineTo(x, y);
    ctx.stroke();

    channel.send({
      type: 'broadcast',
      event: 'sync_drawing',
      payload: { action: 'draw', x: x / canvas.width, y: y / canvas.height, color: drawColor }
    });
  };

  const endDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    if (!isDrawer) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    channel.send({
      type: 'broadcast',
      event: 'sync_drawing',
      payload: { action: 'clear' }
    });
  };

  const handleGuessSubmit = (e) => {
    e.preventDefault();
    if (!guess.trim() || isDrawer) return;

    const msg = { sender: myProfile.name, text: guess.trim() };
    setChatLog((prev) => [...prev, msg]);
    
    channel.send({
      type: 'broadcast',
      event: 'chat_message',
      payload: msg
    });

    if (guess.trim().toLowerCase() === room.currentWord?.toLowerCase()) {
       updateRoomState({
          ...room,
          gamePhase: 'finished',
          winner: myProfile
       });
    }

    setGuess('');
  };

  const handleHint = async () => {
    if (!room.currentWord) return;
    
    if (hintCount > 0) {
      if (myProfile.stars < 5) {
        alert('Du hast nicht genug Sterne für einen weiteren Tipp! (Kostet 5 Sterne)');
        return;
      }
      const synced = await updateProfile(myProfile.id, { stars: myProfile.stars - 5 });
      if (synced && onUpdateProfile) onUpdateProfile(synced);
    }

    const availableIndices = [];
    for (let i = 0; i < room.currentWord.length; i++) {
      if (!revealedIndices.includes(i) && room.currentWord[i] !== ' ') {
        availableIndices.push(i);
      }
    }

    if (availableIndices.length > 0) {
      const randomIndex = availableIndices[Math.floor(Math.random() * availableIndices.length)];
      setRevealedIndices(prev => [...prev, randomIndex]);
      setHintCount(prev => prev + 1);
    }
  };

  const renderGuessWord = () => {
    if (!room.currentWord) return 'Raten: _ _ _ _';
    let display = '';
    for (let i = 0; i < room.currentWord.length; i++) {
      if (room.currentWord[i] === ' ') {
        display += '  ';
      } else if (revealedIndices.includes(i)) {
        display += room.currentWord[i] + ' ';
      } else {
        display += '_ ';
      }
    }
    return `Raten: ${display}`;
  };

  if (room.gamePhase === 'finished') {
    return (
      <div className="app-container" style={{ justifyContent: 'center', textAlign: 'center' }}>
        <h1 style={{ fontSize: '4rem', marginBottom: '16px' }}>🎉 Richtig! 🎉</h1>
        <h2>Das Wort war: <strong>{room.currentWord}</strong></h2>
        <div style={{ margin: '32px 0' }}>
          <p style={{ fontSize: '1.5rem' }}>{room.winner?.name} hat es erraten!</p>
        </div>
        <button className="btn-primary" onClick={onGoHome}>Zurück zum Menü (+10 Sterne)</button>
      </div>
    );
  }

  return (
    <div className="app-container" style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2>{isDrawer ? `Zeichne: ${room.currentWord}` : renderGuessWord()}</h2>
          
          {isDrawer && (
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <button 
                onClick={() => setRainbowMode(!rainbowMode)} 
                style={{ 
                  padding: '8px', 
                  borderRadius: '8px', 
                  cursor: 'pointer',
                  background: rainbowMode ? 'linear-gradient(45deg, red, orange, yellow, green, blue, purple)' : 'var(--color-background)',
                  color: rainbowMode ? 'white' : 'var(--color-text)',
                  border: '1px solid var(--color-border)',
                  fontWeight: 'bold'
                }}
              >
                🌈 Regenbogen
              </button>
              {!rainbowMode && <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />}
              <button onClick={clearCanvas} style={{ padding: '8px', borderRadius: '8px', cursor: 'pointer' }}>Leeren</button>
            </div>
          )}
          
          {!isDrawer && (
             <button 
                className="btn-primary" 
                style={{ padding: '8px 16px', margin: 0, fontSize: '0.9rem', background: 'var(--color-secondary)' }}
                onClick={handleHint}
             >
                💡 Tipp {hintCount === 0 ? '(1x Gratis)' : '(5 Sterne)'}
             </button>
          )}
        </div>
        <div className="glass-panel" style={{ padding: '0', overflow: 'hidden' }}>
          <canvas
            ref={canvasRef}
            width={600}
            height={500}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={endDrawing}
            onMouseOut={endDrawing}
            onTouchStart={(e) => { e.preventDefault(); startDrawing(e.touches[0]); }}
            onTouchMove={(e) => { e.preventDefault(); draw(e.touches[0]); }}
            onTouchEnd={endDrawing}
            style={{ width: '100%', cursor: isDrawer ? 'crosshair' : 'default', background: 'white' }}
          />
        </div>
      </div>

      <div className="glass-panel" style={{ width: '300px', height: '560px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '16px', borderBottom: '1px solid var(--color-border)', fontWeight: 'bold' }}>
          Chat & Raten
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {chatLog.map((msg, i) => (
            <div key={i} style={{ 
              background: msg.sender === myProfile.name ? 'var(--color-primary-light)' : 'var(--color-background)', 
              padding: '8px 12px', 
              borderRadius: 'var(--radius-sm)',
              alignSelf: msg.sender === myProfile.name ? 'flex-end' : 'flex-start'
            }}>
              <span style={{ fontSize: '0.8rem', opacity: 0.7, display: 'block' }}>{msg.sender}</span>
              {msg.text}
            </div>
          ))}
        </div>
        {!isDrawer && (
          <form onSubmit={handleGuessSubmit} style={{ padding: '16px', borderTop: '1px solid var(--color-border)', display: 'flex', gap: '8px' }}>
            <input 
              type="text" 
              value={guess} 
              onChange={e => setGuess(e.target.value)} 
              placeholder="Rate hier..." 
              style={{ flex: 1, padding: '8px', borderRadius: '8px', border: '1px solid var(--color-border)' }}
            />
            <button type="submit" className="btn-primary" style={{ marginTop: 0, padding: '8px 16px' }}>Senden</button>
          </form>
        )}
        {isDrawer && (
          <div style={{ padding: '16px', textAlign: 'center', color: 'var(--color-text-muted)' }}>
            Die anderen raten gerade...
          </div>
        )}
      </div>
    </div>
  );
}
