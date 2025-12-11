import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import './Game.css';

function Game() {
  const { gameId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [game, setGame] = useState(null);
  const [board, setBoard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadGame();
    const interval = setInterval(loadGame, 2000); // Poll every 2 seconds
    return () => clearInterval(interval);
  }, [gameId]);

  const loadGame = async () => {
    try {
      const response = await api.get(`/games/${gameId}`);
      const gameData = response.data;
      setGame(gameData);
      setBoard(parseBoardState(gameData.boardState, gameData.gridSize));
      updateMessage(gameData);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load game');
    } finally {
      setLoading(false);
    }
  };

  const parseBoardState = (boardState, gridSize) => {
    const cells = boardState.split(',');
    const board = [];
    for (let i = 0; i < gridSize; i++) {
      board[i] = [];
      for (let j = 0; j < gridSize; j++) {
        const cell = cells[i * gridSize + j];
        board[i][j] = cell === '.' ? null : cell;
      }
    }
    return board;
  };

  const updateMessage = (gameData) => {
    if (gameData.status === 'PENDING') {
      setMessage('Waiting for player 2 to accept the invitation...');
    } else if (gameData.status === 'PLAYER1_WON') {
      setMessage('Player 1 (X) Wins!');
    } else if (gameData.status === 'PLAYER2_WON') {
      setMessage('Player 2 (O) Wins!');
    } else if (gameData.status === 'DRAW') {
      setMessage('It\'s a Draw!');
    } else {
      const isPlayer1 = gameData.player1.id === parseInt(user.id);
      const isMyTurn = (isPlayer1 && gameData.currentPlayer === 'PLAYER1') ||
                       (!isPlayer1 && gameData.currentPlayer === 'PLAYER2');
      setMessage(isMyTurn ? 'Your turn!' : 'Waiting for opponent...');
    }
  };

  const handleCellClick = async (row, col) => {
    if (game.status !== 'IN_PROGRESS') {
      return;
    }

    const isPlayer1 = game.player1.id === parseInt(user.id);
    const isMyTurn = (isPlayer1 && game.currentPlayer === 'PLAYER1') ||
                     (!isPlayer1 && game.currentPlayer === 'PLAYER2');

    if (!isMyTurn) {
      setError('It\'s not your turn!');
      return;
    }

    if (board[row][col] !== null) {
      setError('Cell already occupied!');
      return;
    }

    setError('');
    try {
      await api.post(`/games/${gameId}/move`, {
        row,
        column: col,
      });
      loadGame();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to make move');
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="card">
          <h1>Loading game...</h1>
        </div>
      </div>
    );
  }

  if (!game) {
    return (
      <div className="container">
        <div className="card">
          <h1>Game not found</h1>
          <button className="btn" onClick={() => navigate('/')}>
            Go Home
          </button>
        </div>
      </div>
    );
  }

  const isPlayer1 = game.player1.id === parseInt(user.id);
  const playerSymbol = isPlayer1 ? 'X' : 'O';

  return (
    <div>
      <nav className="navbar">
        <h2>Tic Tac Toe</h2>
        <div className="navbar-buttons">
          <button onClick={() => navigate('/')}>Home</button>
          <button onClick={() => navigate('/history')}>History</button>
        </div>
      </nav>
      <div className="container">
        <div className="card">
          <div className="game-info">
            <div className="player-info">
              <div className={`player ${isPlayer1 ? 'active' : ''}`}>
                <strong>Player 1 (X):</strong> {game.player1.username}
              </div>
              <div className={`player ${!isPlayer1 ? 'active' : ''}`}>
                <strong>Player 2 (O):</strong> {game.player2.username}
              </div>
            </div>
            <div className="game-status">
              <p className="status-message">{message}</p>
              {game.status !== 'IN_PROGRESS' && (
                <button className="btn" onClick={() => navigate('/')}>
                  New Game
                </button>
              )}
            </div>
          </div>
          {error && <div className="error-message">{error}</div>}
          {game.status === 'PENDING' && (
            <div style={{ textAlign: 'center', padding: '20px' }}>
              <p>This game is waiting for player 2 to accept the invitation.</p>
              <button className="btn" onClick={() => navigate('/')}>
                Go Back
              </button>
            </div>
          )}
          {game.status !== 'PENDING' && (
            <div className="game-board" style={{ gridTemplateColumns: `repeat(${game.gridSize}, 1fr)` }}>
              {board.map((row, rowIndex) =>
                row.map((cell, colIndex) => (
                  <button
                    key={`${rowIndex}-${colIndex}`}
                    className={`cell ${cell ? 'occupied' : ''}`}
                    onClick={() => handleCellClick(rowIndex, colIndex)}
                    disabled={cell !== null || game.status !== 'IN_PROGRESS'}
                  >
                    {cell || ''}
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Game;

