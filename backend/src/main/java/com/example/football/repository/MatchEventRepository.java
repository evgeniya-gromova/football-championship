package com.example.football.repository;

import com.example.football.domain.MatchEvent;
import com.example.football.domain.MatchEventType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface MatchEventRepository extends JpaRepository<MatchEvent, Long> {

    List<MatchEvent> findByMatchIdOrderByMinuteAscIdAsc(Long matchId);

    boolean existsByPlayerId(Long playerId);

    boolean existsByMatchId(Long matchId);

    long countByPlayerIdAndType(Long playerId, MatchEventType type);

    @Query("select count(distinct e.match.id) from MatchEvent e where e.player.id = :playerId")
    long countDistinctMatchesByPlayerId(Long playerId);

    @Query("select e from MatchEvent e join fetch e.player p join fetch p.team where e.match.id = :matchId")
    List<MatchEvent> findAllForScore(Long matchId);
}
