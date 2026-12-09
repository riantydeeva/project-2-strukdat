
// ==========================================
// 1. INISIALISASI OSRM
// ==========================================

// OSRM menghitung jarak jalan dan geometri rute.
// Koordinat API: longitude,latitude.
const OSRM_BASE_URL = "https://router.project-osrm.org";


// ==========================================
// 2. MENGHITUNG MATRIKS JARAK JALAN
// ==========================================

async function getRoadDistanceMatrix(points) {

    // Mengubah koordinat setiap titik menjadi format longitude,latitude.
    const coordinates = points
        .map(point => `${point.lng},${point.lat}`)
        .join(";");


    // Mengirim permintaan matriks jarak ke OSRM Table API.
    const response = await fetch(
        `${OSRM_BASE_URL}/table/v1/driving/${coordinates}?annotations=distance`
    );


    // Memeriksa apakah permintaan berhasil.
    if (!response.ok) {
        throw new Error("Tidak bisa menghitung matriks jarak dari layanan routing.");
    }


    // Mengubah respons menjadi data JSON.
    const data = await response.json();


    // Memeriksa hasil perhitungan matriks jarak.
    if (data.code !== "Ok" || !data.distances) {
        throw new Error("Sebagian lokasi tidak dapat dihubungkan melalui jalan.");
    }


    // Mengembalikan matriks jarak dalam satuan meter.
    return data.distances;
}


// ==========================================
// 3. MENGHITUNG RUTE PERJALANAN
// ==========================================

async function getCompleteRoute(orderedPoints) {

    // Memastikan terdapat titik awal dan minimal satu tujuan.
    if (orderedPoints.length < 2) {
        throw new Error("Rute membutuhkan titik awal dan minimal satu tujuan.");
    }


    // Mengubah koordinat setiap titik menjadi format longitude,latitude.
    const coordinates = orderedPoints
        .map(point => `${point.lng},${point.lat}`)
        .join(";");


    // Mengirim permintaan rute ke OSRM Route API.
    const response = await fetch(
        `${OSRM_BASE_URL}/route/v1/driving/${coordinates}?overview=full&geometries=geojson&steps=false`
    );


    // Memeriksa apakah permintaan berhasil.
    if (!response.ok) {
        throw new Error("Tidak bisa mengambil garis rute dari layanan routing.");
    }


    // Mengubah respons menjadi data JSON.
    const data = await response.json();


    // Memeriksa apakah rute berhasil ditemukan.
    if (data.code !== "Ok" || !data.routes?.length) {
        throw new Error("Rute tidak ditemukan. Periksa kembali lokasi yang dipilih.");
    }


    // Mengembalikan geometri, jarak setiap perjalanan, dan total jarak.
    return {
        geometry: data.routes[0].geometry,
        legs: data.routes[0].legs.map(leg => leg.distance),
        totalDistance: data.routes[0].distance
    };
}


// ==========================================
// 4. FORMAT JARAK PERJALANAN
// ==========================================

function formatDistance(meters) {

    // Memeriksa apakah nilai jarak valid.
    if (!Number.isFinite(meters)) {
        return "—";
    }


    // Menampilkan jarak dalam meter jika kurang dari 1000 meter.
    return meters < 1000
        ? `${Math.round(meters)} m`
        : `${(meters / 1000).toFixed(2).replace(".", ",")} km`;
}
