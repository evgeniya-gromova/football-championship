package com.example.football.controller;

import com.example.football.dto.ChampionshipRequest;
import com.example.football.dto.ChampionshipResponse;
import com.example.football.service.ChampionshipService;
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
@RequestMapping("/api/championships")
@RequiredArgsConstructor
public class ChampionshipController {

    private final ChampionshipService service;

    @GetMapping
    public List<ChampionshipResponse> findAll(
            @RequestParam(required = false, name = "q") String query,
            @RequestParam(required = false) Boolean active
    ) {
        return service.findAll(query, active);
    }

    @GetMapping("/{id}")
    public ChampionshipResponse findById(@PathVariable Long id) {
        return service.findById(id);
    }

    @PostMapping
    public ResponseEntity<ChampionshipResponse> create(@Valid @RequestBody ChampionshipRequest request) {
        ChampionshipResponse created = service.create(request);
        return ResponseEntity.created(URI.create("/api/championships/" + created.id())).body(created);
    }

    @PutMapping("/{id}")
    public ChampionshipResponse update(@PathVariable Long id, @Valid @RequestBody ChampionshipRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}

