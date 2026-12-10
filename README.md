# GREK | Multi-Destination Navigation
_Sebagai Projek Akhir 2 Mata Kuliah Struktur Data & Analisa Algoritma_

---

Aplikasi navigasi multi-tujuan berbasis web yang memungkinkan pengguna menentukan satu titik awal dan beberapa titik tujuan untuk mendapatkan rute perjalanan paling sesuai. Aplikasi ini menyediakan dua metode penyusunan rute, yaitu **Sesuai Urutan** dan **Otomatis menggunakan Greedy Algorithm (Nearest-Neighbor)**.

Grek dikembangkan dengan memanfaatkan peta OpenStreetMap, Leaflet, dan layanan routing OSRM untuk menghitung jarak perjalanan berdasarkan jaringan jalan yang tersedia.

---

## 1. Deskripsi Proyek

Grek adalah aplikasi navigasi yang dirancang untuk membantu pengguna merencanakan perjalanan dengan beberapa titik tujuan dalam satu kali perjalanan.

Pengguna dapat menentukan lokasi awal dan menambahkan beberapa tujuan melalui pencarian nama tempat maupun pemilihan titik secara langsung pada peta. Setelah seluruh lokasi ditentukan, aplikasi akan menghitung dan menampilkan rute perjalanan berdasarkan metode yang dipilih.

Terdapat dua metode yang dapat digunakan:

1. **Sesuai Urutan (Ordered Route)**  
   Rute disusun berdasarkan urutan tujuan yang dimasukkan oleh pengguna. Aplikasi akan mengunjungi tujuan pertama, kemudian tujuan kedua, dan seterusnya.

2. **Otomatis (Greedy Algorithm)**  
   Aplikasi menentukan urutan kunjungan secara otomatis menggunakan algoritma Greedy (Nearest-Neighbor). Dari posisi saat ini, algoritma memilih tujuan yang belum dikunjungi dengan jarak jalan paling pendek. Proses tersebut diulangi sampai seluruh tujuan dikunjungi.

Hasil perhitungan ditampilkan dalam bentuk garis rute pada peta, urutan kunjungan, jarak setiap ruas, dan total jarak perjalanan.

---

## 2. Demo dan Simulasi Aplikasi

**Video Demo:**

https://drive.google.com/file/d/1p37c7K5NrWdHooA6FTBmn0UYDWUQ8STD/view?usp=drive_link

**Dokumentasi Tampilan Awal Aplikasi:**
<p align="center">
  <img src="images/tampilanawal.png" width="800">
</p>

---

## 3. Fitur Utama

### A. Pengaturan Lokasi Perjalanan
- Menentukan satu titik awal perjalanan.
- Menambahkan lebih dari satu titik tujuan.
- Mencari lokasi berdasarkan nama tempat atau alamat.
- Memilih lokasi secara langsung dengan mengeklik peta.
- Mengubah dan menghapus titik tujuan.

### B. Dua Metode Penyusunan Rute

**1. Sesuai Urutan**

Pengguna menentukan sendiri urutan perjalanan melalui urutan input tujuan.

Contoh:

Titik Awal → Tujuan 1 → Tujuan 2 → Tujuan 3

**2. Otomatis (Greedy Algorithm)**

Aplikasi mengabaikan urutan input pengguna dan menentukan tujuan berikutnya berdasarkan jarak jalan terpendek dari posisi saat ini.

Contoh:

Urutan Input:
- Tujuan 1
- Tujuan 2
- Tujuan 3

Urutan Hasil Greedy:
- Titik Awal
- Tujuan 3
- Tujuan 1
- Tujuan 2

### C. Visualisasi Rute
- Menampilkan marker titik awal dan seluruh titik tujuan.
- Menggambar garis rute berdasarkan jaringan jalan.
- Menyesuaikan tampilan peta agar seluruh rute terlihat.
- Menampilkan urutan kunjungan lokasi.

### D. Informasi Jarak
- Menampilkan jarak setiap ruas perjalanan.
- Menampilkan total jarak keseluruhan.
- Menampilkan jumlah titik tujuan yang dikunjungi.

### E. Animasi Perjalanan
Aplikasi dilengkapi animasi kendaraan berupa sepeda motor yang bergerak mengikuti geometri jalan hasil perhitungan routing. Animasi ini memberikan gambaran visual mengenai perjalanan dari titik awal hingga seluruh tujuan.

---

## 4. Teknologi yang Digunakan

| Teknologi | Fungsi |
|---|---|
| HTML5 | Menyusun struktur halaman aplikasi. |
| CSS3 | Mengatur tampilan dan responsivitas antarmuka. |
| JavaScript | Mengatur interaksi pengguna, pengolahan data, dan algoritma rute. |
| Leaflet.js | Menampilkan peta interaktif dan marker lokasi. |
| OpenStreetMap | Menyediakan data dan tampilan peta. |
| Nominatim API | Mengubah pencarian nama tempat menjadi koordinat geografis (geocoding). |
| OSRM API | Menghitung matriks jarak jalan dan geometri rute perjalanan. |

### Library dan API

- Leaflet: https://leafletjs.com/
- OpenStreetMap: https://www.openstreetmap.org/
- Nominatim: https://nominatim.org/
- OSRM: https://project-osrm.org/

---

## 5. Cara Kerja Aplikasi

Secara umum, proses aplikasi terdiri dari beberapa tahapan berikut.

### 1. Input Lokasi

Pengguna menentukan:
- Satu titik awal.
- Satu atau lebih titik tujuan.

Lokasi dapat ditentukan melalui pencarian menggunakan Nominatim atau dengan mengeklik peta secara langsung.

Setiap lokasi yang dipilih disimpan dalam bentuk objek yang berisi nama lokasi, latitude, dan longitude.

### 2. Menghitung Jarak Jalan

Setelah seluruh lokasi dipilih, aplikasi menggunakan OSRM Table API untuk menghitung jarak jalan antar lokasi.

Data jarak tersebut disimpan dalam bentuk matriks dua dimensi.

Contoh ilustrasi matriks jarak:

| Dari / Ke | A | B | C |
|---|---:|---:|---:|
| A | 0 | 2 km | 4 km |
| B | 2,5 km | 0 | 1,5 km |
| C | 4,2 km | 1,8 km | 0 |

Keterangan:
- A merupakan titik awal.
- B merupakan tujuan pertama.
- C merupakan tujuan kedua, dan seterusnya.
- Nilai pada matriks menunjukkan jarak jalan dari satu lokasi menuju lokasi lainnya.

Jarak dapat berbeda antara A menuju B dan B menuju A karena jaringan jalan yang digunakan tidak selalu simetris.

### 3. Menentukan Urutan Perjalanan

Setelah data jarak diperoleh, aplikasi menentukan urutan perjalanan berdasarkan metode yang dipilih pengguna.

**Metode Sesuai Urutan**

Aplikasi langsung menggunakan urutan tujuan yang dimasukkan pengguna tanpa melakukan pengurutan ulang.

**Metode Greedy**

Aplikasi menggunakan matriks jarak untuk mencari tujuan terdekat yang belum dikunjungi.

Prosesnya:
1. Menentukan titik awal sebagai posisi saat ini.
2. Memeriksa seluruh tujuan yang belum dikunjungi.
3. Membandingkan jarak dari posisi saat ini menuju setiap tujuan yang tersisa.
4. Memilih tujuan dengan jarak paling pendek.
5. Menghapus tujuan yang sudah dipilih dari daftar tujuan yang belum dikunjungi.
6. Memperbarui posisi saat ini menjadi tujuan yang baru dikunjungi.
7. Mengulangi proses sampai seluruh tujuan dikunjungi.

Artinya, setiap pemilihan tujuan dilakukan berdasarkan posisi terbaru, bukan selalu berdasarkan titik awal.

### 4. Menghitung dan Menampilkan Rute

Setelah urutan perjalanan diperoleh, aplikasi menggunakan OSRM Route API untuk mendapatkan:
- Geometri rute perjalanan.
- Jarak setiap ruas perjalanan.
- Total jarak keseluruhan.

Geometri rute kemudian diteruskan ke Leaflet untuk digambarkan sebagai garis pada peta.

### 5. Menampilkan Animasi Kendaraan

Koordinat geometri rute digunakan sebagai jalur pergerakan kendaraan.

Aplikasi menghitung jarak kumulatif antar koordinat, kemudian memperbarui posisi marker kendaraan secara bertahap menggunakan `requestAnimationFrame()`.

Dengan cara tersebut, kendaraan terlihat bergerak mengikuti jalur jalan yang telah dihitung.

---

## 6. Implementasi Greedy Algorithm

Algoritma yang digunakan adalah **Greedy Nearest-Neighbor**, yaitu algoritma yang memilih solusi terbaik secara lokal pada setiap langkah.

Dalam aplikasi ini, solusi lokal yang dimaksud adalah tujuan dengan jarak jalan paling pendek dari posisi saat ini.

### Pseudocode

```text
MULAI

Input:
    Titik awal
    Daftar seluruh titik tujuan
    Matriks jarak jalan

Inisialisasi:
    Posisi saat ini = titik awal
    Daftar tujuan tersisa = seluruh tujuan
    Hasil rute = kosong

SELAMA daftar tujuan tersisa tidak kosong:

    Jarak minimum = tak hingga
    Tujuan terdekat = belum ditemukan

    UNTUK setiap tujuan dalam daftar tujuan tersisa:

        Hitung jarak dari posisi saat ini
        menuju tujuan tersebut

        JIKA jarak lebih kecil dari jarak minimum:

            Jarak minimum = jarak
            Tujuan terdekat = tujuan tersebut

    JIKA tujuan terdekat tidak ditemukan:
        Tampilkan pesan kesalahan

    Masukkan tujuan terdekat ke hasil rute

    Hapus tujuan tersebut dari daftar tujuan tersisa

    Perbarui posisi saat ini menjadi
    tujuan terdekat

KEMBALIKAN hasil rute

SELESAI
```

### Contoh Simulasi Perhitungan

Misalkan terdapat satu titik awal (A) dan tiga titik tujuan (B, C, D).

Matriks jarak ilustrasi:

| Dari / Ke | A | B | C | D |
|---|---:|---:|---:|---:|
| A | 0 | 5 km | 3 km | 2 km |
| B | 5 km | 0 | 4 km | 6 km |
| C | 3 km | 4 km | 0 | 1 km |
| D | 2 km | 6 km | 1 km | 0 |

**Iterasi 1: Dari A**

Tujuan yang tersedia:
- B = 5 km
- C = 3 km
- D = 2 km

Tujuan terdekat adalah D.

Posisi sekarang menjadi D.

**Iterasi 2: Dari D**

Tujuan yang tersisa:
- B = 6 km
- C = 1 km

Tujuan terdekat adalah C.

Posisi sekarang menjadi C.

**Iterasi 3: Dari C**

Tujuan yang tersisa:
- B = 4 km

Tujuan berikutnya adalah B.

Hasil akhir:

```text
A → D → C → B
```

Total jarak ilustrasi:

```text
A → D = 2 km
D → C = 1 km
C → B = 4 km

Total = 7 km
```

**Catatan:** Greedy Nearest-Neighbor tidak selalu menghasilkan rute dengan total jarak paling minimum secara global. Algoritma ini memilih jarak terpendek pada setiap langkah berdasarkan posisi saat itu.

---

## 7. Struktur Folder Proyek

Struktur direktori proyek:

```text
project-2-strukdat/
│
├── index.html
├── style.css
├── README.md
│
└── js/
    ├── main.js
    ├── map.js
    ├── geocoding.js
    ├── routing.js
    └── greedy.js
```

## 8. Cara Menjalankan Aplikasi

### Langkah Menjalankan

1. Clone repository:

```bash
git clone https://github.com/USERNAME/REPOSITORY.git
```

2. Masuk ke folder proyek:

```bash
cd REPOSITORY
```

3. Pastikan struktur folder dan nama file sudah sesuai dengan struktur proyek.

4. Buka folder menggunakan Visual Studio Code.

5. Jalankan file `index.html` menggunakan Live Server.

6. Aplikasi akan terbuka pada browser.

---

## 9. Panduan Penggunaan Aplikasi

1. Masukkan nama lokasi titik awal pada kolom pencarian.
2. Klik tombol **Cari**.
3. Pilih lokasi yang sesuai dari hasil pencarian.
4. Klik **Tambah Tujuan** untuk menambahkan titik tujuan.
5. Cari dan pilih lokasi untuk setiap tujuan.
6. Pilih metode penyusunan rute:
   - Sesuai Urutan.
   - Otomatis (Greedy).
7. Klik **Tampilkan Rute**.
8. Tunggu proses perhitungan selesai.
9. Lihat garis rute pada peta, urutan kunjungan, jarak setiap ruas, dan total jarak perjalanan.
10. Amati animasi kendaraan yang bergerak mengikuti rute.

Pengguna juga dapat memilih lokasi secara langsung dengan mengeklik peta dan menentukan kolom lokasi yang ingin diisi melalui pilihan target pada area peta.

---

## 10. Batasan Aplikasi

Beberapa hal yang perlu diperhatikan:

- Aplikasi membutuhkan koneksi internet untuk mengakses peta dan layanan API.
- Hasil rute bergantung pada ketersediaan data jaringan jalan dari OpenStreetMap dan OSRM.
- Lokasi yang tidak dapat dihubungkan melalui jaringan jalan dapat menyebabkan proses perhitungan gagal.
- Algoritma Greedy memilih tujuan berdasarkan jarak terpendek pada setiap langkah dan tidak menjamin total rute paling optimal secara global.
- Layanan Nominatim dan OSRM publik memiliki batas penggunaan sehingga aplikasi tidak ditujukan untuk penggunaan berskala besar tanpa layanan routing sendiri.

---
