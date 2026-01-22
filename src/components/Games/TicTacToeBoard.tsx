interface TicTacToeBoardProps {
  board: (string | null)[];
  currentPlayer: string;
  playerSymbol: string | null;
  winningCells?: number[];
  gameOver: boolean;
  onCellClick: (index: number) => void;
}

export default function TicTacToeBoard({
  board,
  currentPlayer,
  playerSymbol,
  winningCells,
  gameOver,
  onCellClick,
}: TicTacToeBoardProps) {
  const isMyTurn = currentPlayer === playerSymbol;

  const handleClick = (index: number) => {
    if (gameOver || !isMyTurn || board[index] !== null) return;
    onCellClick(index);
  };

  return (
    <div className="grid grid-cols-3 gap-2 w-fit mx-auto">
      {board.map((cell, index) => {
        const isWinning = winningCells?.includes(index);
        const isEmpty = cell === null;
        const canClick = isEmpty && isMyTurn && !gameOver;

        return (
          <button
            key={index}
            className={`
              w-20 h-20 rounded-lg text-3xl font-bold transition-all duration-200
              flex items-center justify-center
              ${isEmpty ? 'bg-secondary/50' : 'bg-secondary'}
              ${canClick ? 'hover:bg-secondary cursor-pointer hover:scale-105' : 'cursor-default'}
              ${cell === 'X' ? 'text-violet-400' : cell === 'O' ? 'text-rose-400' : 'text-muted-foreground'}
              ${isWinning ? 'ring-2 ring-primary ring-offset-2 ring-offset-background animate-pulse' : ''}
            `}
            onClick={() => handleClick(index)}
            disabled={!canClick}
          >
            {cell}
          </button>
        );
      })}
    </div>
  );
}
