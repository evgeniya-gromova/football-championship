package com.example.football.controller;

import com.example.football.domain.SeasonStatus;
import com.example.football.dto.SeasonRequest;
import com.example.football.dto.SeasonResponse;
import com.example.football.dto.SeasonTeamRequest;
import com.example.football.dto.TeamResponse;
import com.example.football.service.SeasonService;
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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/seasons")
@RequiredArgsConstructor
public class SeasonController {

    private final SeasonService service;

    @GetMapping
    public List<SeasonResponse> findAll(
            @RequestParam(required = false) Long championshipId,
            @RequestParam(required = false) SeasonStatus status
    ) {
        return service.findAll(championshipId, status);
    }

    @GetMapping("/{id}")
    public SeasonResponse findById(@PathVariable Long id) {
        return service.findById(id);
    }

    @PostMapping
    public ResponseEntity<SeasonResponse> create(@Valid @RequestBody SeasonRequest request) {
        SeasonResponse created = service.create(request);
        return ResponseEntity.created(URI.create("/api/seasons/" + created.id())).body(created);
    }

    @PutMapping("/{id}")
    public SeasonResponse update(@PathVariable Long id, @Valid @RequestBody SeasonRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/teams")
    public List<TeamResponse> findTeams(@PathVariable Long id) {
        return service.findTeams(id);
    }

    @PostMapping("/{id}/teams")
    public ResponseEntity<TeamResponse> addTeam(
            @PathVariable Long id,
            @Valid @RequestBody SeasonTeamRequest request
    ) {
        TeamResponse added = service.addTeam(id, request.teamId());
        return ResponseEntity.created(URI.create("/api/seasons/" + id + "/teams/" + added.id())).body(added);
    }

    @DeleteMapping("/{id}/teams/{teamId}")
    public ResponseEntity<Void> removeTeam(@PathVariable Long id, @PathVariable Long teamId) {
        service.removeTeam(id, teamId);
        return ResponseEntity.noContent().build();
    }
}

