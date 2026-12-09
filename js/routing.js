// OSRM menghitung jarak jalan dan geometri rute. Koordinat API: longitude,latitude.
const OSRM_BASE_URL = "https://router.project-osrm.org";
async function getRoadDistanceMatrix(points) {
  const coordinates = points.map(point => `${point.lng},${point.lat}`).join(";");
  const response = await fetch(`${OSRM_BASE_URL}/table/v1/driving/${coordinates}?annotations=distance`);
  if (!response.ok) throw new Error("Tidak bisa menghitung matriks jarak dari layanan routing.");
  const data = await response.json();
  if (data.code !== "Ok" || !data.distances) throw new Error("Sebagian lokasi tidak dapat dihubungkan melalui jalan.");
  return data.distances; // meter
}
async function getCompleteRoute(orderedPoints) {
  if (orderedPoints.length < 2) throw new Error("Rute membutuhkan titik awal dan minimal satu tujuan.");
  const coordinates = orderedPoints.map(point => `${point.lng},${point.lat}`).join(";");
  const response = await fetch(`${OSRM_BASE_URL}/route/v1/driving/${coordinates}?overview=full&geometries=geojson&steps=false`);
  if (!response.ok) throw new Error("Tidak bisa mengambil garis rute dari layanan routing.");
  const data = await response.json();
  if (data.code !== "Ok" || !data.routes?.length) throw new Error("Rute tidak ditemukan. Periksa kembali lokasi yang dipilih.");
  return {geometry:data.routes[0].geometry,legs:data.routes[0].legs.map(leg => leg.distance),totalDistance:data.routes[0].distance};
}
function formatDistance(meters) {
  if (!Number.isFinite(meters)) return "—";
  return meters < 1000 ? `${Math.round(meters)} m` : `${(meters/1000).toFixed(2).replace(".",",")} km`;
}
