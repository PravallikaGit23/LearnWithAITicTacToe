package com.tictactoe.repository;

import com.tictactoe.entity.Game;
import com.tictactoe.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface GameRepository extends JpaRepository<Game, Long> {
    List<Game> findByPlayer1OrPlayer2OrderByCreatedAtDesc(User player1, User player2);
    
    // Add this method for pending invitations
    List<Game> findByPlayer2AndStatusOrderByCreatedAtDesc(User player2, String status);
}

