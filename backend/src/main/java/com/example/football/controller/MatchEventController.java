package com.example.football.controller;

import com.example.football.dto.MatchEventRequest;
import com.example.football.dto.MatchEventResponse;
import com.example.football.service.MatchEventService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class MatchEventController {

    private final MatchEventService service;

    @GetMapping("/matches/{matchId}/events")
    public List<MatchEventResponse> findByMatch(@PathVariable Long matchId) {
        return service.findByMatch(matchId);
    }

    @PostMapping("/matches/{matchId}/events")
    public ResponseEntity<MatchEventResponse> create(
            @PathVariable Long matchId,
            @Valid @RequestBody MatchEventRequest request
    ) {
        MatchEventResponse created = service.create(matchId, request);
        return ResponseEntity.created(URI.create("/api/match-events/" + created.id())).body(created);
    }

    @PutMapping("/match-events/{id}")
    public MatchEventResponse update(@PathVariable Long id, @Valid @RequestBody MatchEventRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/match-events/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}

