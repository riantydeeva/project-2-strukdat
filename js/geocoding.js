// Mengubah nama tempat/alamat menjadi koordinat menggunakan Nominatim.
const NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";
async function searchPlaces(query) {
  const trimmedQuery = query.trim();
  if (trimmedQuery.length < 3) throw new Error("Ketik minimal 3 karakter untuk mencari lokasi.");
  const url = new URL(NOMINATIM_URL);
  url.search = new URLSearchParams({q:trimmedQuery,format:"jsonv2",limit:"5",addressdetails:"1"});
  const response = await fetch(url);
  if (!response.ok) throw new Error("Layanan pencarian lokasi sedang bermasalah. Coba lagi nanti.");
  const results = await response.json();
  return results.map(item => ({name:item.display_name,lat:Number(item.lat),lng:Number(item.lon)}));
}
