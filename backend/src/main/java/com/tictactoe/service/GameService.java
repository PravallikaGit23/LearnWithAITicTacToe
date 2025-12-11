package com.tictactoe.service;

import com.tictactoe.dto.GameRequest;
import com.tictactoe.dto.MoveRequest;
import com.tictactoe.entity.Game;
import com.tictactoe.entity.User;
import com.tictactoe.repository.GameRepository;
import com.tictactoe.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class GameService {

    @Autowired
    private GameRepository gameRepository;

    @Autowired
    private UserRepository userRepository;

    public Game createGame(Long player1Id, GameRequest request) {
        User player1 = userRepository.findById(player1Id)
                .orElseThrow(() -> new RuntimeException("Player 1 not found"));
        User player2 = userRepository.findById(request.getPlayer2Id())
                .orElseThrow(() -> new RuntimeException("Player 2 not found"));

        if (player1Id.equals(request.getPlayer2Id())) {
            throw new RuntimeException("Cannot play against yourself");
        }

        Game game = new Game();
        game.setPlayer1(player1);
        game.setPlayer2(player2);
        game.setGridSize(request.getGridSize());
        game.setCurrentPlayer("PLAYER1");
        game.setStatus("PENDING"); // Set status to PENDING

        // Initialize empty board
        int gridSize = request.getGridSize();
        String[][] board = new String[gridSize][gridSize];
        game.setBoardState(boardToString(board));

        return gameRepository.save(game);
    }

    public Game acceptInvitation(Long gameId, Long userId) {
        Game game = gameRepository.findById(gameId)
                .orElseThrow(() -> new RuntimeException("Game not found"));

        if (!game.getStatus().equals("PENDING")) {
            throw new RuntimeException("Game is not pending");
        }

        if (!game.getPlayer2().getId().equals(userId)) {
            throw new RuntimeException("Only player 2 can accept the invitation");
        }

        game.setStatus("IN_PROGRESS");
        return gameRepository.save(game);
    }

    public void denyInvitation(Long gameId, Long userId) {
        Game game = gameRepository.findById(gameId)
                .orElseThrow(() -> new RuntimeException("Game not found"));

        if (!game.getStatus().equals("PENDING")) {
            throw new RuntimeException("Game is not pending");
        }

        if (!game.getPlayer2().getId().equals(userId)) {
            throw new RuntimeException("Only player 2 can deny the invitation");
        }

        gameRepository.delete(game);
    }

    public List<Game> getPendingInvitations(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return gameRepository.findByPlayer2AndStatusOrderByCreatedAtDesc(user, "PENDING");
    }

    public Game makeMove(Long gameId, Long userId, MoveRequest moveRequest) {
        Game game = gameRepository.findById(gameId)
                .orElseThrow(() -> new RuntimeException("Game not found"));

        if (!game.getStatus().equals("IN_PROGRESS")) {
            throw new RuntimeException("Game is not in progress");
        }

        // Determine which player is making the move
        boolean isPlayer1 = game.getPlayer1().getId().equals(userId);
        boolean isPlayer2 = game.getPlayer2().getId().equals(userId);

        if (!isPlayer1 && !isPlayer2) {
            throw new RuntimeException("You are not a player in this game");
        }

        String expectedPlayer = isPlayer1 ? "PLAYER1" : "PLAYER2";
        if (!game.getCurrentPlayer().equals(expectedPlayer)) {
            throw new RuntimeException("It's not your turn");
        }

        // Parse board state
        String[][] board = stringToBoard(game.getBoardState(), game.getGridSize());

        // Validate move
        if (moveRequest.getRow() >= game.getGridSize() || moveRequest.getColumn() >= game.getGridSize()) {
            throw new RuntimeException("Invalid move: out of bounds");
        }

        if (board[moveRequest.getRow()][moveRequest.getColumn()] != null) {
            throw new RuntimeException("Invalid move: cell already occupied");
        }

        // Make move
        String symbol = isPlayer1 ? "X" : "O";
        board[moveRequest.getRow()][moveRequest.getColumn()] = symbol;
        game.setBoardState(boardToString(board));

        // Check for win or draw
        String winner = checkWinner(board, game.getGridSize());
        if (winner != null) {
            if (winner.equals("X")) {
                game.setStatus("PLAYER1_WON");
            } else if (winner.equals("O")) {
                game.setStatus("PLAYER2_WON");
            } else {
                game.setStatus("DRAW");
            }
            game.setFinishedAt(LocalDateTime.now());
        } else {
            // Switch player
            game.setCurrentPlayer(isPlayer1 ? "PLAYER2" : "PLAYER1");
        }

        return gameRepository.save(game);
    }

    public List<Game> getGameHistory(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return gameRepository.findByPlayer1OrPlayer2OrderByCreatedAtDesc(user, user);
    }

    public Game getGame(Long gameId) {
        return gameRepository.findById(gameId)
                .orElseThrow(() -> new RuntimeException("Game not found"));
    }

    public Long getUserIdFromUsername(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return user.getId();
    }

    private String checkWinner(String[][] board, int gridSize) {
        // Check rows
        for (int i = 0; i < gridSize; i++) {
            String first = board[i][0];
            if (first != null) {
                boolean win = true;
                for (int j = 1; j < gridSize; j++) {
                    if (!first.equals(board[i][j])) {
                        win = false;
                        break;
                    }
                }
                if (win) return first;
            }
        }

        // Check columns
        for (int j = 0; j < gridSize; j++) {
            String first = board[0][j];
            if (first != null) {
                boolean win = true;
                for (int i = 1; i < gridSize; i++) {
                    if (!first.equals(board[i][j])) {
                        win = false;
                        break;
                    }
                }
                if (win) return first;
            }
        }

        // Check main diagonal
        String first = board[0][0];
        if (first != null) {
            boolean win = true;
            for (int i = 1; i < gridSize; i++) {
                if (!first.equals(board[i][i])) {
                    win = false;
                    break;
                }
            }
            if (win) return first;
        }

        // Check anti-diagonal
        first = board[0][gridSize - 1];
        if (first != null) {
            boolean win = true;
            for (int i = 1; i < gridSize; i++) {
                if (!first.equals(board[i][gridSize - 1 - i])) {
                    win = false;
                    break;
                }
            }
            if (win) return first;
        }

        // Check for draw
        boolean isFull = true;
        for (int i = 0; i < gridSize; i++) {
            for (int j = 0; j < gridSize; j++) {
                if (board[i][j] == null) {
                    isFull = false;
                    break;
                }
            }
            if (!isFull) break;
        }
        if (isFull) return "DRAW";

        return null;
    }

    private String boardToString(String[][] board) {
        StringBuilder sb = new StringBuilder();
        for (String[] row : board) {
            for (String cell : row) {
                sb.append(cell == null ? "." : cell).append(",");
            }
        }
        return sb.toString();
    }

    private String[][] stringToBoard(String boardState, int gridSize) {
        String[][] board = new String[gridSize][gridSize];
        String[] cells = boardState.split(",");
        int index = 0;
        for (int i = 0; i < gridSize; i++) {
            for (int j = 0; j < gridSize; j++) {
                String cell = cells[index++];
                board[i][j] = cell.equals(".") ? null : cell;
            }
        }
        return board;
    }
}

