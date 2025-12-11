package com.tictactoe.entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.util.List;

@Entity
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String username;

    @Column(nullable = false)
    @JsonIgnore
    private String password;

    @Column(unique = true, nullable = false)
    private String email;

    @OneToMany(mappedBy = "player1", cascade = CascadeType.ALL)
    @JsonIgnore
    private List<Game> gamesAsPlayer1;

    @OneToMany(mappedBy = "player2", cascade = CascadeType.ALL)
    @JsonIgnore
    private List<Game> gamesAsPlayer2;

    public User() {}

    public User(String username, String password, String email) {
        this.username = username;
        this.password = password;
        this.email = email;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public List<Game> getGamesAsPlayer1() {
        return gamesAsPlayer1;
    }

    public void setGamesAsPlayer1(List<Game> gamesAsPlayer1) {
        this.gamesAsPlayer1 = gamesAsPlayer1;
    }

    public List<Game> getGamesAsPlayer2() {
        return gamesAsPlayer2;
    }

    public void setGamesAsPlayer2(List<Game> gamesAsPlayer2) {
        this.gamesAsPlayer2 = gamesAsPlayer2;
    }
}

