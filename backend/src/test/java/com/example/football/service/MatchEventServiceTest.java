package com.example.football.service;

import com.example.football.domain.FootballMatch;
import com.example.football.domain.MatchEvent;
import com.example.football.domain.MatchEventType;
import com.example.football.domain.Player;
import com.example.football.domain.Team;
import com.example.football.dto.MatchEventRequest;
import com.example.football.dto.MatchEventResponse;
import com.example.football.exception.BusinessRuleException;
import com.example.football.mapper.FootballMapper;
import com.example.football.repository.MatchEventRepository;
import com.example.football.repository.MatchRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class MatchEventServiceTest {

    @Mock
    private MatchEventRepository eventRepository;
    @Mock
    private MatchRepository matchRepository;
    @Mock
    private PlayerService playerService;
    @Mock
    private FootballMapper mapper;

    private MatchEventService service;

    @BeforeEach
    void setUp() {
        service = new MatchEventService(eventRepository, matchRepository, playerService, mapper);
    }

    @Test
    void addingGoalRecalculatesScoreFromAllGoalEvents() {
        Team home = team(1L);
        Team away = team(2L);
        FootballMatch match = match(10L, home, away);
        Player scorer = player(7L, home, false);
        MatchEvent goal = event(match, scorer, MatchEventType.GOAL);
        MatchEvent card = event(match, scorer, MatchEventType.YELLOW_CARD);
        MatchEventRequest request = new MatchEventRequest(7L, 32, MatchEventType.GOAL, null);
        MatchEventResponse response = new MatchEventResponse(20L, 10L, 7L, "Test Player", 1L, "Home", 32, MatchEventType.GOAL, null);

        when(matchRepository.findLockedById(10L)).thenReturn(Optional.of(match));
        when(playerService.require(7L)).thenReturn(scorer);
        when(mapper.toEntity(request)).thenReturn(goal);
        when(eventRepository.saveAndFlush(goal)).thenReturn(goal);
        when(eventRepository.findAllForScore(10L)).thenReturn(List.of(goal, card));
        when(mapper.toResponse(goal)).thenReturn(response);

        assertThat(service.create(10L, request)).isEqualTo(response);
        assertThat(match.getHomeScore()).isEqualTo(1);
        assertThat(match.getAwayScore()).isZero();
        verify(matchRepository).save(match);
    }

    @Test
    void retiredPlayerCannotBeUsedForNewEvent() {
        Team home = team(1L);
        FootballMatch match = match(10L, home, team(2L));
        Player retired = player(7L, home, true);
        MatchEventRequest request = new MatchEventRequest(7L, 12, MatchEventType.GOAL, null);
        when(matchRepository.findLockedById(10L)).thenReturn(Optional.of(match));
        when(playerService.require(7L)).thenReturn(retired);

        assertThatThrownBy(() -> service.create(10L, request))
                .isInstanceOf(BusinessRuleException.class)
                .satisfies(error -> assertThat(((BusinessRuleException) error).getFieldErrors().get("playerId"))
                        .contains("retired player"));
    }

    private Team team(Long id) {
        Team team = new Team();
        team.setId(id);
        team.setName(id == 1L ? "Home" : "Away");
        return team;
    }

    private Player player(Long id, Team team, boolean retired) {
        Player player = new Player();
        player.setId(id);
        player.setFirstName("Test");
        player.setLastName("Player");
        player.setTeam(team);
        player.setRetired(retired);
        return player;
    }

    private FootballMatch match(Long id, Team home, Team away) {
        FootballMatch match = new FootballMatch();
        match.setId(id);
        match.setHomeTeam(home);
        match.setAwayTeam(away);
        return match;
    }

    private MatchEvent event(FootballMatch match, Player player, MatchEventType type) {
        MatchEvent event = new MatchEvent();
        event.setId(20L);
        event.setMatch(match);
        event.setPlayer(player);
        event.setMinute(32);
        event.setType(type);
        return event;
    }
}
