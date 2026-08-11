package com.example.football.dto;

import com.example.football.domain.MatchStatus;

import java.time.OffsetDateTime;

public record MatchResponse(
        Long id,
        Long seasonId,
        String seasonName,
        Long homeTeamId,
        String homeTeamName,
        Long awayTeamId,
        String awayTeamName,
        OffsetDateTime scheduledAt,
        MatchStatus status,
        int homeScore,
        int awayScore,
        String stadium
) {
}

