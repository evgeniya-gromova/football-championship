package com.example.football.service;

import com.example.football.domain.Team;
import com.example.football.dto.TeamRequest;
import com.example.football.dto.TeamResponse;
import com.example.football.exception.BusinessRuleException;
import com.example.football.exception.ResourceNotFoundException;
import com.example.football.mapper.FootballMapper;
import com.example.football.repository.MatchRepository;
import com.example.football.repository.PlayerRepository;
import com.example.football.repository.SeasonTeamRepository;
import com.example.football.repository.TeamRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TeamService {

    private final TeamRepository teamRepository;
    private final PlayerRepository playerRepository;
    private final SeasonTeamRepository seasonTeamRepository;
    private final MatchRepository matchRepository;
    private final FootballMapper mapper;

    public List<TeamResponse> findAll(String query) {
        String normalized = query == null ? "" : query.strip().toLowerCase(Locale.ROOT);
        return teamRepository.findAllByOrderByNameAsc().stream()
                .filter(team -> normalized.isEmpty()
                        || team.getName().toLowerCase(Locale.ROOT).contains(normalized)
                        || team.getCity().toLowerCase(Locale.ROOT).contains(normalized))
                .map(mapper::toResponse)
                .toList();
    }

    public TeamResponse findById(Long id) {
        return mapper.toResponse(require(id));
    }

    @Transactional
    public TeamResponse create(TeamRequest request) {
        return mapper.toResponse(teamRepository.save(mapper.toEntity(request)));
    }

    @Transactional
    public TeamResponse update(Long id, TeamRequest request) {
        Team team = require(id);
        mapper.update(request, team);
        return mapper.toResponse(teamRepository.save(team));
    }

    @Transactional
    public void delete(Long id) {
        Team team = require(id);
        if (playerRepository.existsByTeamId(id)
                || seasonTeamRepository.existsByTeamId(id)
                || matchRepository.existsByHomeTeamIdOrAwayTeamId(id, id)) {
            throw BusinessRuleException.conflict("Team cannot be deleted while it has players, seasons, or matches");
        }
        teamRepository.delete(team);
    }

    Team require(Long id) {
        return teamRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Team", id));
    }
}

