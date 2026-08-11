package com.example.football.dto;

import com.example.football.domain.PlayerPosition;

import java.time.LocalDate;

public record PlayerResponse(
        Long id,
        String firstName,
        String lastName,
        LocalDate dateOfBirth,
        PlayerPosition position,
        int jerseyNumber,
        Long teamId,
        String teamName,
        boolean retired,
        long matches,
        long goals,
        long yellowCards,
        long redCards
) {
    public String fullName() {
        return firstName + " " + lastName;
    }
}

