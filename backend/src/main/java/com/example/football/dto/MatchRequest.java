package com.example.football.dto;

import com.example.football.domain.MatchStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.time.OffsetDateTime;

public record MatchRequest(
        @NotNull @Positive Long seasonId,
        @NotNull @Positive Long homeTeamId,
        @NotNull @Positive Long awayTeamId,
        @NotNull OffsetDateTime scheduledAt,
        @NotNull MatchStatus status,
        @Size(max = 160) String stadium
) {
}

