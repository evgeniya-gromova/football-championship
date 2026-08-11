package com.example.football.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ChampionshipRequest(
        @NotBlank @Size(max = 120) String name,
        @NotBlank @Size(max = 80) String country,
        @Size(max = 5_000) String description,
        boolean active
) {
}

