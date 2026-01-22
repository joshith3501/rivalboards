interface OthelloBoardProps {
  board: (string | null)[][];
  currentPlayer: string;
  playerSymbol: string | null;
  validMoves?: { row: number; col: number }[];
  pieceCount?: { black: number; white: number };
  lastMove?: { row: number; col: number; flipped?: [number, number][] };
  gameOver: boolean;
  turnSkipped?: boolean;
  onCellClick: (row: number, col: number) => void;
}

export default function OthelloBoard({
  board,
  currentPlayer,
  playerSymbol,
  validMoves = [],
  pieceCount = { black: 2, white: 2 },
  gameOver,
  turnSkipped,
  onCellClick,
}: OthelloBoardProps) {
  const isMyTurn = currentPlayer === playerSymbol;

  const handleCellClick = (row: number, col: number) => {
    if (gameOver || !isMyTurn) return;
    if (!validMoves.some(m => m.row === row && m.col === col)) return;
    onCellClick(row, col);
  };

  const isValidMove = (row: number, col: number): boolean => {
    return validMoves.some(m => m.row === row && m.col === col);
  };

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Score */}
      <div className="flex items-center gap-6 text-sm">
        <div className={`flex items-center gap-2 ${playerSymbol === 'B' ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
          <div className="w-5 h-5 rounded-full bg-zinc-800 border border-zinc-600" />
          <span>{pieceCount.black}</span>
        </div>
        <span className="text-muted-foreground">-</span>
        <div className={`flex items-center gap-2 ${playerSymbol === 'W' ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
          <span>{pieceCount.white}</span>
          <div className="w-5 h-5 rounded-full bg-white border border-zinc-300" />
        </div>
      </div>

      {/* Turn skipped notice */}
      {turnSkipped && !gameOver && (
        <div className="text-sm text-yellow-500 bg-yellow-500/10 px-3 py-1 rounded">
          No valid moves - Turn passed
        </div>
      )}

      {/* Board */}
      <div className="bg-emerald-700 p-1.5 rounded-lg">
        <div className="grid grid-cols-8 gap-0.5">
          {board.map((row, rowIndex) =>
            row.map((cell, colIndex) => {
              const isValid = isValidMove(rowIndex, colIndex) && isMyTurn && !gameOver;

              return (
                <button
                  key={`${rowIndex}-${colIndex}`}
                  className={`
                    w-9 h-9 rounded-sm transition-all duration-150 flex items-center justify-center
                    ${isValid ? 'bg-emerald-600 cursor-pointer hover:bg-emerald-500' : 'bg-emerald-800 cursor-default'}
                  `}
                  onClick={() => handleCellClick(rowIndex, colIndex)}
                  disabled={!isValid}
                >
                  {cell && (
                    <div className={`
                      w-7 h-7 rounded-full transition-transform
                      ${cell === 'B' ? 'bg-zinc-800 border border-zinc-600' : 'bg-white border border-zinc-300'}
                    `} />
                  )}
                  {isValid && !cell && (
                    <div className="w-3 h-3 rounded-full bg-emerald-400/50" />
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded-full bg-zinc-800 border border-zinc-600" />
          <span>Black</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded-full bg-white border border-zinc-300" />
          <span>White</span>
        </div>
      </div>
    </div>
  );
}
