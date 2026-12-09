// Greedy nearest-neighbor: pilih tujuan belum dikunjungi dengan jarak jalan terkecil.
function getGreedyOrder(start, destinations, distanceMatrix) {
  const remaining = destinations.map((place,index) => ({...place,originalIndex:index,matrixIndex:index+1}));
  const result = [];
  let currentMatrixIndex = 0; // indeks 0 pada matriks adalah titik awal
  while (remaining.length > 0) {
    let nearestPosition = -1;
    let shortestDistance = Infinity;
    for (let i=0;i<remaining.length;i++) {
      const candidate = remaining[i];
      const distance = distanceMatrix[currentMatrixIndex][candidate.matrixIndex];
      if (distance !== null && distance < shortestDistance) { shortestDistance = distance; nearestPosition = i; }
    }
    if (nearestPosition === -1) throw new Error("Ada tujuan yang tidak dapat dijangkau dari posisi saat ini.");
    const nearest = remaining.splice(nearestPosition,1)[0];
    result.push(nearest);
    currentMatrixIndex = nearest.matrixIndex;
  }
  return result;
}
