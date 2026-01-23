import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ArrowLeft, LogOut, Play, Loader2 } from 'lucide-react';
import StatsCard from './StatsCard';
import MatchHistory from './MatchHistory';

interface UserProfile {
  displayName: string;
  email: string;
  photoURL: string | null;
  stats: {
    wins: number;
    losses: number;
    draws: number;
    totalGames: number;
  };
  createdAt: string;
}

interface Match {
  _id: string;
  roomId: string;
  gameType: 'tictactoe' | 'connect4' | 'othello';
  players: Array<{
    firebaseUid: string | null;
    displayName: string;
    symbol: string;
  }>;
  winner: string | null;
  isDraw: boolean;
  completedAt: string;
}

export default function ProfilePage() {
  const { user, logout, getIdToken } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [matchesLoading, setMatchesLoading] = useState(true);

  const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3001';

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = await getIdToken();
        if (!token) return;

        const response = await fetch(`${socketUrl}/api/profile`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          setProfile(data.user);
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
      } finally {
        setLoading(false);
      }
    };

    const fetchMatches = async () => {
      try {
        const token = await getIdToken();
        if (!token) return;

        const response = await fetch(`${socketUrl}/api/matches?limit=10`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          setMatches(data.matches);
        }
      } catch (error) {
        console.error('Error fetching matches:', error);
      } finally {
        setMatchesLoading(false);
      }
    };

    fetchProfile();
    fetchMatches();
  }, [getIdToken, socketUrl]);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-2xl mx-auto space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Link to="/">
            <Button variant="ghost" size="sm" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
          </Link>
          <Button variant="ghost" size="sm" onClick={handleLogout} className="text-destructive hover:text-destructive gap-2">
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </div>

        {/* Profile Card */}
        <Card className="border-border/50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16 border-2 border-border">
                <AvatarImage src={profile?.photoURL || undefined} alt={profile?.displayName} />
                <AvatarFallback className="bg-primary/10 text-primary text-xl font-bold">
                  {(profile?.displayName || user?.displayName || 'P')[0].toUpperCase()}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1 min-w-0">
                <h1 className="text-xl font-bold text-foreground truncate">
                  {profile?.displayName || user?.displayName || 'Player'}
                </h1>
                <p className="text-sm text-muted-foreground truncate">{profile?.email || user?.email}</p>
                <p className="text-xs text-muted-foreground/70 mt-0.5">
                  Member since {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : 'Recently'}
                </p>
              </div>

              <Link to="/">
                <Button size="sm" className="gap-2">
                  <Play className="h-4 w-4" />
                  Play
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <StatsCard stats={profile?.stats || null} />

        {/* Match History */}
        <MatchHistory
          matches={matches}
          currentUserUid={user?.uid || ''}
          loading={matchesLoading}
        />
      </div>
    </div>
  );
}
