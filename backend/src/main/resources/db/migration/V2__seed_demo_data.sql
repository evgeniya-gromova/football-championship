INSERT INTO championships (id, name, country, description, active)
VALUES (1, 'Metropolitan Premier League', 'Germany',
        'A compact demonstration championship with four ambitious city clubs.', TRUE);

INSERT INTO seasons (id, name, start_date, end_date, status, championship_id)
VALUES (1, '2026/27', DATE '2026-08-01', DATE '2027-05-30', 'ACTIVE', 1);

INSERT INTO teams (id, name, short_name, city, country, founded_year, logo_url) VALUES
    (1, 'Berlin Falcons', 'BFC', 'Berlin', 'Germany', 1904, NULL),
    (2, 'Hamburg Waves', 'HAW', 'Hamburg', 'Germany', 1912, NULL),
    (3, 'Munich Lions', 'MNL', 'Munich', 'Germany', 1899, NULL),
    (4, 'Cologne Comets', 'CGC', 'Cologne', 'Germany', 1948, NULL);

INSERT INTO season_teams (season_id, team_id)
VALUES (1, 1), (1, 2), (1, 3), (1, 4);

INSERT INTO players (id, first_name, last_name, date_of_birth, position, jersey_number, team_id, retired) VALUES
    (1, 'Jonas', 'Adler', DATE '1997-02-14', 'GOALKEEPER', 1, 1, FALSE),
    (2, 'Emil', 'Bauer', DATE '1999-07-08', 'DEFENDER', 4, 1, FALSE),
    (3, 'Noah', 'Klein', DATE '2001-03-21', 'MIDFIELDER', 8, 1, FALSE),
    (4, 'Leon', 'Fischer', DATE '1998-11-03', 'FORWARD', 9, 1, FALSE),
    (5, 'Mats', 'Redmond', DATE '1991-05-18', 'FORWARD', 19, 1, TRUE),
    (6, 'Finn', 'Hansen', DATE '1996-01-30', 'GOALKEEPER', 1, 2, FALSE),
    (7, 'Luca', 'Jensen', DATE '2000-09-12', 'DEFENDER', 5, 2, FALSE),
    (8, 'Elias', 'Koch', DATE '1999-06-25', 'MIDFIELDER', 10, 2, FALSE),
    (9, 'Paul', 'Lorenz', DATE '2002-12-04', 'FORWARD', 11, 2, FALSE),
    (10, 'Anton', 'Meier', DATE '1997-08-17', 'FORWARD', 23, 2, FALSE),
    (11, 'Max', 'Neumann', DATE '1995-04-09', 'GOALKEEPER', 1, 3, FALSE),
    (12, 'Theo', 'Otto', DATE '2001-10-28', 'DEFENDER', 3, 3, FALSE),
    (13, 'Felix', 'Pohl', DATE '1998-02-02', 'MIDFIELDER', 6, 3, FALSE),
    (14, 'Luis', 'Richter', DATE '2000-05-16', 'FORWARD', 7, 3, FALSE),
    (15, 'Henry', 'Schulz', DATE '1999-09-19', 'FORWARD', 17, 3, FALSE),
    (16, 'Moritz', 'Vogel', DATE '1996-12-11', 'GOALKEEPER', 1, 4, FALSE),
    (17, 'Ben', 'Wagner', DATE '2002-01-23', 'DEFENDER', 2, 4, FALSE),
    (18, 'Oskar', 'Wolf', DATE '1998-07-27', 'MIDFIELDER', 8, 4, FALSE),
    (19, 'David', 'Zimmer', DATE '2000-03-07', 'FORWARD', 9, 4, FALSE),
    (20, 'Simon', 'Brandt', DATE '2001-11-15', 'FORWARD', 14, 4, FALSE);

INSERT INTO matches (id, season_id, home_team_id, away_team_id, scheduled_at, status, home_score, away_score, stadium) VALUES
    (1, 1, 1, 2, TIMESTAMPTZ '2026-08-02 16:30:00+02', 'FINISHED', 0, 0, 'Falcon Arena'),
    (2, 1, 3, 4, TIMESTAMPTZ '2026-08-03 18:00:00+02', 'FINISHED', 0, 0, 'Lion Park'),
    (3, 1, 2, 3, TIMESTAMPTZ '2026-08-07 20:30:00+02', 'FINISHED', 0, 0, 'Harbor Stadium'),
    (4, 1, 4, 1, TIMESTAMPTZ '2026-08-09 17:30:00+02', 'FINISHED', 0, 0, 'Comet Ground'),
    (5, 1, 1, 3, TIMESTAMPTZ '2026-08-16 18:00:00+02', 'SCHEDULED', 0, 0, 'Falcon Arena'),
    (6, 1, 2, 4, TIMESTAMPTZ '2026-08-17 20:30:00+02', 'SCHEDULED', 0, 0, 'Harbor Stadium');

INSERT INTO match_events (match_id, player_id, minute, type, description) VALUES
    (1, 5, 12, 'GOAL', 'A final historic goal before retirement'),
    (1, 9, 31, 'GOAL', 'Low finish into the far corner'),
    (1, 4, 67, 'GOAL', 'Header from a corner'),
    (1, 7, 72, 'YELLOW_CARD', 'Late challenge'),
    (2, 14, 8, 'GOAL', 'Fast counterattack'),
    (2, 19, 44, 'GOAL', 'Penalty'),
    (2, 15, 78, 'GOAL', 'Powerful strike from distance'),
    (2, 12, 86, 'YELLOW_CARD', 'Stopping a promising attack'),
    (3, 9, 20, 'GOAL', 'One-touch finish'),
    (3, 14, 53, 'GOAL', 'Solo run through midfield'),
    (3, 13, 60, 'YELLOW_CARD', 'Unsporting behaviour'),
    (4, 19, 15, 'GOAL', 'Close-range tap-in'),
    (4, 3, 37, 'GOAL', 'Shot from the edge of the box'),
    (4, 4, 64, 'GOAL', 'Clinical finish'),
    (4, 20, 81, 'RED_CARD', 'Serious foul play');

UPDATE matches m
SET home_score = score.home_goals,
    away_score = score.away_goals
FROM (
    SELECT target.id,
           COUNT(event.id) FILTER (WHERE event.type = 'GOAL' AND player.team_id = target.home_team_id) AS home_goals,
           COUNT(event.id) FILTER (WHERE event.type = 'GOAL' AND player.team_id = target.away_team_id) AS away_goals
    FROM matches target
    LEFT JOIN match_events event ON event.match_id = target.id
    LEFT JOIN players player ON player.id = event.player_id
    GROUP BY target.id
) score
WHERE m.id = score.id;

SELECT setval(pg_get_serial_sequence('championships', 'id'), (SELECT MAX(id) FROM championships), TRUE);
SELECT setval(pg_get_serial_sequence('seasons', 'id'), (SELECT MAX(id) FROM seasons), TRUE);
SELECT setval(pg_get_serial_sequence('teams', 'id'), (SELECT MAX(id) FROM teams), TRUE);
SELECT setval(pg_get_serial_sequence('season_teams', 'id'), (SELECT MAX(id) FROM season_teams), TRUE);
SELECT setval(pg_get_serial_sequence('players', 'id'), (SELECT MAX(id) FROM players), TRUE);
SELECT setval(pg_get_serial_sequence('matches', 'id'), (SELECT MAX(id) FROM matches), TRUE);
SELECT setval(pg_get_serial_sequence('match_events', 'id'), (SELECT MAX(id) FROM match_events), TRUE);
