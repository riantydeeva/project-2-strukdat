
// ==========================================
// ALGORITMA GREEDY NEAREST-NEIGHBOR
// ==========================================

// Memilih tujuan yang belum dikunjungi dengan jarak jalan terkecil.
function getGreedyOrder(start, destinations, distanceMatrix) {

    // Menyimpan seluruh tujuan yang belum dikunjungi.
    const remaining = destinations.map((place, index) => ({
        ...place,
        originalIndex: index,
        matrixIndex: index + 1
    }));

    const result = [];

    // Indeks 0 pada matriks adalah titik awal.
    let currentMatrixIndex = 0;


    // Mengulangi proses sampai semua tujuan dikunjungi.
    while (remaining.length > 0) {

        let nearestPosition = -1;
        let shortestDistance = Infinity;


        // Mencari tujuan dengan jarak paling pendek.
        for (let i = 0; i < remaining.length; i++) {

            const candidate = remaining[i];

            const distance =
                distanceMatrix[currentMatrixIndex][candidate.matrixIndex];


            // Membandingkan jarak setiap tujuan.
            if (distance !== null && distance < shortestDistance) {
                shortestDistance = distance;
                nearestPosition = i;
            }
        }


        // Memeriksa apakah masih ada tujuan yang dapat dijangkau.
        if (nearestPosition === -1) {
            throw new Error("Ada tujuan yang tidak dapat dijangkau dari posisi saat ini.");
        }


        // Mengambil tujuan terdekat dari daftar tujuan tersisa.
        const nearest = remaining.splice(nearestPosition, 1)[0];


        // Memasukkan tujuan terpilih ke dalam urutan perjalanan.
        result.push(nearest);


        // Memperbarui posisi saat ini ke tujuan yang baru dipilih.
        currentMatrixIndex = nearest.matrixIndex;
    }


    // Mengembalikan urutan tujuan hasil algoritma Greedy.
    return result;
}
