package com.example.football.repository;

import com.example.football.domain.Championship;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface ChampionshipRepository extends JpaRepository<Championship, Long> {

    List<Championship> findAllByOrderByNameAsc();

    Optional<Championship> findByActiveTrue();

    @Modifying(flushAutomatically = true)
    @Query("update Championship c set c.active = false where c.active = true and c.id <> :exceptId")
    void deactivateOthers(Long exceptId);
}
