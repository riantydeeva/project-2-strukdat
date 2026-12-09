
// ==========================================
// 1. INISIALISASI PETA
// ==========================================

// Peta, marker lokasi, dan garis rute menggunakan Leaflet.
const map = L.map("map").setView([-7.2575, 112.7521], 12);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 21,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);


// ==========================================
// 2. LAYER MARKER DAN RUTE
// ==========================================

const markerLayer = L.layerGroup().addTo(map);

let routeLayer = null;


// ==========================================
// 3. MEMBUAT ICON MARKER
// ==========================================

function createNumberIcon(label, isStart = false) {
    return L.divIcon({
        className: "",
        html: `<div class="custom-marker ${isStart ? "start" : "stop"}"><span>${label}</span></div>`,
        iconSize: [29, 29],
        iconAnchor: [14, 27],
        popupAnchor: [0, -25]
    });
}


// ==========================================
// 4. MENGAMANKAN TEKS HTML
// ==========================================

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}


// ==========================================
// 5. MENAMPILKAN MARKER LOKASI
// ==========================================

function showLocationMarkers(start, destinations, orderedDestinations = null) {
    markerLayer.clearLayers();

    // Menampilkan marker titik awal.
    if (start) {
        L.marker([start.lat, start.lng], {
            icon: createNumberIcon("A", true)
        })
            .bindPopup(`<strong>Titik awal</strong><br>${escapeHtml(start.name)}`)
            .addTo(markerLayer);
    }

    // Menggunakan urutan tujuan yang sudah ditentukan.
    const list = orderedDestinations || destinations;

    list.forEach((place, index) => {
        L.marker([place.lat, place.lng], {
            icon: createNumberIcon(index + 1)
        })
            .bindPopup(`<strong>Tujuan ${index + 1}</strong><br>${escapeHtml(place.name)}`)
            .addTo(markerLayer);
    });

    // Mengatur tampilan peta agar seluruh marker terlihat.
    const all = start ? [start, ...list] : list;

    if (all.length) {
        map.fitBounds(
            L.latLngBounds(all.map(point => [point.lat, point.lng])),
            {
                padding: [45, 45],
                maxZoom: 15
            }
        );
    }
}


// ==========================================
// 6. MENGGAMBAR GARIS RUTE
// ==========================================

function drawRoute(geometry) {
    if (routeLayer) map.removeLayer(routeLayer);

    // Mengubah koordinat menjadi format Leaflet.
    const latLngs = geometry.coordinates.map(coord => [
        coord[1],
        coord[0]
    ]);

    // Menggambar garis perjalanan pada peta.
    routeLayer = L.polyline(latLngs, {
        color: "#2563eb",
        weight: 5,
        opacity: .85,
        lineJoin: "round"
    }).addTo(map);

    map.fitBounds(routeLayer.getBounds(), {
        padding: [45, 45]
    });

    // Menjalankan animasi kendaraan.
    animateRoute(geometry);
}


// ==========================================
// 7. MENGHAPUS RUTE DAN MARKER
// ==========================================

function clearRouteAndMarkers() {
    stopRouteAnimation();

    markerLayer.clearLayers();

    if (routeLayer) {
        map.removeLayer(routeLayer);
        routeLayer = null;
    }
}


// ==========================================
// 8. MEMILIH LOKASI MELALUI PETA
// ==========================================

map.on("click", event => {
    document.dispatchEvent(
        new CustomEvent("map-location-picked", {
            detail: {
                lat: event.latlng.lat,
                lng: event.latlng.lng
            }
        })
    );
});


// ==========================================
// 9. VARIABEL ANIMASI KENDARAAN
// ==========================================

// Marker kendaraan bergerak mengikuti koordinat jalan pada geometry rute.
let movingMarker = null;
let animationFrameId = null;


// ==========================================
// 10. MENGHENTIKAN ANIMASI
// ==========================================

function stopRouteAnimation() {
    if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
    }

    animationFrameId = null;

    if (movingMarker) {
        map.removeLayer(movingMarker);
        movingMarker = null;
    }
}


// ==========================================
// 11. MENJALANKAN ANIMASI KENDARAAN
// ==========================================

function animateRoute(geometry, duration = 14000) {
    stopRouteAnimation();

    // Mengubah koordinat rute menjadi koordinat Leaflet.
    const points = geometry.coordinates.map(([lng, lat]) =>
        L.latLng(lat, lng)
    );

    if (points.length < 2) return;


    // Menghitung jarak kumulatif setiap titik pada rute.
    const distances = [0];

    for (let i = 1; i < points.length; i++) {
        distances.push(
            distances[i - 1] + points[i - 1].distanceTo(points[i])
        );
    }

    const totalDistance = distances[distances.length - 1];

    if (!totalDistance) return;


    // Membuat icon kendaraan.
    const vehicleIcon = L.divIcon({
        className: "moving-vehicle-icon",
        html: '<div class="moving-vehicle" aria-label="Kendaraan bergerak">🏍️</div>',
        iconSize: [38, 38],
        iconAnchor: [19, 19]
    });


    // Menampilkan kendaraan pada titik awal.
    movingMarker = L.marker(points[0], {
        icon: vehicleIcon,
        zIndexOffset: 1000
    }).addTo(map);

    const startTime = performance.now();


    // Fungsi untuk menggerakkan kendaraan.
    function move(now) {

        // Menghitung persentase kemajuan animasi.
        const progress = Math.min((now - startTime) / duration, 1);

        const targetDistance = totalDistance * progress;

        let segment = 1;

        while (
            segment < distances.length - 1 &&
            distances[segment] < targetDistance
        ) {
            segment++;
        }


        // Menghitung posisi kendaraan pada ruas jalan.
        const segmentLength =
            distances[segment] - distances[segment - 1];

        const segmentProgress = segmentLength === 0
            ? 0
            : (targetDistance - distances[segment - 1]) / segmentLength;

        const from = points[segment - 1];
        const to = points[segment];


        // Menginterpolasi koordinat kendaraan.
        const position = L.latLng(
            from.lat + (to.lat - from.lat) * segmentProgress,
            from.lng + (to.lng - from.lng) * segmentProgress
        );


        // Memperbarui posisi kendaraan pada peta.
        movingMarker.setLatLng(position);


        // Melanjutkan animasi hingga mencapai tujuan.
        if (progress < 1) {
            animationFrameId = requestAnimationFrame(move);
        } else {
            animationFrameId = null;
        }
    }


    // Memulai animasi kendaraan.
    animationFrameId = requestAnimationFrame(move);
}
