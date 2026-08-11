package com.example.football.repository;

import com.example.football.domain.Player;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PlayerRepository extends JpaRepository<Player, Long> {

    List<Player> findAllByOrderByLastNameAscFirstNameAsc();

    List<Player> findByRetiredOrderByLastNameAscFirstNameAsc(boolean retired);

    List<Player> findByTeamIdOrderByLastNameAscFirstNameAsc(Long teamId);

    List<Player> findByTeamIdAndRetiredFalseOrderByLastNameAscFirstNameAsc(Long teamId);

    boolean existsByTeamId(Long teamId);
}

