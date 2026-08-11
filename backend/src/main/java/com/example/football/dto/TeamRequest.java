package com.example.football.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record TeamRequest(
        @NotBlank @Size(max = 120) String name,
        @NotBlank @Size(max = 12) String shortName,
        @NotBlank @Size(max = 80) String city,
        @NotBlank @Size(max = 80) String country,
        @Min(1850) @Max(2100) int foundedYear,
        @Size(max = 500) String logoUrl
) {
}

