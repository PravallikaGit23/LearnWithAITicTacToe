package com.tictactoe.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public class GameRequest {
    @NotNull(message = "Player 2 ID is required")
    private Long player2Id;

    @NotNull(message = "Grid size is required")
    @Min(value = 3, message = "Grid size must be at least 3")
    private Integer gridSize;

    public GameRequest() {}

    public GameRequest(Long player2Id, Integer gridSize) {
        this.player2Id = player2Id;
        this.gridSize = gridSize;
    }

    public Long getPlayer2Id() {
        return player2Id;
    }

    public void setPlayer2Id(Long player2Id) {
        this.player2Id = player2Id;
    }

    public Integer getGridSize() {
        return gridSize;
    }

    public void setGridSize(Integer gridSize) {
        this.gridSize = gridSize;
    }
}

