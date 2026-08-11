package com.example.football.controller;

import com.example.football.dto.StandingResponse;
import com.example.football.service.StandingService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/seasons")
@RequiredArgsConstructor
public class StandingController {

    private final StandingService service;

    @GetMapping("/{seasonId}/standings")
    public List<StandingResponse> getStandings(@PathVariable Long seasonId) {
        return service.getStandings(seasonId);
    }
}

