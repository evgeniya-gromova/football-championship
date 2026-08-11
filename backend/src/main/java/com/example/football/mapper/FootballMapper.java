package com.example.football.mapper;

import com.example.football.domain.Championship;
import com.example.football.domain.FootballMatch;
import com.example.football.domain.MatchEvent;
import com.example.football.domain.Player;
import com.example.football.domain.Season;
import com.example.football.domain.Team;
import com.example.football.dto.ChampionshipRequest;
import com.example.football.dto.ChampionshipResponse;
import com.example.football.dto.MatchEventRequest;
import com.example.football.dto.MatchEventResponse;
import com.example.football.dto.MatchRequest;
import com.example.football.dto.MatchResponse;
import com.example.football.dto.PlayerRequest;
import com.example.football.dto.PlayerResponse;
import com.example.football.dto.SeasonRequest;
import com.example.football.dto.SeasonResponse;
import com.example.football.dto.TeamRequest;
import com.example.football.dto.TeamResponse;
import org.mapstruct.BeanMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface FootballMapper {

    Championship toEntity(ChampionshipRequest request);

    ChampionshipResponse toResponse(Championship championship);

    @BeanMapping(ignoreByDefault = false)
    void update(ChampionshipRequest request, @MappingTarget Championship championship);

    @Mapping(target = "championship", ignore = true)
    Season toEntity(SeasonRequest request);

    @Mapping(target = "championshipId", source = "championship.id")
    @Mapping(target = "championshipName", source = "championship.name")
    SeasonResponse toResponse(Season season);

    @Mapping(target = "championship", ignore = true)
    void update(SeasonRequest request, @MappingTarget Season season);

    Team toEntity(TeamRequest request);

    TeamResponse toResponse(Team team);

    void update(TeamRequest request, @MappingTarget Team team);

    @Mapping(target = "team", ignore = true)
    Player toEntity(PlayerRequest request);

    @Mapping(target = "teamId", source = "team.id")
    @Mapping(target = "teamName", source = "team.name")
    @Mapping(target = "matches", constant = "0L")
    @Mapping(target = "goals", constant = "0L")
    @Mapping(target = "yellowCards", constant = "0L")
    @Mapping(target = "redCards", constant = "0L")
    PlayerResponse toResponse(Player player);

    @Mapping(target = "team", ignore = true)
    void update(PlayerRequest request, @MappingTarget Player player);

    @Mapping(target = "season", ignore = true)
    @Mapping(target = "homeTeam", ignore = true)
    @Mapping(target = "awayTeam", ignore = true)
    FootballMatch toEntity(MatchRequest request);

    @Mapping(target = "seasonId", source = "season.id")
    @Mapping(target = "seasonName", source = "season.name")
    @Mapping(target = "homeTeamId", source = "homeTeam.id")
    @Mapping(target = "homeTeamName", source = "homeTeam.name")
    @Mapping(target = "awayTeamId", source = "awayTeam.id")
    @Mapping(target = "awayTeamName", source = "awayTeam.name")
    MatchResponse toResponse(FootballMatch match);

    @Mapping(target = "season", ignore = true)
    @Mapping(target = "homeTeam", ignore = true)
    @Mapping(target = "awayTeam", ignore = true)
    @Mapping(target = "homeScore", ignore = true)
    @Mapping(target = "awayScore", ignore = true)
    void update(MatchRequest request, @MappingTarget FootballMatch match);

    @Mapping(target = "match", ignore = true)
    @Mapping(target = "player", ignore = true)
    MatchEvent toEntity(MatchEventRequest request);

    @Mapping(target = "matchId", source = "match.id")
    @Mapping(target = "playerId", source = "player.id")
    @Mapping(target = "playerName", expression = "java(event.getPlayer().getFirstName() + \" \" + event.getPlayer().getLastName())")
    @Mapping(target = "teamId", source = "player.team.id")
    @Mapping(target = "teamName", source = "player.team.name")
    MatchEventResponse toResponse(MatchEvent event);

    @Mapping(target = "match", ignore = true)
    @Mapping(target = "player", ignore = true)
    void update(MatchEventRequest request, @MappingTarget MatchEvent event);
}

