const express = require('express');
const app = express();
const port = 3000;

app.use(express.json());
app.use(express.static('public'));


// ======================
// DATA GEJALA
// ======================
const symptoms = [
    { id: 'B1', label: 'Tidak ada gambar tertampil di monitor' },
    { id: 'B2', label: 'Terdapat garis horizontal / vertikal ditengah monitor' },
    { id: 'B3', label: 'Tidak ada tampilan awal bios' },
    { id: 'B4', label: 'Muncul pesan error pada bios' },
    { id: 'B5', label: 'Alarm bios berbunyi' },
    { id: 'B6', label: 'Terdengar suara aneh pada HDD' },
    { id: 'B7', label: 'Sering hang/crash saat aplikasi' },
    { id: 'B8', label: 'Selalu Scandisk saat booting' },
    { id: 'B9', label: 'Error saat aplikasi grafis' },
    { id: 'B10', label: 'Driver tidak terdeteksi' },
    { id: 'B11', label: 'OS restart otomatis' },
    { id: 'B12', label: 'Blue screen Windows' },
    { id: 'B13', label: 'Tidak ada suara keluar' },
    { id: 'B14', label: 'Error aplikasi audio' },
    { id: 'B15', label: 'Error saat OS load dari HDD' },
    { id: 'B16', label: 'Semua kipas tidak berputar' },
    { id: 'B17', label: 'Sering mati mendadak' },
    { id: 'B18', label: 'Virtual memory kurang' },
    { id: 'B19', label: 'Aplikasi lambat' },
    { id: 'B20', label: 'Grafis berat' },
    { id: 'B21', label: 'Device tidak terdeteksi di BIOS' },
    { id: 'B22', label: 'Informasi BIOS salah' },
    { id: 'B23', label: 'Sebagian perangkat bekerja' },
    { id: 'B24', label: 'Keyboard tidak berfungsi' },
    { id: 'B25', label: 'Mouse tidak merespon' }
];


// ======================
// DATA KERUSAKAN
// ======================
const damages = {
    A1: 'MONITOR RUSAK',
    A2: 'MEMORI RUSAK',
    A3: 'HDD RUSAK',
    A4: 'VGA RUSAK',
    A5: 'SOUND CARD RUSAK',
    A6: 'OS BERMASALAH',
    A7: 'APLIKASI RUSAK',
    A8: 'PSU RUSAK',
    A9: 'PROSESOR RUSAK',
    A10: 'MEMORY KURANG',
    A11: 'MEMORY VGA KURANG',
    A12: 'PROSESOR LEMAH',
    A13: 'KABEL IDE RUSAK',
    A14: 'DAYA PSU KURANG',
    A15: 'USB RUSAK',
    A16: 'KEYBOARD RUSAK',
    A17: 'MOUSE RUSAK'
};


// ======================
// KNOWLEDGE BASE (SESUAI GAMBAR ✔)
// Format:
// Bx: [A1, A4, ...] artinya gejala itu berhubungan ke kerusakan tsb
// ======================
const knowledgeBase = {

    B1: ['A1','A4','A9'],
    B2: ['A1'],
    B3: ['A2','A4','A9'],
    B4: ['A2','A9'],
    B5: ['A2','A4','A9','A14'],
    B6: ['A3'],
    B7: ['A3','A7'],
    B8: ['A3'],
    B9: ['A4','A11'],
    B10: ['A3','A4','A5','A15','A16','A17'],
    B11: ['A2','A6'],
    B12: ['A2','A4','A7'],
    B13: ['A4','A5'],
    B14: ['A5'],
    B15: ['A6'],
    B16: ['A8'],
    B17: ['A8'],
    B18: ['A10'],
    B19: ['A10','A12'],
    B20: ['A11'],
    B21: ['A3','A13'],
    B22: ['A3'],
    B23: ['A14'],
    B24: ['A16'],
    B25: ['A17']
};


// ======================
// API GET GEJALA
// ======================
app.get('/api/symptoms', (req, res) => {
    res.json(symptoms);
});


// ======================
// API DIAGNOSIS (BERDASARKAN TABEL)
// ======================
app.post('/api/diagnose', (req, res) => {
    const selected = req.body.symptoms || [];

    let score = {};

    // hitung skor tiap kerusakan
    selected.forEach(symptom => {
        const relatedDamages = knowledgeBase[symptom] || [];

        relatedDamages.forEach(damage => {
            if (!score[damage]) score[damage] = 0;
            score[damage]++;
        });
    });

    // ubah ke array hasil
    let results = Object.keys(score).map(damage => {
        // total gejala yang berhubungan dengan damage tsb
        const totalSymptoms = Object.values(knowledgeBase)
            .filter(arr => arr.includes(damage)).length;

        const match = score[damage];

        return {
            damageCode: damage,
            damageName: damages[damage],
            matchPercentage: Math.round((match / totalSymptoms) * 100),
            matchedCount: match,
            totalNeeded: totalSymptoms
        };
    });

    // 🔥 SORT TERBESAR
    results.sort((a,b)=>b.matchPercentage-a.matchPercentage);

    res.json({ results });
});


// ======================
// Jalankan server secara lokal jika tidak di lingkungan produksi (Vercel)
if (process.env.NODE_ENV !== 'production') {
    app.listen(port, () => {
        console.log(`Server berjalan di http://localhost:${port}`);
    });
}

// Export app untuk Vercel
module.exports = app;