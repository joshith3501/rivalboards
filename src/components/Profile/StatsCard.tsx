import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3 } from 'lucide-react';

interface Stats {
  wins: number;
  losses: number;
  draws: number;
  totalGames: number;
}

interface StatsCardProps {
  stats: Stats | null;
}

export default function StatsCard({ stats }: StatsCardProps) {
  const defaultStats = { wins: 0, losses: 0, draws: 0, totalGames: 0 };
  const s = stats || defaultStats;

  const winRate = s.totalGames > 0 ? Math.round((s.wins / s.totalGames) * 100) : 0;

  return (
    <Card className="border-border/50">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-primary" />
          Statistics
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-4 gap-2">
          <div className="bg-secondary/50 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-green-400">{s.wins}</p>
            <p className="text-xs text-muted-foreground">Wins</p>
          </div>
          <div className="bg-secondary/50 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-red-400">{s.losses}</p>
            <p className="text-xs text-muted-foreground">Losses</p>
          </div>
          <div className="bg-secondary/50 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-yellow-400">{s.draws}</p>
            <p className="text-xs text-muted-foreground">Draws</p>
          </div>
          <div className="bg-secondary/50 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-blue-400">{s.totalGames}</p>
            <p className="text-xs text-muted-foreground">Total</p>
          </div>
        </div>

        {/* Win Rate */}
        <div className="bg-secondary/50 rounded-lg p-3">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs text-muted-foreground">Win Rate</span>
            <span className="text-lg font-bold text-primary">{winRate}%</span>
          </div>
          <div className="h-2 bg-secondary rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-500"
              style={{ width: `${winRate}%` }}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
