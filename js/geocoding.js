
// ==========================================
// 1. INISIALISASI NOMINATIM
// ==========================================

// Mengubah nama tempat/alamat menjadi koordinat menggunakan Nominatim.
const NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";


// ==========================================
// 2. FUNGSI PENCARIAN LOKASI
// ==========================================

async function searchPlaces(query) {

    // Menghapus spasi di awal dan akhir input.
    const trimmedQuery = query.trim();


    // Memeriksa panjang teks pencarian.
    if (trimmedQuery.length < 3) {
        throw new Error("Ketik minimal 3 karakter untuk mencari lokasi.");
    }


    // Membuat URL pencarian Nominatim.
    const url = new URL(NOMINATIM_URL);

    url.search = new URLSearchParams({
        q: trimmedQuery,
        format: "jsonv2",
        limit: "5",
        addressdetails: "1"
    });


    // Mengirim permintaan pencarian ke Nominatim.
    const response = await fetch(url);


    // Memeriksa apakah permintaan berhasil.
    if (!response.ok) {
        throw new Error("Layanan pencarian lokasi sedang bermasalah. Coba lagi nanti.");
    }


    // Mengubah respons menjadi data JSON.
    const results = await response.json();


    // Mengambil nama tempat dan koordinat dari hasil pencarian.
    return results.map(item => ({
        name: item.display_name,
        lat: Number(item.lat),
        lng: Number(item.lon)
    }));
}
