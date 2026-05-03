import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { playWin, playClick } from '../lib/sounds';
import { checkAchievement } from '../lib/achievements';

export default function MemoryGame({ room, updateRoomState, myProfile, onGoHome, onUpdateProfile }) {
  if (!room || room.status === 'waiting') {
    return (
      <div className="app-container" style={{ justifyContent: 'center' }}>
        <h2>Warte auf Mitspieler...</h2>
      </div>
    );
  }

  const isMyTurn = room.players[room.currentPlayerIndex]?.id === myProfile.id;
  const isGameOver = room.cards.every(c => c.isMatched);

  useEffect(() => {
    if (isGameOver) {
      playWin();
      confetti({ particleCount: 200, spread: 100, origin: { y: 0.6 } });
      checkAchievement(myProfile, 'first_win').then(p => {
        if (p && onUpdateProfile) onUpdateProfile(p);
      });
    }
  }, [isGameOver, myProfile, onUpdateProfile]);

  const handleCardClick = (index) => {
    if (!isMyTurn || isGameOver) return;
    
    const card = room.cards[index];
    if (card.isFlipped || card.isMatched || room.flippedIndices.length >= 2) return;

    const newFlipped = [...room.flippedIndices, index];
    const newCards = [...room.cards];
    newCards[index] = { ...card, isFlipped: true };

    const newState = { ...room, cards: newCards, flippedIndices: newFlipped };
    
    if (newFlipped.length === 2) {
      const match = newCards[newFlipped[0]].type === newCards[newFlipped[1]].type;
      
      // Update score if match
      if (match) {
        const players = [...newState.players];
        players[newState.currentPlayerIndex] = {
          ...players[newState.currentPlayerIndex],
          score: (players[newState.currentPlayerIndex].score || 0) + 1
        };
        newState.players = players;
      }
      
      // Broadcast intermediate state (cards flipped open)
      updateRoomState(newState);

      // Host logic (or just trust the client who made the move)
      // Since it's a simple game, the client who made the move calculates the next state
      setTimeout(() => {
        // Use functional state updates to avoid stale closures? 
        // We can just base it on `newState` we just built.
        const finalCards = [...newState.cards];
        if (match) {
          finalCards[newFlipped[0]].isMatched = true;
          finalCards[newFlipped[1]].isMatched = true;
        } else {
          if (room.settings?.kleinkindModus) {
            finalCards[newFlipped[1]].isFlipped = false;
            // Karte 0 bleibt offen
          } else {
            finalCards[newFlipped[0]].isFlipped = false;
            finalCards[newFlipped[1]].isFlipped = false;
          }
        }
        
        const finalState = {
          ...newState,
          cards: finalCards,
          flippedIndices: (!match && room.settings?.kleinkindModus) ? [newFlipped[0]] : [],
          currentPlayerIndex: match ? newState.currentPlayerIndex : (newState.currentPlayerIndex + 1) % newState.players.length
        };
        
        if (finalCards.every(c => c.isMatched)) {
          finalState.status = 'finished';
          const winner = finalState.players.reduce((prev, current) => (prev.score > current.score) ? prev : current);
          finalState.winner = winner;
        }
        
        updateRoomState(finalState);
      }, 1500);
    } else {
      updateRoomState(newState);
    }
  };

  if (isGameOver) {
    return (
      <div className="app-container" style={{ justifyContent: 'center', textAlign: 'center' }}>
        <h1 style={{ fontSize: '4rem', marginBottom: '16px' }}>🎉 Spiel Beendet! 🎉</h1>
        <div style={{ display: 'flex', gap: '32px', margin: '32px 0', justifyContent: 'center' }}>
          {room.players.map(p => (
            <div key={p.id} className="game-card" style={{ padding: '24px', background: room.winner?.id === p.id ? '#FFD700' : 'white' }}>
              <div style={{ fontSize: '4rem' }}>{p.avatar}</div>
              <h2>{p.name}</h2>
              <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>{p.score || 0} Paare</p>
            </div>
          ))}
        </div>
        <p style={{ fontSize: '1.5rem', marginBottom: '32px' }}>
          Jeder bekommt <strong style={{color: 'var(--color-primary)'}}>+10 Sterne</strong>! 
          <br/>Ihr seid beide toll!
        </p>
        <button className="btn-primary" onClick={onGoHome}>Zurück zum Menü</button>
      </div>
    );
  }

  return (
    <div className="app-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', padding: '0 32px' }}>
        <div style={{ display: 'flex', gap: '16px' }}>
          {room.players.map((p, idx) => (
            <div key={p.id} style={{ 
              padding: '8px 16px', 
              background: idx === room.currentPlayerIndex ? 'white' : 'transparent',
              border: idx === room.currentPlayerIndex ? '3px solid var(--color-primary)' : '3px solid transparent',
              borderRadius: 'var(--radius-pill)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              opacity: idx === room.currentPlayerIndex ? 1 : 0.5,
              transition: 'all 0.3s'
            }}>
              <span style={{ fontSize: '1.5rem' }}>{p.avatar}</span>
              <strong>{p.name}</strong>: {p.score || 0}
            </div>
          ))}
        </div>
        <div style={{ padding: '8px 16px', background: 'white', borderRadius: 'var(--radius-pill)', fontWeight: 'bold' }}>
          {isMyTurn ? <span style={{ color: 'var(--color-primary)' }}>Du bist dran!</span> : <span>Warte auf {room.players[room.currentPlayerIndex]?.name}...</span>}
        </div>
      </div>

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(4, 1fr)', 
        gap: '16px', 
        maxWidth: '600px', 
        margin: 'auto',
        perspective: '1000px'
      }}>
        {room.cards.map((card, idx) => {
          const isVisible = card.isFlipped || card.isMatched;
          return (
            <div 
              key={idx}
              onClick={() => handleCardClick(idx)}
              style={{
                width: '100px',
                height: '100px',
                background: isVisible ? 'white' : 'var(--color-secondary)',
                borderRadius: 'var(--radius-sm)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '3rem',
                cursor: (isMyTurn && !isVisible) ? 'pointer' : 'default',
                boxShadow: 'var(--shadow-sm)',
                transition: 'transform 0.5s',
                transformStyle: 'preserve-3d',
                transform: isVisible ? 'rotateY(180deg)' : 'rotateY(0deg)',
                border: isVisible ? '4px solid var(--color-border)' : '4px solid white',
                opacity: card.isMatched ? 0.5 : 1
              }}
            >
              <div style={{ transform: isVisible ? 'rotateY(180deg)' : 'none' }}>
                {isVisible ? card.type : '❓'}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
