package com.example.football.service;

import com.example.football.domain.MatchEventType;
import com.example.football.domain.Player;
import com.example.football.dto.PlayerRequest;
import com.example.football.dto.PlayerResponse;
import com.example.football.exception.BusinessRuleException;
import com.example.football.exception.ResourceNotFoundException;
import com.example.football.mapper.FootballMapper;
import com.example.football.repository.MatchEventRepository;
import com.example.football.repository.PlayerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PlayerService {

    private final PlayerRepository playerRepository;
    private final MatchEventRepository eventRepository;
    private final TeamService teamService;
    private final FootballMapper mapper;

    public List<PlayerResponse> findAll(String query, Boolean retired, Long teamId) {
        List<Player> source;
        if (teamId != null) {
            source = retired != null && !retired
                    ? playerRepository.findByTeamIdAndRetiredFalseOrderByLastNameAscFirstNameAsc(teamId)
                    : playerRepository.findByTeamIdOrderByLastNameAscFirstNameAsc(teamId);
        } else if (retired != null) {
            source = playerRepository.findByRetiredOrderByLastNameAscFirstNameAsc(retired);
        } else {
            source = playerRepository.findAllByOrderByLastNameAscFirstNameAsc();
        }
        String normalized = query == null ? "" : query.strip().toLowerCase(Locale.ROOT);
        return source.stream()
                .filter(player -> retired == null || player.isRetired() == retired)
                .filter(player -> normalized.isEmpty()
                        || (player.getFirstName() + " " + player.getLastName()).toLowerCase(Locale.ROOT).contains(normalized))
                .map(this::withStatistics)
                .toList();
    }

    public PlayerResponse findById(Long id) {
        return withStatistics(require(id));
    }

    @Transactional
    public PlayerResponse create(PlayerRequest request) {
        Player player = mapper.toEntity(request);
        player.setTeam(teamService.require(request.teamId()));
        return withStatistics(playerRepository.save(player));
    }

    @Transactional
    public PlayerResponse update(Long id, PlayerRequest request) {
        Player player = require(id);
        if (!player.getTeam().getId().equals(request.teamId()) && eventRepository.existsByPlayerId(id)) {
            throw BusinessRuleException.conflict(
                    "Player team cannot be changed after match events have been recorded; retire the player instead");
        }
        mapper.update(request, player);
        player.setTeam(teamService.require(request.teamId()));
        return withStatistics(playerRepository.save(player));
    }

    @Transactional
    public void delete(Long id) {
        Player player = require(id);
        if (eventRepository.existsByPlayerId(id)) {
            throw BusinessRuleException.conflict("Player cannot be deleted while match events reference them; mark the player as retired");
        }
        playerRepository.delete(player);
    }

    Player require(Long id) {
        return playerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Player", id));
    }

    private PlayerResponse withStatistics(Player player) {
        PlayerResponse base = mapper.toResponse(player);
        return new PlayerResponse(
                base.id(), base.firstName(), base.lastName(), base.dateOfBirth(), base.position(),
                base.jerseyNumber(), base.teamId(), base.teamName(), base.retired(),
                eventRepository.countDistinctMatchesByPlayerId(player.getId()),
                eventRepository.countByPlayerIdAndType(player.getId(), MatchEventType.GOAL),
                eventRepository.countByPlayerIdAndType(player.getId(), MatchEventType.YELLOW_CARD),
                eventRepository.countByPlayerIdAndType(player.getId(), MatchEventType.RED_CARD));
    }
}
