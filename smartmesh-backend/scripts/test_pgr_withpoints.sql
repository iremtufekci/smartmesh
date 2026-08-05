SELECT seq, edge, cost, agg_cost
FROM pgr_withPoints(
    $$SELECT id, source, target, cost, reverse_cost FROM road_network$$,
    $$
        SELECT -1 AS pid, ST_SetSRID(ST_MakePoint(36.33, 41.28), 4326) AS geom
        UNION ALL
        SELECT -2 AS pid, ST_SetSRID(ST_MakePoint(36.3357, 41.2776), 4326) AS geom
    $$,
    ARRAY[-1]::BIGINT[],
    ARRAY[-2]::BIGINT[]
)
WHERE edge <> -1
ORDER BY seq
LIMIT 15;
