package com.example.football.service;

import com.example.football.domain.FootballMatch;
import com.example.football.domain.Team;
import com.example.football.dto.StandingResponse;
import com.example.football.mapper.FootballMapper;
import com.example.football.repository.MatchRepository;
import com.example.football.repository.SeasonRepository;
import com.example.football.repository.SeasonTeamRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class StandingService {

    private final SeasonRepository seasonRepository;
    private final SeasonTeamRepository seasonTeamRepository;
    private final MatchRepository matchRepository;
    private final FootballMapper mapper;

    public List<StandingResponse> getStandings(Long seasonId) {
        if (!seasonRepository.existsById(seasonId)) {
            throw new com.example.football.exception.ResourceNotFoundException("Season", seasonId);
        }
        return calculate(
                seasonTeamRepository.findTeamsBySeasonId(seasonId),
                matchRepository.findFinishedBySeasonId(seasonId));
    }

    public List<StandingResponse> calculate(List<Team> teams, List<FootballMatch> finishedMatches) {
        Map<Long, Row> rows = new LinkedHashMap<>();
        teams.forEach(team -> rows.put(team.getId(), new Row(team)));

        finishedMatches.forEach(match -> {
            Row home = rows.get(match.getHomeTeam().getId());
            Row away = rows.get(match.getAwayTeam().getId());
            if (home == null || away == null) {
                return;
            }
            home.played++;
            away.played++;
            home.goalsFor += match.getHomeScore();
            home.goalsAgainst += match.getAwayScore();
            away.goalsFor += match.getAwayScore();
            away.goalsAgainst += match.getHomeScore();

            if (match.getHomeScore() > match.getAwayScore()) {
                home.wins++;
                away.losses++;
                home.points += 3;
            } else if (match.getHomeScore() < match.getAwayScore()) {
                away.wins++;
                home.losses++;
                away.points += 3;
            } else {
                home.draws++;
                away.draws++;
                home.points++;
                away.points++;
            }
        });

        Comparator<Row> order = Comparator.comparingInt((Row row) -> row.points).reversed()
                .thenComparing(Comparator.comparingInt(Row::goalDifference).reversed())
                .thenComparing(Comparator.comparingInt((Row row) -> row.goalsFor).reversed())
                .thenComparing(row -> row.team.getName(), String.CASE_INSENSITIVE_ORDER);

        List<Row> sorted = rows.values().stream().sorted(order).toList();
        return java.util.stream.IntStream.range(0, sorted.size())
                .mapToObj(index -> sorted.get(index).toResponse(index + 1, mapper))
                .toList();
    }

    private static final class Row {
        private final Team team;
        private int played;
        private int wins;
        private int draws;
        private int losses;
        private int goalsFor;
        private int goalsAgainst;
        private int points;

        private Row(Team team) {
            this.team = team;
        }

        private int goalDifference() {
            return goalsFor - goalsAgainst;
        }

        private StandingResponse toResponse(int position, FootballMapper mapper) {
            return new StandingResponse(position, mapper.toResponse(team), played, wins, draws, losses,
                    goalsFor, goalsAgainst, goalDifference(), points);
        }
    }
}
