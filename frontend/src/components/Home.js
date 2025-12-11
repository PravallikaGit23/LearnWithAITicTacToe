import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import './Home.css';

function Home() {
  const [player2Id, setPlayer2Id] = useState('');
  const [gridSize, setGridSize] = useState(3);
  const [invitations, setInvitations] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastGameId, setLastGameId] = useState(null); // track created game
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadInvitations();
    const interval = setInterval(loadInvitations, 3000); // poll invites
    return () => clearInterval(interval);
  }, []);

  // Poll the last created game; when it’s no longer PENDING, navigate to it
  useEffect(() => {
    let interval;
    if (lastGameId) {
      interval = setInterval(async () => {
        try {
          const res = await api.get(`/games/${lastGameId}`);
          if (res.data.status !== 'PENDING') {
            clearInterval(interval);
            navigate(`/game/${lastGameId}`);
          }
        } catch (e) {
          // stop polling if game vanished/denied
          clearInterval(interval);
        }
      }, 3000);
    }
    return () => interval && clearInterval(interval);
  }, [lastGameId, navigate]);

  const loadInvitations = async () => {
    try {
      const response = await api.get('/games/invitations');
      setInvitations(response.data);
    } catch (err) {
      console.error('Failed to load invitations:', err);
    }
  };

  const handleCreateGame = async (e) => {
    e.preventDefault();
    setError('');

    if (!player2Id) {
      setError('Please enter Player 2 ID');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/games', {
        player2Id: parseInt(player2Id),
        gridSize: parseInt(gridSize),
      });

      setError('Game invitation sent! Waiting for player 2 to accept...');
      setPlayer2Id('');
      setLastGameId(response.data.id); // start polling this game
      loadInvitations(); // refresh invitations list
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create game');
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptInvitation = async (gameId) => {
    try {
      const response = await api.post(`/games/${gameId}/accept`);
      navigate(`/game/${gameId}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to accept invitation');
    }
  };

  const handleDenyInvitation = async (gameId) => {
    try {
      await api.post(`/games/${gameId}/deny`);
      loadInvitations(); // Refresh invitations
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to deny invitation');
    }
  };

  return (
    <div>
      <nav className="navbar">
        <h2>Tic Tac Toe</h2>
        <div className="navbar-buttons">
          <button onClick={() => navigate('/history')}>Game History</button>
          <button onClick={logout}>Logout</button>
        </div>
      </nav>
      <div className="container">
        {/* Pending Invitations Section */}
        {invitations.length > 0 && (
          <div className="card" style={{ marginBottom: '20px' }}>
            <h2>Pending Invitations</h2>
            {invitations.map((invitation) => (
              <div key={invitation.id} style={{ 
                padding: '15px', 
                margin: '10px 0', 
                border: '1px solid #ddd', 
                borderRadius: '5px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <strong>{invitation.player1.username}</strong> invited you to play a {invitation.gridSize}x{invitation.gridSize} game
                </div>
                <div>
                  <button 
                    className="btn" 
                    onClick={() => handleAcceptInvitation(invitation.id)}
                    style={{ marginRight: '10px', backgroundColor: '#4CAF50' }}
                  >
                    Accept
                  </button>
                  <button 
                    className="btn" 
                    onClick={() => handleDenyInvitation(invitation.id)}
                    style={{ backgroundColor: '#f44336' }}
                  >
                    Deny
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Create Game Section */}
        <div className="card">
          <h1>Welcome, {user?.username}!</h1>
          <p style={{ textAlign: 'center', color: '#666', marginBottom: '30px' }}>
            Create a new game to play Tic Tac Toe
          </p>
          {error && <div className="error-message">{error}</div>}
          <form onSubmit={handleCreateGame}>
            <div className="form-group">
              <label>Player 2 ID</label>
              <input
                type="number"
                value={player2Id}
                onChange={(e) => setPlayer2Id(e.target.value)}
                placeholder="Enter Player 2's user ID"
                required
              />
              <small style={{ color: '#666', marginTop: '5px', display: 'block' }}>
                Ask your friend for their user ID to play together
              </small>
            </div>
            <div className="form-group">
              <label>Grid Size</label>
              <select
                value={gridSize}
                onChange={(e) => setGridSize(e.target.value)}
              >
                <option value={3}>3x3</option>
                <option value={4}>4x4</option>
                <option value={5}>5x5</option>
                <option value={6}>6x6</option>
              </select>
            </div>
            <button type="submit" className="btn" disabled={loading}>
              {loading ? 'Sending Invitation...' : 'Send Game Invitation'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Home;

