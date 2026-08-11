package com.example.football.service;

import com.example.football.domain.Championship;
import com.example.football.dto.ChampionshipRequest;
import com.example.football.dto.ChampionshipResponse;
import com.example.football.exception.BusinessRuleException;
import com.example.football.exception.ResourceNotFoundException;
import com.example.football.mapper.FootballMapper;
import com.example.football.repository.ChampionshipRepository;
import com.example.football.repository.SeasonRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ChampionshipService {

    private final ChampionshipRepository championshipRepository;
    private final SeasonRepository seasonRepository;
    private final FootballMapper mapper;

    public List<ChampionshipResponse> findAll(String query, Boolean active) {
        String normalized = query == null ? "" : query.strip().toLowerCase(Locale.ROOT);
        return championshipRepository.findAllByOrderByNameAsc().stream()
                .filter(item -> active == null || item.isActive() == active)
                .filter(item -> normalized.isEmpty()
                        || item.getName().toLowerCase(Locale.ROOT).contains(normalized)
                        || item.getCountry().toLowerCase(Locale.ROOT).contains(normalized))
                .map(mapper::toResponse)
                .toList();
    }

    public ChampionshipResponse findById(Long id) {
        return mapper.toResponse(require(id));
    }

    @Transactional
    public ChampionshipResponse create(ChampionshipRequest request) {
        Championship entity = mapper.toEntity(request);
        if (request.active()) {
            championshipRepository.deactivateOthers(0L);
        }
        return mapper.toResponse(championshipRepository.save(entity));
    }

    @Transactional
    public ChampionshipResponse update(Long id, ChampionshipRequest request) {
        Championship entity = require(id);
        if (request.active()) {
            championshipRepository.deactivateOthers(id);
        }
        mapper.update(request, entity);
        return mapper.toResponse(championshipRepository.save(entity));
    }

    @Transactional
    public void delete(Long id) {
        Championship entity = require(id);
        if (!seasonRepository.findByChampionshipIdOrderByStartDateDesc(id).isEmpty()) {
            throw BusinessRuleException.conflict("Championship cannot be deleted while it has seasons");
        }
        championshipRepository.delete(entity);
    }

    Championship require(Long id) {
        return championshipRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Championship", id));
    }
}

