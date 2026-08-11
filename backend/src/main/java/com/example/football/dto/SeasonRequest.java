package com.example.football.dto;

import com.example.football.domain.SeasonStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record SeasonRequest(
        @NotBlank @Size(max = 80) String name,
        @NotNull LocalDate startDate,
        @NotNull LocalDate endDate,
        @NotNull SeasonStatus status,
        @NotNull @Positive Long championshipId
) {
}

