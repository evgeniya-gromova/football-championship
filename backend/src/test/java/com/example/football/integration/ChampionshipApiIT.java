package com.example.football.integration;

import com.example.football.FootballApplication;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import com.jayway.jsonpath.JsonPath;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(classes = FootballApplication.class)
@AutoConfigureMockMvc
@Testcontainers
class ChampionshipApiIT {

    @Container
    static final PostgreSQLContainer<?> POSTGRES = new PostgreSQLContainer<>("postgres:15-alpine")
            .withDatabaseName("football_test")
            .withUsername("test")
            .withPassword("test");

    @DynamicPropertySource
    static void databaseProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", POSTGRES::getJdbcUrl);
        registry.add("spring.datasource.username", POSTGRES::getUsername);
        registry.add("spring.datasource.password", POSTGRES::getPassword);
    }

    @Autowired
    private MockMvc mockMvc;

    @Test
    void activatingChampionshipDeactivatesPreviousOne() throws Exception {
        mockMvc.perform(post("/api/championships")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Northern Cup",
                                  "country": "Germany",
                                  "description": "Integration test",
                                  "active": true
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.active").value(true));

        mockMvc.perform(get("/api/championships/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.active").value(false));
    }

    @Test
    void returnsConflictWhenDeletingChampionshipWithSeasons() throws Exception {
        mockMvc.perform(delete("/api/championships/1"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.error").value("CONFLICT"));
    }

    @Test
    void calculatesSeededStandingsFromFinishedMatches() throws Exception {
        mockMvc.perform(get("/api/seasons/1/standings"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].position").value(1))
                .andExpect(jsonPath("$[0].played").value(2))
                .andExpect(jsonPath("$[0].points").isNumber());
    }

    @Test
    void goalLifecycleRecalculatesMatchScore() throws Exception {
        String created = mockMvc.perform(post("/api/matches/5/events")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "playerId": 4,
                                  "minute": 22,
                                  "type": "GOAL",
                                  "description": "Integration test goal"
                                }
                                """))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        Integer eventId = JsonPath.read(created, "$.id");
        mockMvc.perform(get("/api/matches/5"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.homeScore").value(1))
                .andExpect(jsonPath("$.awayScore").value(0));

        mockMvc.perform(delete("/api/match-events/{id}", eventId))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/matches/5"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.homeScore").value(0));
    }
}
