-- SmartMesh: Gerçek OSM yol verisi ile pgRouting kurulumu
-- Ön koşul: PostgreSQL + PostGIS + pgRouting eklentileri yüklü olmalı

CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pgrouting;

-- 1) Geofabrik'ten il/ilçe .osm.pbf indirin (ör. ankara):
--    https://download.geofabrik.de/europe/turkey.html

-- 2) osm2pgrouting aracı ile içe aktarın (Docker örneği):
--    docker run --rm -v /path/to/data:/data pgrouting/osm2pgrouting \
--      -f /data/ankara.osm.pbf -d "host=host.docker.internal dbname=smartmesh user=postgres password=..." \
--      -c 0.0 --chunk 50000

-- 3) Alternatif: osm2pgsql + pgr_createTopology (manuel)

-- Mevcut demo ızgarasını silip OSM tablolarını kullanmak için:
-- TRUNCATE road_network CASCADE;
-- Ardından osm2pgrouting çıktısını road_network ile eşleştirin veya
-- ways tablosundan pgr_dijkstra sorgusunu navigation_service'e uyarlayın.

-- Rota doğrulama:
-- SELECT COUNT(*) FROM road_network;
-- SELECT COUNT(*) FROM road_network_vertices_pgr;
