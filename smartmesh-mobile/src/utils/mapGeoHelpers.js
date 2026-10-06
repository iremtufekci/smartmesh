export function geoJsonToMapLineSets(geometry) {
  if (!geometry?.coordinates?.length) return [];

  if (geometry.type === 'MultiLineString') {
    return geometry.coordinates
      .map((line) => lineToMapCoords(line))
      .filter((line) => line.length >= 2);
  }

  if (geometry.type === 'LineString') {
    const line = lineToMapCoords(geometry.coordinates);
    return line.length >= 2 ? [line] : [];
  }

  const first = geometry.coordinates[0];
  if (Array.isArray(first?.[0])) {
    return geometry.coordinates
      .map((line) => lineToMapCoords(line))
      .filter((line) => line.length >= 2);
  }

  const line = lineToMapCoords(geometry.coordinates);
  return line.length >= 2 ? [line] : [];
}

function lineToMapCoords(line) {
  if (!Array.isArray(line)) return [];
  return line
    .filter((point) => Array.isArray(point) && point.length >= 2)
    .map(([lng, lat]) => ({
      latitude: Number(lat),
      longitude: Number(lng),
    }))
    .filter((point) => Number.isFinite(point.latitude) && Number.isFinite(point.longitude));
}

export function collectMapFitCoordinates(worker, issue, lineSets = []) {
  const coords = [];
  if (worker?.latitude != null && worker?.longitude != null) {
    coords.push({ latitude: worker.latitude, longitude: worker.longitude });
  }
  if (issue?.latitude != null && issue?.longitude != null) {
    coords.push({ latitude: issue.latitude, longitude: issue.longitude });
  }
  lineSets.forEach((line) => coords.push(...line));
  return coords;
}
