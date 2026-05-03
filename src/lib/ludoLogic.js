export const LUDO_COLORS = ['red', 'blue', 'yellow', 'green'];
export const LUDO_COLOR_HEX = {
  red: '#FF4757',
  blue: '#1E90FF',
  yellow: '#FFA502',
  green: '#2ED573'
};

export const TRACK_LENGTH = 40;
export const ENTRY_POINTS = {
  red: 0,
  blue: 10,
  yellow: 20,
  green: 30
};

export function initLudoState(players) {
  const pieces = [];
  LUDO_COLORS.forEach(color => {
    for (let i = 0; i < 4; i++) {
      pieces.push({
        id: `${color}-${i}`,
        color: color,
        positionType: 'base', // 'base', 'track', 'home'
        positionIndex: i, // 0-3 for base/home, 0-39 for track
      });
    }
  });

  return {
    pieces,
    turnPhase: 'roll', // 'roll' | 'move'
    diceValue: null,
    colorsAssigned: players.map((p, i) => ({ playerId: p.id, color: LUDO_COLORS[i] }))
  };
}

// Map 0-39 track indices to logical x/y coordinates (0-10) for drawing the board.
// A typical Ludo cross shape on a 11x11 grid.
export const TRACK_COORDS = [
  // Red entry (0) to Blue entry (10)
  [0, 4], [1, 4], [2, 4], [3, 4], [4, 4], [4, 3], [4, 2], [4, 1], [4, 0], [5, 0],
  // Blue entry (10) to Yellow entry (20)
  [6, 0], [6, 1], [6, 2], [6, 3], [6, 4], [7, 4], [8, 4], [9, 4], [10, 4], [10, 5],
  // Yellow entry (20) to Green entry (30)
  [10, 6], [9, 6], [8, 6], [7, 6], [6, 6], [6, 7], [6, 8], [6, 9], [6, 10], [5, 10],
  // Green entry (30) to Red entry (0)
  [4, 10], [4, 9], [4, 8], [4, 7], [4, 6], [3, 6], [2, 6], [1, 6], [0, 6], [0, 5]
];

export const HOME_COORDS = {
  red: [[1, 5], [2, 5], [3, 5], [4, 5]],
  blue: [[5, 1], [5, 2], [5, 3], [5, 4]],
  yellow: [[9, 5], [8, 5], [7, 5], [6, 5]],
  green: [[5, 9], [5, 8], [5, 7], [5, 6]]
};

export const BASE_COORDS = {
  red: [[1, 1], [2, 1], [1, 2], [2, 2]],
  blue: [[8, 1], [9, 1], [8, 2], [9, 2]],
  yellow: [[8, 8], [9, 8], [8, 9], [9, 9]],
  green: [[1, 8], [2, 8], [1, 9], [2, 9]]
};
