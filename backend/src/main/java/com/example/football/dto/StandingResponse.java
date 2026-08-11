package com.example.football.dto;

public record StandingResponse(
        int position,
        TeamResponse team,
        int played,
        int wins,
        int draws,
        int losses,
        int goalsFor,
        int goalsAgainst,
        int goalDifference,
        int points
) {
}

