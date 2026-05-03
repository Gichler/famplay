import { useState, useEffect } from 'react';

// This is a simple mock backend using localStorage to allow testing 
// "multiplayer" by opening two browser windows side-by-side.
const STORAGE_KEY = 'famplay_mock_room';

export function createRoom(roomCode, hostPlayer) {
  const roomState = {
    roomCode,
    status: 'waiting', // waiting, playing, finished
    players: [hostPlayer],
    currentPlayerIndex: 0,
    cards: [],
    flippedIndices: [],
    lastAction: Date.now()
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(roomState));
  return roomState;
}

export function joinRoom(roomCode, guestPlayer) {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) return null;
  const roomState = JSON.parse(data);
  
  if (roomState.roomCode === roomCode && roomState.status === 'waiting') {
    roomState.players.push(guestPlayer);
    roomState.status = 'playing';
    
    // Initialize cards for Memory
    const cardTypes = ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼'];
    const deck = [...cardTypes, ...cardTypes]
      .sort(() => Math.random() - 0.5)
      .map((type, id) => ({ id, type, isFlipped: false, isMatched: false }));
      
    roomState.cards = deck;
    roomState.lastAction = Date.now();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(roomState));
    return roomState;
  }
  return null;
}

export function updateRoomState(newState) {
  newState.lastAction = Date.now();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(newState));
}

export function useMockMultiplayer() {
  const [room, setRoom] = useState(() => {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : null;
  });

  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        setRoom(JSON.parse(e.newValue));
      }
    };
    window.addEventListener('storage', handleStorage);
    
    // Fallback polling for same-window testing if needed, though 'storage' event is better
    const interval = setInterval(() => {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        if (!room || parsed.lastAction !== room.lastAction) {
          setRoom(parsed);
        }
      }
    }, 500);

    return () => {
      window.removeEventListener('storage', handleStorage);
      clearInterval(interval);
    };
  }, [room]);

  return { room, updateRoomState };
}
