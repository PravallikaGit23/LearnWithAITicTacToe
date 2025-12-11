package com.tictactoe.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public class MoveRequest {
    @NotNull(message = "Row is required")
    @Min(value = 0, message = "Row must be non-negative")
    private Integer row;

    @NotNull(message = "Column is required")
    @Min(value = 0, message = "Column must be non-negative")
    private Integer column;

    public MoveRequest() {}

    public MoveRequest(Integer row, Integer column) {
        this.row = row;
        this.column = column;
    }

    public Integer getRow() {
        return row;
    }

    public void setRow(Integer row) {
        this.row = row;
    }

    public Integer getColumn() {
        return column;
    }

    public void setColumn(Integer column) {
        this.column = column;
    }
}

