package com.example.football.dto;

import com.example.football.domain.SeasonStatus;

import java.time.LocalDate;

public record SeasonResponse(
        Long id,
        String name,
        LocalDate startDate,
        LocalDate endDate,
        SeasonStatus status,
        Long championshipId,
        String championshipName
) {
}

