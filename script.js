const API_URL = 'backend.php';

// Toggle Tema
document.getElementById('toggle-btn').addEventListener('click', () => {
    const html = document.documentElement;
    const isDark = html.getAttribute('data-theme') === 'dark';
    html.setAttribute('data-theme', isDark ? 'light' : 'dark');
    document.getElementById('toggle-btn').textContent = isDark ? 'MODE GELAP' : 'MODE CERAH';
});

// Jam Realtime
function updateClock() {
    const now = new Date();
    document.getElementById('live-clock').textContent = now.toLocaleTimeString('id-ID', { hour12: false });
    document.getElementById('live-date').textContent = now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).toUpperCase();
}

// Olah Data Bougenvil & Lainnya
function processRooms(rooms) {
    const grouped = {};

    // Senarai nama ruangan yang dibenarkan (mengikut imej rujukan anda)
    const allowedRooms = [
        "NICU", "TERATAI", "BOUGENVIL", "MAWAR", "NUSA INDAH",
        "ANGGREK", "FLAMBOYAN", "ICU ISOLASI", "MELATI", "ICU", "DAHLIA", "PICU"
    ];

    rooms.forEach(item => {
        let rawName = item.namaruang.toUpperCase();
        let finalName = "LAIN-LAIN"; // Default jika tidak sepadan

        // Logika Penggabungan: Cari jika nama dari API mengandungi kata kunci dari senarai dibenarkan
        for (let allowed of allowedRooms) {
            if (rawName.includes(allowed)) {
                finalName = allowed;
                break;
            }
        }

        if (!grouped[finalName]) {
            grouped[finalName] = {
                nama: finalName,
                total_tt: 0,
                detail: { VIP: 0, KL1: 0, KL2: 0, KL3: 0, NK: 0, NICU: 0, ICU: 0, ISO: 0, ISOC: 0 }
            };
        }

        // Tambah kapasiti ke ruangan yang telah digabungkan
        grouped[finalName].total_tt += parseInt(item.kapasitas) || 0;

        let k = String(item.kodekelas);
        let t = parseInt(item.tersedia) || 0;

        // Mapping Data Tersedia
        if (k === "VIP") grouped[finalName].detail.VIP += t;
        else if (k === "KL1") grouped[finalName].detail.KL1 += t;
        else if (k === "KL2" || k === "12") grouped[finalName].detail.KL2 += t;
        else if (k === "KL3") grouped[finalName].detail.KL3 += t;
        else if (k === "14" || k === "NON") grouped[finalName].detail.NK += t;
        else if (k === "NIC") grouped[finalName].detail.NICU += t;
        else if (k === "ICU") grouped[finalName].detail.ICU += t;

        // Logika tambahan untuk Isolasi jika ada dalam nama ruang
        if (rawName.includes("ISOLASI")) {
            if (rawName.includes("COVID")) grouped[finalName].detail.ISOC += t;
            else grouped[finalName].detail.ISO += t;
        }
    });

    // Susun mengikut turutan dalam allowedRooms agar paparan tetap konsisten
    return allowedRooms
        .map(name => grouped[name])
        .filter(item => item !== undefined); // Buang jika tiada data untuk ruangan tersebut
}

// Render UI
async function fetchBedData() {
    try {
        const response = await fetch(API_URL);
        const result = await response.json();
        if (result && result.rooms) {
            const data = processRooms(result.rooms);
            const container = document.getElementById('bed-container');
            container.innerHTML = data.map(item => `
                <div class="col-xl-4 col-md-6">
                    <div class="card bed-card h-100">
                        <div class="p-3 d-flex justify-content-between align-items-center">
                            <span class="room-name">${item.nama}</span>
                            <div class="border px-2 rounded fw-bold">TOTAL TT: ${item.total_tt}</div>
                        </div>
                        <div class="card-body p-2">
                            <div class="row g-2 text-center">
                                ${createBox("VIP", item.detail.VIP)} ${createBox("KL-1", item.detail.KL1)}
                                ${createBox("KL-2", item.detail.KL2)} ${createBox("KL-3", item.detail.KL3)}
                                ${createBox("NON-KL", item.detail.NK)} ${createBox("NICU", item.detail.NICU)}
                                ${createBox("ICU", item.detail.ICU)} ${createBox("ISO", item.detail.ISO)}
                                ${createBox("ISOC", item.detail.ISOC)}
                            </div>
                        </div>
                    </div>
                </div>
            `).join('');
        }
    } catch (e) { console.error(e); }
}

function createBox(label, value) {
    const statusClass = value > 0 ? 'val-tersedia' : 'val-kosong';
    const displayValue = value === 0 ? '⊘' : value;
    return `<div class="col-4"><div class="class-box"><div class="small fw-bold opacity-50">${label}</div><div class="${statusClass} h4 mb-0">${displayValue}</div></div></div>`;
}

function startScroll() {
    const wrapper = document.getElementById('scroll-wrapper');
    if (!wrapper) return;

    let isResetting = false;

    setInterval(() => {
        // Jika sedang dalam proses reset (kembali ke atas), jangan jalankan scroll bawah
        if (isResetting) return;

        wrapper.scrollTop += 1;

        // Cek jika sudah sampai paling bawah
        if (wrapper.scrollTop + wrapper.clientHeight >= wrapper.scrollHeight - 1) {
            isResetting = true;

            // Tunggu 2 detik di posisi bawah agar user sempat baca kartu terakhir
            setTimeout(() => {
                wrapper.scrollTo({
                    top: 0,
                    behavior: 'smooth' // Ini yang membuat gerakan kembali ke atas menjadi lembut
                });

                // Tunggu proses smooth scroll selesai (sekitar 1-2 detik) baru mulai scroll lagi
                setTimeout(() => {
                    isResetting = false;
                }, 1500);
            }, 2000);
        }
    }, 50); // Kecepatan scroll (50ms = 20fps)
}

updateClock(); fetchBedData(); startScroll();
setInterval(updateClock, 1000); setInterval(fetchBedData, 60000);