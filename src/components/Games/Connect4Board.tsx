import { useState } from 'react';

interface Connect4BoardProps {
  board: (string | null)[][];
  currentPlayer: string;
  playerSymbol: string | null;
  winningCells?: [number, number][];
  gameOver: boolean;
  lastMove?: { row: number; col: number };
  onColumnClick: (col: number) => void;
}

export default function Connect4Board({
  board,
  currentPlayer,
  playerSymbol,
  winningCells,
  gameOver,
  onColumnClick,
}: Connect4BoardProps) {
  const [hoveredCol, setHoveredCol] = useState<number | null>(null);
  const isMyTurn = currentPlayer === playerSymbol;

  const handleColumnClick = (col: number) => {
    if (gameOver || !isMyTurn || board[0][col] !== null) return;
    onColumnClick(col);
  };

  const isWinningCell = (row: number, col: number): boolean => {
    return winningCells?.some(([r, c]) => r === row && c === col) ?? false;
  };

  const canDropInColumn = (col: number): boolean => {
    return board[0][col] === null && isMyTurn && !gameOver;
  };

  return (
    <div className="flex flex-col items-center gap-2">
      {/* Preview row */}
      <div className="flex gap-1 h-8">
        {[0, 1, 2, 3, 4, 5, 6].map((col) => (
          <div key={col} className="w-10 flex items-center justify-center">
            {hoveredCol === col && canDropInColumn(col) && (
              <div className={`w-8 h-8 rounded-full opacity-50 ${playerSymbol === 'R' ? 'bg-red-500' : 'bg-yellow-400'}`} />
            )}
          </div>
        ))}
      </div>

      {/* Board */}
      <div className="bg-blue-600 p-2 rounded-lg">
        <div className="grid grid-cols-7 gap-1">
          {[0, 1, 2, 3, 4, 5].map((row) =>
            [0, 1, 2, 3, 4, 5, 6].map((col) => {
              const cell = board[row][col];
              const isWinning = isWinningCell(row, col);
              const canClick = canDropInColumn(col);

              return (
                <button
                  key={`${row}-${col}`}
                  className={`
                    w-10 h-10 rounded-full transition-all duration-150
                    ${!cell ? 'bg-blue-900' : ''}
                    ${cell === 'R' ? 'bg-red-500' : ''}
                    ${cell === 'Y' ? 'bg-yellow-400' : ''}
                    ${isWinning ? 'ring-2 ring-white animate-pulse' : ''}
                    ${canClick ? 'cursor-pointer hover:bg-blue-800' : 'cursor-default'}
                  `}
                  onClick={() => handleColumnClick(col)}
                  onMouseEnter={() => setHoveredCol(col)}
                  onMouseLeave={() => setHoveredCol(null)}
                  disabled={!canClick}
                />
              );
            })
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded-full bg-red-500" />
          <span>Red</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded-full bg-yellow-400" />
          <span>Yellow</span>
        </div>
      </div>
    </div>
  );
}
