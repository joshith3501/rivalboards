import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, Loader2, Frown, Grid3X3, Circle, Square } from 'lucide-react';

interface MatchPlayer {
  firebaseUid: string | null;
  displayName: string;
  symbol: string;
}

interface Match {
  _id: string;
  roomId: string;
  gameType: 'tictactoe' | 'connect4' | 'othello';
  players: MatchPlayer[];
  winner: string | null;
  isDraw: boolean;
  completedAt: string;
  score?: { black: number; white: number };
}

interface MatchHistoryProps {
  matches: Match[];
  currentUserUid: string;
  loading: boolean;
}

const gameInfo: Record<string, { name: string; Icon: typeof Grid3X3; color: string }> = {
  tictactoe: { name: 'Tic Tac Toe', Icon: Grid3X3, color: 'text-violet-400' },
  connect4: { name: 'Connect 4', Icon: Circle, color: 'text-yellow-400' },
  othello: { name: 'Othello', Icon: Square, color: 'text-emerald-400' },
};

const getSymbolDisplay = (symbol: string, gameType: string): { text: string; color: string } => {
  switch (gameType) {
    case 'connect4':
      return symbol === 'R'
        ? { text: 'Red', color: 'text-red-400' }
        : { text: 'Yellow', color: 'text-yellow-400' };
    case 'othello':
      return symbol === 'B'
        ? { text: 'Black', color: 'text-zinc-300' }
        : { text: 'White', color: 'text-white' };
    default: // tictactoe
      return symbol === 'X'
        ? { text: 'X', color: 'text-violet-400' }
        : { text: 'O', color: 'text-rose-400' };
  }
};

export default function MatchHistory({ matches, currentUserUid, loading }: MatchHistoryProps) {
  const getMatchResult = (match: Match) => {
    if (match.isDraw) return { text: 'Draw', color: 'text-yellow-400', bg: 'bg-yellow-500/10' };

    const currentPlayer = match.players.find(p => p.firebaseUid === currentUserUid);
    if (currentPlayer && match.winner === currentPlayer.symbol) {
      return { text: 'Win', color: 'text-green-400', bg: 'bg-green-500/10' };
    }
    return { text: 'Loss', color: 'text-red-400', bg: 'bg-red-500/10' };
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary" />
            Recent Matches
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-6">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-border/50">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Clock className="h-4 w-4 text-primary" />
          Recent Matches
        </CardTitle>
      </CardHeader>
      <CardContent>
        {matches.length === 0 ? (
          <div className="text-center py-6">
            <Frown className="h-10 w-10 text-muted-foreground/50 mx-auto mb-2" />
            <p className="text-muted-foreground text-sm">No matches played yet</p>
            <p className="text-muted-foreground/70 text-xs">Start playing to see your history!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {matches.map((match, index) => {
              const result = getMatchResult(match);
              const opponent = match.players.find(p => p.firebaseUid !== currentUserUid);
              const currentPlayer = match.players.find(p => p.firebaseUid === currentUserUid);
              const game = gameInfo[match.gameType] || gameInfo.tictactoe;
              const GameIcon = game.Icon;
              const currentSymbol = currentPlayer ? getSymbolDisplay(currentPlayer.symbol, match.gameType) : null;

              return (
                <div
                  key={match._id || index}
                  className={`rounded-lg p-3 ${result.bg} transition-colors hover:bg-opacity-20`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 min-w-0">
                      <GameIcon className={`h-4 w-4 flex-shrink-0 ${game.color}`} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-foreground font-medium truncate">
                            vs {opponent?.displayName || 'Opponent'}
                          </span>
                          {currentSymbol && (
                            <span className={`text-xs ${currentSymbol.color}`}>
                              ({currentSymbol.text})
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">{game.name}</p>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className={`text-sm font-semibold ${result.color}`}>{result.text}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(match.completedAt)}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
