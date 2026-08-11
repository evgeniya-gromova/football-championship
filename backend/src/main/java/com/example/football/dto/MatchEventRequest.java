package com.example.football.dto;

import com.example.football.domain.MatchEventType;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record MatchEventRequest(
        @NotNull @Positive Long playerId,
        @Min(0) @Max(130) int minute,
        @NotNull MatchEventType type,
        @Size(max = 500) String description
) {
}

