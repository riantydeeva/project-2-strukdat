
// Menghubungkan elemen HTML, pencarian lokasi, pilihan metode, dan hasil rute.
const startInput = document.getElementById("start-input"),
    startResults = document.getElementById("start-results"),
    startSelected = document.getElementById("start-selected");

const destinationsList = document.getElementById("destinations-list"),
    destinationCount = document.getElementById("destination-count"),
    mapTarget = document.getElementById("map-target");

const statusMessage = document.getElementById("status-message"),
    buildRouteButton = document.getElementById("build-route"),
    resultsPanel = document.getElementById("results-panel");


let startLocation = null,
    destinations = [],
    nextDestinationId = 1,
    activeMapTarget = "start";


// ==========================================
// 1. MENAMPILKAN STATUS
// ==========================================

function showStatus(message, type = "") {
    statusMessage.textContent = message;
    statusMessage.className = `status-message ${type}`;
}


// ==========================================
// 2. PENCARIAN DAN PEMILIHAN LOKASI
// ==========================================

async function handleSearch(input, resultContainer, onChoose) {
    resultContainer.innerHTML = "";

    const loading = document.createElement("div");
    loading.className = "suggestion-empty";
    loading.textContent = "Mencari lokasi...";
    resultContainer.appendChild(loading);

    try {
        const results = await searchPlaces(input.value);
        resultContainer.innerHTML = "";

        if (!results.length) {
            resultContainer.innerHTML = '<div class="suggestion-empty">Lokasi tidak ditemukan.</div>';
            return;
        }

        const list = document.createElement("div");
        list.className = "suggestion-list";

        results.forEach(place => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "suggestion-item";
            button.textContent = place.name;

            button.addEventListener("click", () => {
                onChoose(place);
                resultContainer.innerHTML = "";
            });

            list.appendChild(button);
        });

        resultContainer.appendChild(list);

    } catch (error) {
        resultContainer.innerHTML = "";

        const el = document.createElement("div");
        el.className = "suggestion-empty";
        el.textContent = error.message;

        resultContainer.appendChild(el);
    }
}


function selectStartLocation(place) {
    startLocation = place;
    startInput.value = place.name;

    startSelected.textContent = `Dipilih: ${place.lat.toFixed(5)}, ${place.lng.toFixed(5)}`;

    showLocationMarkers(startLocation, getValidDestinations());
    updateMapTargetOptions();
    clearPreviousResults();
}


// ==========================================
// 3. MENAMBAHKAN DAN MENGHAPUS TUJUAN
// ==========================================

function addDestination() {
    destinations.push({
        id: nextDestinationId++,
        name: "",
        lat: null,
        lng: null
    });

    renderDestinations();
    updateMapTargetOptions();
    clearPreviousResults();
}


function removeDestination(id) {
    destinations = destinations.filter(place => place.id !== id);

    renderDestinations();
    updateMapTargetOptions();

    showLocationMarkers(startLocation, getValidDestinations());
    clearPreviousResults();
}


// ==========================================
// 4. MENAMPILKAN DAFTAR TUJUAN
// ==========================================

function renderDestinations() {
    destinationsList.innerHTML = "";
    destinationCount.textContent = `${destinations.length} tujuan`;

    destinations.forEach((destination, index) => {
        const wrapper = document.createElement("div");
        wrapper.className = "destination-item";

        const symbol = document.createElement("div");
        symbol.className = "location-symbol destination-symbol";
        symbol.textContent = String(index + 1);

        const fields = document.createElement("div");
        fields.className = "location-fields";

        const topLine = document.createElement("div");
        topLine.className = "destination-topline";

        const label = document.createElement("label");
        label.textContent = `Tujuan ${index + 1}`;

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "remove-destination";
        removeButton.textContent = "×";
        removeButton.title = "Hapus tujuan";

        removeButton.addEventListener("click", () => removeDestination(destination.id));

        topLine.append(label, removeButton);

        const searchRow = document.createElement("div");
        searchRow.className = "search-row";

        const input = document.createElement("input");
        input.type = "text";
        input.placeholder = "Cari nama tempat atau alamat";
        input.autocomplete = "off";
        input.value = destination.name;

        const searchButton = document.createElement("button");
        searchButton.type = "button";
        searchButton.className = "search-button";
        searchButton.textContent = "Cari";

        const suggestions = document.createElement("div");
        suggestions.className = "suggestions";

        const note = document.createElement("p");
        note.className = "selected-note";

        note.textContent = destination.lat === null
            ? "Belum ada lokasi dipilih."
            : `Dipilih: ${destination.lat.toFixed(5)}, ${destination.lng.toFixed(5)}`;


        // Memilih lokasi tujuan dari hasil pencarian.
        const choosePlace = place => {
            destination.name = place.name;
            destination.lat = place.lat;
            destination.lng = place.lng;

            renderDestinations();
            showLocationMarkers(startLocation, getValidDestinations());
            updateMapTargetOptions();
            clearPreviousResults();
        };


        // Tombol pencarian tujuan.
        searchButton.addEventListener("click", () => handleSearch(input, suggestions, choosePlace));

        input.addEventListener("keydown", event => {
            if (event.key === "Enter") {
                handleSearch(input, suggestions, choosePlace);
            }
        });


        // Memperbarui input ketika nama lokasi diubah.
        input.addEventListener("input", () => {
            destination.name = input.value;
            destination.lat = null;
            destination.lng = null;

            note.textContent = "Cari dan pilih hasil lokasi.";
            clearPreviousResults();
        });

        searchRow.append(input, searchButton);
        fields.append(topLine, searchRow, suggestions, note);
        wrapper.append(symbol, fields);

        destinationsList.appendChild(wrapper);
    });
}


// ==========================================
// 5. VALIDASI DAN PENGATURAN TARGET PETA
// ==========================================

function getValidDestinations() {
    return destinations.filter(place =>
        place.name &&
        Number.isFinite(place.lat) &&
        Number.isFinite(place.lng)
    );
}


function updateMapTargetOptions() {
    const previous = mapTarget.value;

    mapTarget.innerHTML = '<option value="start">Titik awal</option>';

    destinations.forEach((place, index) => {
        const option = document.createElement("option");
        option.value = String(place.id);
        option.textContent = `Tujuan ${index + 1}`;

        mapTarget.appendChild(option);
    });

    mapTarget.value = [...mapTarget.options].some(option =>
        option.value === previous
    ) ? previous : "start";

    activeMapTarget = mapTarget.value;
}


function clearPreviousResults() {
    resultsPanel.classList.add("hidden");

    clearRouteAndMarkers();

    if (startLocation) {
        showLocationMarkers(startLocation, getValidDestinations());
    }
}


function getSelectedMethod() {
    return document.querySelector('input[name="route-method"]:checked').value;
}


// ==========================================
// 6. PROSES PEMBUATAN RUTE
// ==========================================

async function buildRoute() {
    const validDestinations = getValidDestinations();

    if (!startLocation) {
        showStatus("Silakan cari dan pilih titik awal terlebih dahulu.", "error");
        return;
    }

    if (destinations.length === 0) {
        showStatus("Tambahkan minimal satu titik tujuan.", "error");
        return;
    }

    if (validDestinations.length !== destinations.length) {
        showStatus("Masih ada tujuan yang belum dipilih dari hasil pencarian.", "error");
        return;
    }

    buildRouteButton.disabled = true;
    buildRouteButton.textContent = "Menghitung rute...";

    showStatus("Sedang menghitung jarak jalan dan menyusun rute. Mohon tunggu.");

    try {
        // Menghitung matriks jarak seluruh lokasi.
        // Matriks digunakan untuk menampilkan semua kemungkinan perpindahan antar lokasi.
        const distanceMatrix = await getRoadDistanceMatrix([
            startLocation,
            ...validDestinations
        ]);

        let orderedDestinations = validDestinations;

        // Menentukan urutan tujuan menggunakan algoritma Greedy.
        if (getSelectedMethod() === "greedy") {
            orderedDestinations = getGreedyOrder(
                startLocation,
                validDestinations,
                distanceMatrix
            );
        }

        // Mengambil jalur perjalanan berdasarkan urutan tujuan.
        const routeData = await getCompleteRoute([
            startLocation,
            ...orderedDestinations
        ]);

        drawRoute(routeData.geometry);

        showLocationMarkers(
            startLocation,
            validDestinations,
            orderedDestinations
        );

        //showRouteDetails(orderedDestinations, routeData);

        showRouteDetails(
            orderedDestinations,
            routeData,
            distanceMatrix,
            validDestinations
        );

        showStatus("Rute berhasil dihitung.", "success");

    } catch (error) {
        showStatus(
            error.message || "Terjadi kesalahan saat menghitung rute.",
            "error"
        );

    } finally {
        buildRouteButton.disabled = false;
        buildRouteButton.innerHTML = 'Tampilkan rute <span>→</span>';
    }
}


// ==========================================
// 7. MENAMPILKAN DETAIL HASIL RUTE
// ==========================================


function showRouteDetails(
    orderedDestinations,
    routeData,
    distanceMatrix,
    validDestinations
) {
    resultsPanel.classList.remove("hidden");

    // Menampilkan total jarak perjalanan.
    document.getElementById("total-distance").textContent =
        formatDistance(routeData.totalDistance);

    // Menampilkan jumlah tujuan.
    document.getElementById("total-stops").textContent =
        orderedDestinations.length;


    // ==========================================
    // MENAMPILKAN JARAK RUAS RUTE TERPILIH
    // ==========================================

    const details = document.getElementById("route-details");
    details.innerHTML = "";

    const allPoints = [startLocation, ...orderedDestinations];

    routeData.legs.forEach((distance, index) => {
        const item = document.createElement("li");

        const title = document.createElement("strong");
        title.textContent =
            `${allPoints[index].name} → ${allPoints[index + 1].name}`;

        const distanceText = document.createElement("span");
        distanceText.className = "leg-distance";
        distanceText.textContent = formatDistance(distance);

        item.append(title, distanceText);
        details.appendChild(item);
    });


    // ==========================================
    // MENAMPILKAN SELURUH MATRIKS JARAK
    // ==========================================

    showDistanceMatrix(
        [startLocation, ...validDestinations],
        distanceMatrix,
        orderedDestinations
    );
}


// ==========================================
// 8. MENAMPILKAN TABEL MATRIKS JARAK
// ==========================================

function showDistanceMatrix(points, matrix, orderedDestinations) {

    const table = document.getElementById("distance-matrix-table");

    const thead = table.querySelector("thead");
    const tbody = table.querySelector("tbody");

    thead.innerHTML = "";
    tbody.innerHTML = "";


    // Membuat label setiap lokasi.
    // A = titik awal, 1, 2, 3 = tujuan.
    const labels = points.map((point, index) =>
        index === 0 ? "A" : String(index)
    );


    // Menyimpan ruas yang dipilih oleh urutan perjalanan.
    const selectedEdges = new Set();

    const orderedPoints = [
        points[0],
        ...orderedDestinations
    ];

    orderedPoints.forEach((point, index) => {

        if (index === orderedPoints.length - 1) return;

        const nextPoint = orderedPoints[index + 1];

        selectedEdges.add(`${point.id ?? "start"}-${nextPoint.id}`);
    });


    // ==========================================
    // MEMBUAT HEADER TABEL
    // ==========================================

    const headerRow = document.createElement("tr");

    const cornerHeader = document.createElement("th");
    cornerHeader.textContent = "Dari / Ke";

    headerRow.appendChild(cornerHeader);

    points.forEach((point, index) => {

        const th = document.createElement("th");

        th.textContent = labels[index];
        th.title = point.name;

        headerRow.appendChild(th);
    });

    thead.appendChild(headerRow);


    // ==========================================
    // MEMBUAT ISI TABEL
    // ==========================================

    points.forEach((fromPoint, rowIndex) => {

        const row = document.createElement("tr");

        // Label lokasi asal.
        const rowHeader = document.createElement("th");

        rowHeader.className = "matrix-label";
        rowHeader.textContent = labels[rowIndex];
        rowHeader.title = fromPoint.name;

        row.appendChild(rowHeader);


        points.forEach((toPoint, columnIndex) => {

            const cell = document.createElement("td");

            // Jarak dari lokasi ke dirinya sendiri.
            if (rowIndex === columnIndex) {

                cell.textContent = "—";
                cell.className = "matrix-diagonal";

            } else {

                const distance = matrix[rowIndex][columnIndex];

                cell.textContent = distance === null
                    ? "Tidak tersedia"
                    : formatDistance(distance);

                // Memberikan penanda pada ruas yang dipilih.
                const edgeKey =
                    `${fromPoint.id ?? "start"}-${toPoint.id}`;

                if (selectedEdges.has(edgeKey)) {
                    cell.classList.add("matrix-selected");
                    cell.title = "Ruas yang dipilih dalam perjalanan";
                }
            }

            row.appendChild(cell);
        });

        tbody.appendChild(row);
    });
}


// ==========================================
// 8. EVENT LISTENER DAN INTERAKSI PENGGUNA
// ==========================================

// Pencarian titik awal.
document.getElementById("search-start").addEventListener("click", () =>
    handleSearch(startInput, startResults, selectStartLocation)
);

startInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        handleSearch(startInput, startResults, selectStartLocation);
    }
});

startInput.addEventListener("input", () => {
    startLocation = null;
    startSelected.textContent = "Cari dan pilih hasil pencarian.";

    clearPreviousResults();
});


// Tombol tambah tujuan dan tampilkan rute.
document.getElementById("add-destination").addEventListener("click", addDestination);

buildRouteButton.addEventListener("click", buildRoute);


// Tombol reset perjalanan.
document.getElementById("reset-button").addEventListener("click", () => {
    startLocation = null;
    destinations = [];
    nextDestinationId = 1;

    startInput.value = "";
    startSelected.textContent = "Belum ada titik awal dipilih.";
    startResults.innerHTML = "";

    renderDestinations();
    updateMapTargetOptions();
    clearRouteAndMarkers();

    resultsPanel.classList.add("hidden");

    showStatus("Perjalanan direset. Masukkan titik awal dan tujuan baru.");
});


// Mengubah target lokasi yang akan dipilih melalui peta.
mapTarget.addEventListener("change", () => {
    activeMapTarget = mapTarget.value;
});


// ==========================================
// 9. MEMILIH LOKASI LANGSUNG DARI PETA
// ==========================================

document.addEventListener("map-location-picked", event => {
    const { lat, lng } = event.detail;

    const point = {
        lat,
        lng,
        name: `Titik peta (${lat.toFixed(5)}, ${lng.toFixed(5)})`
    };

    // Jika target yang dipilih adalah titik awal.
    if (activeMapTarget === "start") {
        selectStartLocation(point);
        showStatus("Titik awal dipilih dari peta.", "success");
        return;
    }

    // Jika target yang dipilih adalah salah satu tujuan.
    const destination = destinations.find(place =>
        place.id === Number(activeMapTarget)
    );

    if (!destination) return;

    destination.name = point.name;
    destination.lat = point.lat;
    destination.lng = point.lng;

    renderDestinations();
    updateMapTargetOptions();

    mapTarget.value = String(destination.id);
    activeMapTarget = mapTarget.value;

    showLocationMarkers(startLocation, getValidDestinations());
    clearPreviousResults();

    showStatus("Titik tujuan dipilih dari peta.", "success");
});


// ==========================================
// 10. INISIALISASI
// ==========================================

addDestination();
