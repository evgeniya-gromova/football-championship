package com.example.football.service;

import com.example.football.domain.FootballMatch;
import com.example.football.domain.MatchStatus;
import com.example.football.dto.MatchRequest;
import com.example.football.dto.MatchResponse;
import com.example.football.exception.BusinessRuleException;
import com.example.football.exception.ResourceNotFoundException;
import com.example.football.mapper.FootballMapper;
import com.example.football.repository.MatchEventRepository;
import com.example.football.repository.MatchRepository;
import com.example.football.repository.SeasonTeamRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MatchService {

    private final MatchRepository matchRepository;
    private final MatchEventRepository eventRepository;
    private final SeasonTeamRepository seasonTeamRepository;
    private final SeasonService seasonService;
    private final TeamService teamService;
    private final FootballMapper mapper;

    public List<MatchResponse> findAll(Long seasonId, Long teamId, MatchStatus status) {
        Specification<FootballMatch> specification = Specification.where(null);
        if (seasonId != null) {
            specification = specification.and((root, query, cb) ->
                    cb.equal(root.get("season").get("id"), seasonId));
        }
        if (teamId != null) {
            specification = specification.and((root, query, cb) -> cb.or(
                    cb.equal(root.get("homeTeam").get("id"), teamId),
                    cb.equal(root.get("awayTeam").get("id"), teamId)));
        }
        if (status != null) {
            specification = specification.and((root, query, cb) ->
                    cb.equal(root.get("status"), status));
        }
        return matchRepository.findAll(specification, Sort.by(Sort.Direction.ASC, "scheduledAt")).stream()
                .map(mapper::toResponse)
                .toList();
    }

    public MatchResponse findById(Long id) {
        return mapper.toResponse(require(id));
    }

    @Transactional
    public MatchResponse create(MatchRequest request) {
        validate(request);
        FootballMatch match = mapper.toEntity(request);
        applyReferences(match, request);
        match.setHomeScore(0);
        match.setAwayScore(0);
        return mapper.toResponse(matchRepository.save(match));
    }

    @Transactional
    public MatchResponse update(Long id, MatchRequest request) {
        FootballMatch match = require(id);
        boolean participantsChanged = !match.getSeason().getId().equals(request.seasonId())
                || !match.getHomeTeam().getId().equals(request.homeTeamId())
                || !match.getAwayTeam().getId().equals(request.awayTeamId());
        if (participantsChanged && eventRepository.existsByMatchId(id)) {
            throw BusinessRuleException.conflict("Season and teams cannot be changed after match events have been recorded");
        }
        validate(request);
        mapper.update(request, match);
        applyReferences(match, request);
        return mapper.toResponse(matchRepository.save(match));
    }

    @Transactional
    public void delete(Long id) {
        matchRepository.delete(require(id));
    }

    FootballMatch require(Long id) {
        return matchRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Match", id));
    }

    private void validate(MatchRequest request) {
        if (request.homeTeamId().equals(request.awayTeamId())) {
            throw BusinessRuleException.validation(
                    "Invalid match data", "awayTeamId", "Home and away teams must be different");
        }
        seasonService.require(request.seasonId());
        if (!seasonTeamRepository.existsBySeasonIdAndTeamId(request.seasonId(), request.homeTeamId())) {
            throw BusinessRuleException.validation(
                    "Invalid match data", "homeTeamId", "Home team must participate in the selected season");
        }
        if (!seasonTeamRepository.existsBySeasonIdAndTeamId(request.seasonId(), request.awayTeamId())) {
            throw BusinessRuleException.validation(
                    "Invalid match data", "awayTeamId", "Away team must participate in the selected season");
        }
    }

    private void applyReferences(FootballMatch match, MatchRequest request) {
        match.setSeason(seasonService.require(request.seasonId()));
        match.setHomeTeam(teamService.require(request.homeTeamId()));
        match.setAwayTeam(teamService.require(request.awayTeamId()));
    }
}

