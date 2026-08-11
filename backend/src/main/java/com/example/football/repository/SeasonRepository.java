package com.example.football.repository;

import com.example.football.domain.Season;
import com.example.football.domain.SeasonStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface SeasonRepository extends JpaRepository<Season, Long> {

    List<Season> findAllByOrderByStartDateDesc();

    List<Season> findByChampionshipIdOrderByStartDateDesc(Long championshipId);

    Optional<Season> findFirstByChampionshipIdAndStatus(Long championshipId, SeasonStatus status);

    @Modifying(flushAutomatically = true)
    @Query(value = "UPDATE seasons SET status = 'FINISHED' " +
            "WHERE championship_id = :championshipId AND status = 'ACTIVE' AND id <> :exceptId", nativeQuery = true)
    void finishOtherActive(Long championshipId, Long exceptId);
}
