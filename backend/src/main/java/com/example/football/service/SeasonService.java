package com.example.football.service;

import com.example.football.domain.Season;
import com.example.football.domain.SeasonStatus;
import com.example.football.domain.SeasonTeam;
import com.example.football.domain.Team;
import com.example.football.dto.SeasonRequest;
import com.example.football.dto.SeasonResponse;
import com.example.football.dto.TeamResponse;
import com.example.football.exception.BusinessRuleException;
import com.example.football.exception.ResourceNotFoundException;
import com.example.football.mapper.FootballMapper;
import com.example.football.repository.MatchRepository;
import com.example.football.repository.SeasonRepository;
import com.example.football.repository.SeasonTeamRepository;
import com.example.football.repository.TeamRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class SeasonService {

    private final SeasonRepository seasonRepository;
    private final SeasonTeamRepository seasonTeamRepository;
    private final TeamRepository teamRepository;
    private final MatchRepository matchRepository;
    private final ChampionshipService championshipService;
    private final FootballMapper mapper;

    public List<SeasonResponse> findAll(Long championshipId, SeasonStatus status) {
        List<Season> seasons = championshipId == null
                ? seasonRepository.findAllByOrderByStartDateDesc()
                : seasonRepository.findByChampionshipIdOrderByStartDateDesc(championshipId);
        return seasons.stream()
                .filter(season -> status == null || season.getStatus() == status)
                .map(mapper::toResponse)
                .toList();
    }

    public SeasonResponse findById(Long id) {
        return mapper.toResponse(require(id));
    }

    public List<TeamResponse> findTeams(Long seasonId) {
        require(seasonId);
        return seasonTeamRepository.findTeamsBySeasonId(seasonId).stream()
                .map(mapper::toResponse)
                .toList();
    }

    @Transactional
    public SeasonResponse create(SeasonRequest request) {
        validateDates(request);
        Season season = mapper.toEntity(request);
        season.setChampionship(championshipService.require(request.championshipId()));
        activateExclusively(season, 0L);
        Season saved = seasonRepository.saveAndFlush(season);
        return mapper.toResponse(saved);
    }

    @Transactional
    public SeasonResponse update(Long id, SeasonRequest request) {
        validateDates(request);
        Season season = require(id);
        var championship = championshipService.require(request.championshipId());
        if (request.status() == SeasonStatus.ACTIVE) {
            seasonRepository.finishOtherActive(championship.getId(), id);
        }
        mapper.update(request, season);
        season.setChampionship(championship);
        Season saved = seasonRepository.saveAndFlush(season);
        return mapper.toResponse(saved);
    }

    @Transactional
    public TeamResponse addTeam(Long seasonId, Long teamId) {
        Season season = require(seasonId);
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new ResourceNotFoundException("Team", teamId));
        if (seasonTeamRepository.existsBySeasonIdAndTeamId(seasonId, teamId)) {
            throw BusinessRuleException.conflict("Team already participates in this season");
        }
        SeasonTeam link = new SeasonTeam();
        link.setSeason(season);
        link.setTeam(team);
        seasonTeamRepository.save(link);
        return mapper.toResponse(team);
    }

    @Transactional
    public void removeTeam(Long seasonId, Long teamId) {
        require(seasonId);
        SeasonTeam link = seasonTeamRepository.findBySeasonIdAndTeamId(seasonId, teamId)
                .orElseThrow(() -> new ResourceNotFoundException("Season team", teamId));
        if (matchRepository.existsBySeasonIdAndHomeTeamIdOrSeasonIdAndAwayTeamId(
                seasonId, teamId, seasonId, teamId)) {
            throw BusinessRuleException.conflict("Team cannot be removed because it already has matches in this season");
        }
        seasonTeamRepository.delete(link);
    }

    @Transactional
    public void delete(Long id) {
        Season season = require(id);
        if (matchRepository.existsBySeasonId(id)) {
            throw BusinessRuleException.conflict("Season cannot be deleted while it has matches");
        }
        seasonTeamRepository.deleteAllBySeasonId(id);
        seasonRepository.delete(season);
    }

    Season require(Long id) {
        return seasonRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Season", id));
    }

    private void validateDates(SeasonRequest request) {
        if (request.endDate().isBefore(request.startDate())) {
            throw BusinessRuleException.validation(
                    "Invalid season dates", "endDate", "End date must not be before start date");
        }
    }

    private void activateExclusively(Season season, Long exceptId) {
        if (season.getStatus() == SeasonStatus.ACTIVE) {
            seasonRepository.finishOtherActive(season.getChampionship().getId(), exceptId);
        }
    }
}
