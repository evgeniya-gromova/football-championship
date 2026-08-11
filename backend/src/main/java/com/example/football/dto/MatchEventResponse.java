package com.example.football.dto;

import com.example.football.domain.MatchEventType;

public record MatchEventResponse(
        Long id,
        Long matchId,
        Long playerId,
        String playerName,
        Long teamId,
        String teamName,
        int minute,
        MatchEventType type,
        String description
) {
}

