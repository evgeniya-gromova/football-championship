package com.example.football.repository;

import com.example.football.domain.SeasonTeam;
import com.example.football.domain.Team;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface SeasonTeamRepository extends JpaRepository<SeasonTeam, Long> {

    boolean existsBySeasonIdAndTeamId(Long seasonId, Long teamId);

    Optional<SeasonTeam> findBySeasonIdAndTeamId(Long seasonId, Long teamId);

    @Query("select st.team from SeasonTeam st where st.season.id = :seasonId order by st.team.name")
    List<Team> findTeamsBySeasonId(Long seasonId);

    void deleteAllBySeasonId(Long seasonId);

    boolean existsByTeamId(Long teamId);
}

