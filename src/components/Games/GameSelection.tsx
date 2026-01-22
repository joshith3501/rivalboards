import { Grid3X3, Circle, Square } from 'lucide-react';

interface GameSelectionProps {
  roomId: string;
  onSelectGame: (gameType: string) => void;
}

const games = [
  {
    id: 'tictactoe',
    name: 'Tic Tac Toe',
    description: '3×3 grid • Get 3 in a row',
    icon: Grid3X3,
    color: 'group-hover:text-violet-400',
    bg: 'group-hover:bg-violet-500/10',
    border: 'group-hover:border-violet-500/30',
  },
  {
    id: 'connect4',
    name: 'Connect 4',
    description: '7×6 grid • Connect 4 discs',
    icon: Circle,
    color: 'group-hover:text-yellow-400',
    bg: 'group-hover:bg-yellow-500/10',
    border: 'group-hover:border-yellow-500/30',
  },
  {
    id: 'othello',
    name: 'Othello',
    description: '8×8 grid • Flip to dominate',
    icon: Square,
    color: 'group-hover:text-emerald-400',
    bg: 'group-hover:bg-emerald-500/10',
    border: 'group-hover:border-emerald-500/30',
  },
];

export default function GameSelection({ onSelectGame }: GameSelectionProps) {
  return (
    <div className="grid gap-3">
      {games.map((game) => {
        const Icon = game.icon;
        return (
          <button
            key={game.id}
            className={`group flex items-center gap-4 p-4 rounded-lg border border-border/50 bg-secondary/30 transition-all duration-200 hover:scale-[1.02] ${game.bg} ${game.border}`}
            onClick={() => onSelectGame(game.id)}
          >
            <div className={`p-2 rounded-md bg-secondary transition-colors ${game.color}`}>
              <Icon className="h-5 w-5" />
            </div>
            <div className="text-left">
              <h3 className="font-medium text-foreground">{game.name}</h3>
              <p className="text-xs text-muted-foreground">{game.description}</p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
