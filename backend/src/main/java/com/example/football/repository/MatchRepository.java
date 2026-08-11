package com.example.football.repository;

import com.example.football.domain.FootballMatch;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface MatchRepository extends JpaRepository<FootballMatch, Long>, JpaSpecificationExecutor<FootballMatch> {

    List<FootballMatch> findBySeasonIdOrderByScheduledAtAsc(Long seasonId);

    @Query("select m from FootballMatch m where m.season.id = :seasonId and m.status = com.example.football.domain.MatchStatus.FINISHED")
    List<FootballMatch> findFinishedBySeasonId(Long seasonId);

    boolean existsBySeasonId(Long seasonId);

    boolean existsBySeasonIdAndHomeTeamIdOrSeasonIdAndAwayTeamId(Long seasonId1, Long homeTeamId, Long seasonId2, Long awayTeamId);

    boolean existsByHomeTeamIdOrAwayTeamId(Long homeTeamId, Long awayTeamId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select m from FootballMatch m where m.id = :id")
    Optional<FootballMatch> findLockedById(Long id);
}

