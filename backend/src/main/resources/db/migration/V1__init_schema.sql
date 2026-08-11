CREATE TABLE championships (
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(120) NOT NULL,
    country     VARCHAR(80) NOT NULL,
    description TEXT,
    active      BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT uk_championship_name_country UNIQUE (name, country)
);

CREATE UNIQUE INDEX uk_single_active_championship
    ON championships (active)
    WHERE active = TRUE;

CREATE TABLE seasons (
    id              BIGSERIAL PRIMARY KEY,
    name            VARCHAR(80) NOT NULL,
    start_date      DATE NOT NULL,
    end_date        DATE NOT NULL,
    status          VARCHAR(16) NOT NULL,
    championship_id BIGINT NOT NULL REFERENCES championships(id) ON DELETE RESTRICT,
    CONSTRAINT uk_season_championship_name UNIQUE (championship_id, name),
    CONSTRAINT ck_season_dates CHECK (end_date >= start_date),
    CONSTRAINT ck_season_status CHECK (status IN ('PLANNED', 'ACTIVE', 'FINISHED'))
);

CREATE UNIQUE INDEX uk_single_active_season_per_championship
    ON seasons (championship_id)
    WHERE status = 'ACTIVE';

CREATE INDEX idx_seasons_championship ON seasons(championship_id);
CREATE INDEX idx_seasons_status ON seasons(status);

CREATE TABLE teams (
    id           BIGSERIAL PRIMARY KEY,
    name         VARCHAR(120) NOT NULL,
    short_name   VARCHAR(12) NOT NULL,
    city         VARCHAR(80) NOT NULL,
    country      VARCHAR(80) NOT NULL,
    founded_year INTEGER NOT NULL,
    logo_url     VARCHAR(500),
    CONSTRAINT uk_team_name_country UNIQUE (name, country),
    CONSTRAINT ck_team_founded_year CHECK (founded_year BETWEEN 1850 AND 2100)
);

CREATE TABLE season_teams (
    id        BIGSERIAL PRIMARY KEY,
    season_id BIGINT NOT NULL REFERENCES seasons(id) ON DELETE CASCADE,
    team_id   BIGINT NOT NULL REFERENCES teams(id) ON DELETE RESTRICT,
    CONSTRAINT uk_season_team UNIQUE (season_id, team_id)
);

CREATE INDEX idx_season_teams_team ON season_teams(team_id);

CREATE TABLE players (
    id             BIGSERIAL PRIMARY KEY,
    first_name     VARCHAR(80) NOT NULL,
    last_name      VARCHAR(80) NOT NULL,
    date_of_birth  DATE NOT NULL,
    position       VARCHAR(16) NOT NULL,
    jersey_number  INTEGER NOT NULL,
    team_id         BIGINT NOT NULL REFERENCES teams(id) ON DELETE RESTRICT,
    retired         BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT ck_player_position CHECK (position IN ('GOALKEEPER', 'DEFENDER', 'MIDFIELDER', 'FORWARD')),
    CONSTRAINT ck_player_jersey_number CHECK (jersey_number BETWEEN 1 AND 99)
);

CREATE INDEX idx_players_team ON players(team_id);
CREATE INDEX idx_players_retired ON players(retired);

CREATE TABLE matches (
    id           BIGSERIAL PRIMARY KEY,
    season_id    BIGINT NOT NULL REFERENCES seasons(id) ON DELETE RESTRICT,
    home_team_id BIGINT NOT NULL REFERENCES teams(id) ON DELETE RESTRICT,
    away_team_id BIGINT NOT NULL REFERENCES teams(id) ON DELETE RESTRICT,
    scheduled_at TIMESTAMPTZ NOT NULL,
    status       VARCHAR(16) NOT NULL,
    home_score   INTEGER NOT NULL DEFAULT 0,
    away_score   INTEGER NOT NULL DEFAULT 0,
    stadium      VARCHAR(160),
    version      BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT ck_match_different_teams CHECK (home_team_id <> away_team_id),
    CONSTRAINT ck_match_score CHECK (home_score >= 0 AND away_score >= 0),
    CONSTRAINT ck_match_status CHECK (status IN ('SCHEDULED', 'LIVE', 'FINISHED', 'POSTPONED', 'CANCELLED')),
    CONSTRAINT uk_match_fixture UNIQUE (season_id, home_team_id, away_team_id, scheduled_at)
);

CREATE INDEX idx_matches_season ON matches(season_id);
CREATE INDEX idx_matches_home_team ON matches(home_team_id);
CREATE INDEX idx_matches_away_team ON matches(away_team_id);
CREATE INDEX idx_matches_status_time ON matches(status, scheduled_at);

CREATE TABLE match_events (
    id          BIGSERIAL PRIMARY KEY,
    match_id    BIGINT NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
    player_id   BIGINT NOT NULL REFERENCES players(id) ON DELETE RESTRICT,
    minute      INTEGER NOT NULL,
    type        VARCHAR(16) NOT NULL,
    description VARCHAR(500),
    CONSTRAINT ck_event_minute CHECK (minute BETWEEN 0 AND 130),
    CONSTRAINT ck_event_type CHECK (type IN ('GOAL', 'YELLOW_CARD', 'RED_CARD'))
);

CREATE INDEX idx_match_events_match ON match_events(match_id, minute);
CREATE INDEX idx_match_events_player ON match_events(player_id);
CREATE INDEX idx_match_events_type ON match_events(type);

