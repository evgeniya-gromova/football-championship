package com.example.football.service;

import com.example.football.domain.FootballMatch;
import com.example.football.domain.MatchEvent;
import com.example.football.domain.MatchEventType;
import com.example.football.domain.Player;
import com.example.football.dto.MatchEventRequest;
import com.example.football.dto.MatchEventResponse;
import com.example.football.exception.BusinessRuleException;
import com.example.football.exception.ResourceNotFoundException;
import com.example.football.mapper.FootballMapper;
import com.example.football.repository.MatchEventRepository;
import com.example.football.repository.MatchRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MatchEventService {

    private final MatchEventRepository eventRepository;
    private final MatchRepository matchRepository;
    private final PlayerService playerService;
    private final FootballMapper mapper;

    public List<MatchEventResponse> findByMatch(Long matchId) {
        requireMatch(matchId, false);
        return eventRepository.findByMatchIdOrderByMinuteAscIdAsc(matchId).stream()
                .map(mapper::toResponse)
                .toList();
    }

    @Transactional
    public MatchEventResponse create(Long matchId, MatchEventRequest request) {
        FootballMatch match = requireMatch(matchId, true);
        Player player = playerService.require(request.playerId());
        validatePlayer(match, player, true);
        MatchEvent event = mapper.toEntity(request);
        event.setMatch(match);
        event.setPlayer(player);
        MatchEvent saved = eventRepository.saveAndFlush(event);
        recalculateScore(match);
        return mapper.toResponse(saved);
    }

    @Transactional
    public MatchEventResponse update(Long id, MatchEventRequest request) {
        MatchEvent event = require(id);
        FootballMatch match = requireMatch(event.getMatch().getId(), true);
        Player player = playerService.require(request.playerId());
        validatePlayer(match, player, !event.getPlayer().getId().equals(player.getId()));
        mapper.update(request, event);
        event.setMatch(match);
        event.setPlayer(player);
        MatchEvent saved = eventRepository.saveAndFlush(event);
        recalculateScore(match);
        return mapper.toResponse(saved);
    }

    @Transactional
    public void delete(Long id) {
        MatchEvent event = require(id);
        FootballMatch match = requireMatch(event.getMatch().getId(), true);
        eventRepository.delete(event);
        eventRepository.flush();
        recalculateScore(match);
    }

    private MatchEvent require(Long id) {
        return eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Match event", id));
    }

    private FootballMatch requireMatch(Long id, boolean lock) {
        return (lock ? matchRepository.findLockedById(id) : matchRepository.findById(id))
                .orElseThrow(() -> new ResourceNotFoundException("Match", id));
    }

    private void validatePlayer(FootballMatch match, Player player, boolean mustBeActive) {
        Long teamId = player.getTeam().getId();
        if (!teamId.equals(match.getHomeTeam().getId()) && !teamId.equals(match.getAwayTeam().getId())) {
            throw BusinessRuleException.validation(
                    "Invalid match event", "playerId", "Player must belong to one of the match teams");
        }
        if (mustBeActive && player.isRetired()) {
            throw BusinessRuleException.validation(
                    "Invalid match event", "playerId", "A retired player cannot be selected for a new event");
        }
    }

    private void recalculateScore(FootballMatch match) {
        int homeScore = 0;
        int awayScore = 0;
        for (MatchEvent event : eventRepository.findAllForScore(match.getId())) {
            if (event.getType() != MatchEventType.GOAL) {
                continue;
            }
            if (event.getPlayer().getTeam().getId().equals(match.getHomeTeam().getId())) {
                homeScore++;
            } else if (event.getPlayer().getTeam().getId().equals(match.getAwayTeam().getId())) {
                awayScore++;
            }
        }
        match.setHomeScore(homeScore);
        match.setAwayScore(awayScore);
        matchRepository.save(match);
    }
}

