import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { io, Socket } from 'socket.io-client';
import { useAuth } from './hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import GameSelection from './components/Games/GameSelection';
import TicTacToeBoard from './components/Games/TicTacToeBoard';
import Connect4Board from './components/Games/Connect4Board';
import OthelloBoard from './components/Games/OthelloBoard';
import { LogOut, Plus, Users, RotateCcw, ArrowLeft, Loader2, Copy, Check } from 'lucide-react';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3001';

interface Player {
  id: string;
  name: string;
  symbol: string;
  firebaseUid?: string | null;
  isHost?: boolean;
}

interface Room {
  id: string;
  gameType: 'tictactoe' | 'connect4' | 'othello' | null;
  players: Player[];
  board: any;
  currentPlayer: string;
  winner: string | null;
  winningCells?: any;
  isDraw: boolean;
  gameOver: boolean;
  gameStarted: boolean;
  validMoves?: { row: number; col: number }[];
  pieceCount?: { black: number; white: number };
  lastMove?: any;
  turnSkipped?: boolean;
  score?: { black: number; white: number };
}

type GameState = 'menu' | 'selecting' | 'waiting' | 'playing';

const gameDisplayNames: Record<string, string> = {
  tictactoe: 'Tic Tac Toe',
  connect4: 'Connect 4',
  othello: 'Othello',
};

const getSymbolInfo = (symbol: string, gameType: string): { text: string; color: string } => {
  switch (gameType) {
    case 'connect4':
      return symbol === 'R' ? { text: 'Red', color: 'text-red-500' } : { text: 'Yellow', color: 'text-yellow-400' };
    case 'othello':
      return symbol === 'B' ? { text: 'Black', color: 'text-zinc-300' } : { text: 'White', color: 'text-white' };
    default:
      return symbol === 'X' ? { text: 'X', color: 'text-violet-400' } : { text: 'O', color: 'text-rose-400' };
  }
};

export default function GameRoom() {
  const { user, logout, getIdToken } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [gameState, setGameState] = useState<GameState>('menu');
  const [playerName, setPlayerName] = useState('');
  const [roomId, setRoomId] = useState('');
  const [room, setRoom] = useState<Room | null>(null);
  const [mySymbol, setMySymbol] = useState<string | null>(null);
  const [isHost, setIsHost] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [countdown, setCountdown] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const countdownRef = React.useRef<NodeJS.Timeout | null>(null);

  const copyRoomCode = async () => {
    if (room?.id) {
      await navigator.clipboard.writeText(room.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const startCountdown = (seconds: number) => {
    if (countdownRef.current) clearInterval(countdownRef.current);
    setCountdown(seconds);
    countdownRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev === null || prev <= 1) {
          if (countdownRef.current) clearInterval(countdownRef.current);
          return null;
        }
        return prev - 1;
      });
    }, 1000);
  };

  useEffect(() => {
    return () => {
      if (countdownRef.current) clearInterval(countdownRef.current);
    };
  }, []);

  useEffect(() => {
    if (user?.displayName) setPlayerName(user.displayName);
    else if (user?.email) setPlayerName(user.email.split('@')[0]);
  }, [user]);

  useEffect(() => {
    let newSocket: Socket | null = null;
    let mounted = true;

    const initSocket = async () => {
      try {
        const token = await getIdToken();
        newSocket = io(SOCKET_URL, { auth: { token } });

        newSocket.on('connect', () => console.log('Connected:', newSocket?.id));
        newSocket.on('connect_error', (err) => console.error('Connection error:', err.message));

        newSocket.on('room_created', ({ roomId, room, isHost: hostFlag }) => {
          if (mounted) {
            setRoomId(roomId);
            setRoom(room);
            setIsHost(hostFlag);
            setGameState('selecting');
            setMessage(`Room created! Share code: ${roomId}`);
          }
        });

        newSocket.on('game_selected', ({ room, gameType }) => {
          if (mounted) {
            setRoom(room);
            const me = room.players.find((p: Player) => p.id === newSocket?.id);
            if (me) setMySymbol(me.symbol);
            setGameState('waiting');
            setMessage(`${gameDisplayNames[gameType]} selected! Waiting for opponent...`);
          }
        });

        newSocket.on('player_joined', ({ room }) => {
          if (mounted) {
            if (countdownRef.current) {
              clearInterval(countdownRef.current);
              countdownRef.current = null;
            }
            setCountdown(null);
            setRoom(room);
            setMessage('Opponent joined!');
            const me = room.players.find((p: Player) => p.id === newSocket?.id);
            if (me) setMySymbol(me.symbol);
          }
        });

        newSocket.on('game_start', ({ room }) => {
          if (mounted) {
            setRoom(room);
            setGameState('playing');
            setMessage('');
          }
        });

        newSocket.on('game_update', ({ room }) => {
          if (mounted) setRoom(room);
        });

        newSocket.on('player_left', ({ message, room, timeoutSeconds }) => {
          if (mounted) {
            setMessage(message);
            setGameState('waiting');
            if (room) setRoom(room);
            if (timeoutSeconds) startCountdown(timeoutSeconds);
          }
        });

        newSocket.on('room_closed', ({ message }) => {
          if (mounted) {
            setError(message);
            resetToMenu();
          }
        });

        newSocket.on('error', ({ message }) => {
          if (mounted) {
            setError(message);
            setTimeout(() => setError(''), 5000);
          }
        });

        if (mounted) setSocket(newSocket);
      } catch (err) {
        console.error('Socket init failed:', err);
      }
    };

    initSocket();
    return () => {
      mounted = false;
      newSocket?.close();
    };
  }, [getIdToken]);

  const resetToMenu = () => {
    if (countdownRef.current) clearInterval(countdownRef.current);
    setCountdown(null);
    setGameState('menu');
    setRoom(null);
    setRoomId('');
    setMySymbol(null);
    setIsHost(false);
    setMessage('');
  };

  const createRoom = () => {
    if (!playerName.trim()) {
      setError('Please enter your name');
      setTimeout(() => setError(''), 3000);
      return;
    }
    if (!socket?.connected) {
      setError('Not connected to server');
      setTimeout(() => setError(''), 3000);
      return;
    }
    socket.emit('create_room', { playerName });
  };

  const joinRoom = () => {
    if (!playerName.trim()) {
      setError('Please enter your name');
      setTimeout(() => setError(''), 3000);
      return;
    }
    if (!roomId.trim()) {
      setError('Please enter room code');
      setTimeout(() => setError(''), 3000);
      return;
    }
    socket?.emit('join_room', { roomId: roomId.toUpperCase(), playerName });
  };

  const selectGame = (gameType: string) => {
    if (!room || !socket) return;
    socket.emit('select_game', { roomId: room.id, gameType });
  };

  const makeMove = (move: any) => {
    if (!room || !socket || room.gameOver || room.currentPlayer !== mySymbol) return;
    socket.emit('make_move', { roomId: room.id, move });
  };

  const resetGame = () => {
    if (!room) return;
    socket?.emit('reset_game', { roomId: room.id });
  };

  const renderGameBoard = () => {
    if (!room?.gameType) return null;
    switch (room.gameType) {
      case 'tictactoe':
        return <TicTacToeBoard board={room.board} currentPlayer={room.currentPlayer} playerSymbol={mySymbol} winningCells={room.winningCells} gameOver={room.gameOver} onCellClick={(i) => makeMove({ index: i })} />;
      case 'connect4':
        return <Connect4Board board={room.board} currentPlayer={room.currentPlayer} playerSymbol={mySymbol} winningCells={room.winningCells} gameOver={room.gameOver} lastMove={room.lastMove} onColumnClick={(col) => makeMove({ col })} />;
      case 'othello':
        return <OthelloBoard board={room.board} currentPlayer={room.currentPlayer} playerSymbol={mySymbol} validMoves={room.validMoves} pieceCount={room.pieceCount} lastMove={room.lastMove} gameOver={room.gameOver} turnSkipped={room.turnSkipped} onCellClick={(row, col) => makeMove({ row, col })} />;
    }
  };

  // Menu Screen
  if (gameState === 'menu') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="absolute top-4 right-4">
          <div className="flex items-center gap-2 bg-secondary/50 px-3 py-1.5 rounded-lg">
            <Link to="/profile" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <Avatar className="h-7 w-7">
                <AvatarImage src={user?.photoURL || undefined} />
                <AvatarFallback className="bg-primary/20 text-xs">{(user?.displayName || user?.email || 'U')[0].toUpperCase()}</AvatarFallback>
              </Avatar>
              <span className="text-sm text-muted-foreground">{user?.displayName || user?.email?.split('@')[0]}</span>
            </Link>
            <Separator orientation="vertical" className="h-4" />
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => logout()}>
              <LogOut className="h-4 w-4 text-muted-foreground" />
            </Button>
          </div>
        </div>

        <Card className="w-full max-w-sm border-border/50">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-2xl font-bold bg-gradient-to-r from-violet-400 to-rose-400 bg-clip-text text-transparent">RivalBoards</CardTitle>
            <p className="text-xs text-muted-foreground">Tic Tac Toe / Connect 4 / Othello</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-xs text-muted-foreground mb-1.5 block">Display Name</label>
              <Input
                placeholder="Enter your name"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && createRoom()}
              />
            </div>

            <Button className="w-full" onClick={createRoom}>
              <Plus className="h-4 w-4 mr-2" />
              Create Room
            </Button>

            <div className="relative">
              <Separator />
              <span className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 bg-card px-2 text-xs text-muted-foreground">or join</span>
            </div>

            <div className="flex gap-2">
              <Input
                placeholder="Room code"
                value={roomId}
                onChange={(e) => setRoomId(e.target.value.toUpperCase())}
                onKeyPress={(e) => e.key === 'Enter' && joinRoom()}
                className="font-mono text-center tracking-widest"
                maxLength={6}
              />
              <Button variant="secondary" onClick={joinRoom}>
                <Users className="h-4 w-4" />
              </Button>
            </div>

            {error && (
              <p className="text-destructive text-sm text-center">{error}</p>
            )}

            <Link to="/profile" className="block text-center text-xs text-muted-foreground hover:text-primary transition-colors">
              View Profile & Stats
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Game Selection Screen
  if (gameState === 'selecting' && isHost) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-lg border-border/50">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-xl">Choose a Game</CardTitle>
            <div className="flex items-center justify-center gap-2 mt-2">
              <Badge variant="outline" className="font-mono">{room?.id}</Badge>
              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={copyRoomCode}>
                {copied ? <Check className="h-3 w-3 text-green-500" /> : <Copy className="h-3 w-3" />}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Share this code with a friend</p>
          </CardHeader>
          <CardContent>
            <GameSelection roomId={room?.id || ''} onSelectGame={selectGame} />
            <Button variant="ghost" className="w-full mt-4" onClick={resetToMenu}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Cancel
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Waiting Screen
  if (gameState === 'waiting' || gameState === 'selecting') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-sm border-border/50">
          <CardContent className="pt-6 text-center space-y-4">
            <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
            <div>
              <h2 className="font-semibold">{countdown !== null ? 'Opponent left' : 'Waiting for opponent'}</h2>
              {room?.gameType && <p className="text-sm text-muted-foreground">{gameDisplayNames[room.gameType]}</p>}
            </div>

            {countdown !== null && (
              <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3">
                <p className="text-destructive text-sm">Room closes in</p>
                <p className="text-2xl font-bold text-destructive">{countdown}s</p>
              </div>
            )}

            <div className="flex items-center justify-center gap-2">
              <Badge variant="outline" className="font-mono text-lg px-3 py-1">{room?.id}</Badge>
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={copyRoomCode}>
                {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>

            {mySymbol && (
              <p className="text-sm text-muted-foreground">
                You are <span className={`font-semibold ${getSymbolInfo(mySymbol, room?.gameType || '').color}`}>{getSymbolInfo(mySymbol, room?.gameType || '').text}</span>
              </p>
            )}

            <Button variant="ghost" onClick={resetToMenu}>Cancel</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Playing Screen
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 gap-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Badge variant="outline" className="font-mono">{room?.id}</Badge>
        <Badge>{room?.gameType ? gameDisplayNames[room.gameType] : ''}</Badge>
      </div>

      {/* Players & Status */}
      <Card className="w-full max-w-md border-border/50">
        <CardContent className="py-3 px-4">
          <div className="flex items-center justify-between">
            {/* Player 1 */}
            <div className="flex items-center gap-2">
              <div className={`h-2 w-2 rounded-full ${room?.players[0] ? 'bg-green-500' : 'bg-muted'}`} />
              <span className={`font-medium ${room?.players[0]?.symbol === room?.currentPlayer && !room?.gameOver ? getSymbolInfo(room?.players[0]?.symbol || '', room?.gameType || '').color : 'text-muted-foreground'}`}>
                {room?.players[0]?.name || 'Player 1'}
              </span>
              {room?.players[0]?.symbol && (
                <Badge variant="secondary" className="text-xs">{getSymbolInfo(room.players[0].symbol, room.gameType || '').text}</Badge>
              )}
            </div>

            <span className="text-muted-foreground text-sm">vs</span>

            {/* Player 2 */}
            <div className="flex items-center gap-2">
              {room?.players[1]?.symbol && (
                <Badge variant="secondary" className="text-xs">{getSymbolInfo(room.players[1].symbol, room.gameType || '').text}</Badge>
              )}
              <span className={`font-medium ${room?.players[1]?.symbol === room?.currentPlayer && !room?.gameOver ? getSymbolInfo(room?.players[1]?.symbol || '', room?.gameType || '').color : 'text-muted-foreground'}`}>
                {room?.players[1]?.name || 'Player 2'}
              </span>
              <div className={`h-2 w-2 rounded-full ${room?.players[1] ? 'bg-green-500' : 'bg-muted'}`} />
            </div>
          </div>

          {/* Turn indicator */}
          {!room?.gameOver && (
            <div className="text-center mt-3 pt-3 border-t border-border/50">
              <span className="text-sm text-muted-foreground">
                {room?.currentPlayer === mySymbol ? (
                  <span className="text-primary font-medium">Your turn</span>
                ) : (
                  "Opponent's turn"
                )}
              </span>
            </div>
          )}

          {/* Game Over */}
          {room?.gameOver && (
            <div className="text-center mt-3 pt-3 border-t border-border/50">
              {room.winner ? (
                <div>
                  <span className={`font-bold ${room.winner === mySymbol ? 'text-green-500' : 'text-destructive'}`}>
                    {room.winner === mySymbol ? 'You won!' : 'You lost'}
                  </span>
                  {room.score && (
                    <p className="text-sm text-muted-foreground">Score: {room.score.black} - {room.score.white}</p>
                  )}
                </div>
              ) : (
                <span className="text-yellow-500 font-bold">Draw!</span>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Game Board */}
      <Card className="border-border/50">
        <CardContent className="p-4">
          {renderGameBoard()}
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex gap-2">
        <Button variant="outline" onClick={resetGame}>
          <RotateCcw className="h-4 w-4 mr-2" />
          Rematch
        </Button>
        <Button variant="ghost" onClick={resetToMenu}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Leave
        </Button>
      </div>
    </div>
  );
}
