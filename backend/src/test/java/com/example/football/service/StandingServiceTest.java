package com.example.football.service;

import com.example.football.domain.FootballMatch;
import com.example.football.domain.Team;
import com.example.football.dto.TeamResponse;
import com.example.football.mapper.FootballMapper;
import com.example.football.repository.MatchRepository;
import com.example.football.repository.SeasonRepository;
import com.example.football.repository.SeasonTeamRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class StandingServiceTest {

    @Mock
    private SeasonRepository seasonRepository;
    @Mock
    private SeasonTeamRepository seasonTeamRepository;
    @Mock
    private MatchRepository matchRepository;
    @Mock
    private FootballMapper mapper;

    private StandingService service;

    @BeforeEach
    void setUp() {
        service = new StandingService(seasonRepository, seasonTeamRepository, matchRepository, mapper);
    }

    @Test
    void calculatesPointsGoalDifferenceAndTieBreakers() {
        Team alpha = team(1L, "Alpha");
        Team beta = team(2L, "Beta");
        Team gamma = team(3L, "Gamma");
        when(mapper.toResponse(alpha)).thenReturn(response(alpha));
        when(mapper.toResponse(beta)).thenReturn(response(beta));
        when(mapper.toResponse(gamma)).thenReturn(response(gamma));

        FootballMatch alphaBeta = match(alpha, beta, 2, 0);
        FootballMatch gammaAlpha = match(gamma, alpha, 1, 1);
        FootballMatch betaGamma = match(beta, gamma, 3, 0);

        var result = service.calculate(List.of(alpha, beta, gamma), List.of(alphaBeta, gammaAlpha, betaGamma));

        assertThat(result).extracting(row -> row.team().name())
                .containsExactly("Alpha", "Beta", "Gamma");
        assertThat(result.getFirst().points()).isEqualTo(4);
        assertThat(result.getFirst().goalDifference()).isEqualTo(2);
        assertThat(result.get(1).points()).isEqualTo(3);
        assertThat(result.get(2).draws()).isEqualTo(1);
        assertThat(result).extracting(row -> row.position()).containsExactly(1, 2, 3);
    }

    private Team team(Long id, String name) {
        Team team = new Team();
        team.setId(id);
        team.setName(name);
        team.setShortName(name.substring(0, 1));
        team.setCity(name);
        team.setCountry("Test");
        team.setFoundedYear(2000);
        return team;
    }

    private TeamResponse response(Team team) {
        return new TeamResponse(team.getId(), team.getName(), team.getShortName(), team.getCity(),
                team.getCountry(), team.getFoundedYear(), null);
    }

    private FootballMatch match(Team home, Team away, int homeScore, int awayScore) {
        FootballMatch match = new FootballMatch();
        match.setHomeTeam(home);
        match.setAwayTeam(away);
        match.setHomeScore(homeScore);
        match.setAwayScore(awayScore);
        return match;
    }
}

