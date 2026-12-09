// Peta, marker lokasi, dan garis rute menggunakan Leaflet.
const map = L.map("map").setView([-7.2575, 112.7521], 12);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);
const markerLayer = L.layerGroup().addTo(map);
let routeLayer = null;

function createNumberIcon(label, isStart = false) {
  return L.divIcon({ className: "", html: `<div class="custom-marker ${isStart ? "start" : "stop"}"><span>${label}</span></div>`, iconSize: [29,29], iconAnchor: [14,27], popupAnchor: [0,-25] });
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;", "'":"&#039;"})[char]);
}
function showLocationMarkers(start, destinations, orderedDestinations = null) {
  markerLayer.clearLayers();
  if (start) L.marker([start.lat,start.lng],{icon:createNumberIcon("A",true)}).bindPopup(`<strong>Titik awal</strong><br>${escapeHtml(start.name)}`).addTo(markerLayer);
  const list = orderedDestinations || destinations;
  list.forEach((place,index) => L.marker([place.lat,place.lng],{icon:createNumberIcon(index+1)}).bindPopup(`<strong>Tujuan ${index+1}</strong><br>${escapeHtml(place.name)}`).addTo(markerLayer));
  const all = start ? [start,...list] : list;
  if (all.length) map.fitBounds(L.latLngBounds(all.map(point => [point.lat,point.lng])),{padding:[45,45],maxZoom:15});
}
function drawRoute(geometry) {
  if (routeLayer) map.removeLayer(routeLayer);
  const latLngs = geometry.coordinates.map(coord => [coord[1],coord[0]]);
  routeLayer = L.polyline(latLngs,{color:"#2563eb",weight:5,opacity:.85,lineJoin:"round"}).addTo(map);
  map.fitBounds(routeLayer.getBounds(),{padding:[45,45]});
  animateRoute(geometry);
}
function clearRouteAndMarkers() {
  stopRouteAnimation();
  markerLayer.clearLayers();
  if (routeLayer) { map.removeLayer(routeLayer); routeLayer = null; }
}
map.on("click",event => document.dispatchEvent(new CustomEvent("map-location-picked",{detail:{lat:event.latlng.lat,lng:event.latlng.lng}})));

// Marker kendaraan bergerak mengikuti koordinat jalan pada geometry rute.
let movingMarker = null;
let animationFrameId = null;
function stopRouteAnimation() {
  if (animationFrameId !== null) cancelAnimationFrame(animationFrameId);
  animationFrameId = null;
  if (movingMarker) {
    map.removeLayer(movingMarker);
    movingMarker = null;
  }
}
function animateRoute(geometry, duration = 14000) {
  stopRouteAnimation();
  const points = geometry.coordinates.map(([lng, lat]) => L.latLng(lat, lng));
  if (points.length < 2) return;

  const distances = [0];
  for (let i = 1; i < points.length; i++) {
    distances.push(distances[i - 1] + points[i - 1].distanceTo(points[i]));
  }
  const totalDistance = distances[distances.length - 1];
  if (!totalDistance) return;

  const vehicleIcon = L.divIcon({
    className: "moving-vehicle-icon",
    html: '<div class="moving-vehicle" aria-label="Kendaraan bergerak">🚗</div>',
    iconSize: [38, 38],
    iconAnchor: [19, 19]
  });
  movingMarker = L.marker(points[0], { icon: vehicleIcon, zIndexOffset: 1000 }).addTo(map);
  const startTime = performance.now();

  function move(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const targetDistance = totalDistance * progress;
    let segment = 1;
    while (segment < distances.length - 1 && distances[segment] < targetDistance) segment++;

    const segmentLength = distances[segment] - distances[segment - 1];
    const segmentProgress = segmentLength === 0 ? 0 : (targetDistance - distances[segment - 1]) / segmentLength;
    const from = points[segment - 1];
    const to = points[segment];
    const position = L.latLng(
      from.lat + (to.lat - from.lat) * segmentProgress,
      from.lng + (to.lng - from.lng) * segmentProgress
    );
    movingMarker.setLatLng(position);

    if (progress < 1) animationFrameId = requestAnimationFrame(move);
    else animationFrameId = null;
  }
  animationFrameId = requestAnimationFrame(move);
}
