package com.example.football.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record SeasonTeamRequest(@NotNull @Positive Long teamId) {
}

