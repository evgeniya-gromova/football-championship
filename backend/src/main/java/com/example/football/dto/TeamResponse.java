package com.example.football.dto;

public record TeamResponse(
        Long id,
        String name,
        String shortName,
        String city,
        String country,
        int foundedYear,
        String logoUrl
) {
}

