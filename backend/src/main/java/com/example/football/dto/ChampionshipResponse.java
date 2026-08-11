package com.example.football.dto;

public record ChampionshipResponse(
        Long id,
        String name,
        String country,
        String description,
        boolean active
) {
}

