import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import './GameHistory.css';

function GameHistory() {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const response = await api.get('/games/history');
      setGames(response.data);
    } catch (err) {
      console.error('Failed to load game history:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusDisplay = (game) => {
    const isPlayer1 = game.player1.id === parseInt(user.id);
    if (game.status === 'PLAYER1_WON') {
      return isPlayer1 ? 'You Won!' : 'You Lost';
    } else if (game.status === 'PLAYER2_WON') {
      return isPlayer1 ? 'You Lost' : 'You Won!';
    } else if (game.status === 'DRAW') {
      return 'Draw';
    }
    return 'In Progress';
  };

  const getStatusClass = (game) => {
    const isPlayer1 = game.player1.id === parseInt(user.id);
    if (game.status === 'PLAYER1_WON') {
      return isPlayer1 ? 'status-won' : 'status-lost';
    } else if (game.status === 'PLAYER2_WON') {
      return isPlayer1 ? 'status-lost' : 'status-won';
    } else if (game.status === 'DRAW') {
      return 'status-draw';
    }
    return 'status-in-progress';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  if (loading) {
    return (
      <div>
        <nav className="navbar">
          <h2>Tic Tac Toe</h2>
          <div className="navbar-buttons">
            <button onClick={() => navigate('/')}>Home</button>
            <button onClick={logout}>Logout</button>
          </div>
        </nav>
        <div className="container">
          <div className="card">
            <h1>Loading history...</h1>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <nav className="navbar">
        <h2>Tic Tac Toe</h2>
        <div className="navbar-buttons">
          <button onClick={() => navigate('/')}>Home</button>
          <button onClick={logout}>Logout</button>
        </div>
      </nav>
      <div className="container">
        <div className="card">
          <h1>Game History</h1>
          {games.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#666', marginTop: '20px' }}>
              No games played yet. Start a new game!
            </p>
          ) : (
            <div className="history-list">
              {games.map((game) => (
                <div key={game.id} className="history-item">
                  <div className="history-header">
                    <div className="history-players">
                      <span>{game.player1.username}</span>
                      <span>vs</span>
                      <span>{game.player2.username}</span>
                    </div>
                    <span className={`status-badge ${getStatusClass(game)}`}>
                      {getStatusDisplay(game)}
                    </span>
                  </div>
                  <div className="history-details">
                    <span>Grid: {game.gridSize}x{game.gridSize}</span>
                    <span>Started: {formatDate(game.createdAt)}</span>
                    {game.finishedAt && (
                      <span>Finished: {formatDate(game.finishedAt)}</span>
                    )}
                  </div>
                  {game.status === 'IN_PROGRESS' && (
                    <button
                      className="btn btn-small"
                      onClick={() => navigate(`/game/${game.id}`)}
                    >
                      Continue Game
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default GameHistory;

