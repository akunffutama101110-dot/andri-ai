ANDRI AI — STARTER PROJECT

Yang sudah ada:
- UI chat responsif tema merah/hitam.
- Chat online melalui backend.
- API key hanya dibaca server, tidak ditaruh di aplikasi/browser.
- Tombol percakapan baru dan saran prompt.
- PWA dasar agar bisa dipasang dari browser yang mendukung.

PENTING:
1. Ini source project awal, belum APK siap pasang dan belum di-hosting.
2. Perlu server Node.js yang mendukung Node 18+ dan HTTPS.
3. Salin .env.example menjadi .env pada server, lalu isi OPENAI_API_KEY.
4. Jangan pernah membagikan API key di APK, screenshot, atau chat grup.
5. Atur batas pemakaian, autentikasi akun, moderasi, dan biaya sebelum dibagikan ke teman.
6. Untuk membuat APK Android, proyek web ini perlu dibungkus dengan Capacitor/Android Studio dan ditandatangani. Belum termasuk proses build APK.

Jalankan lokal:
- npm install
- set variabel OPENAI_API_KEY di environment server
- npm start
- buka http://localhost:3000

Admin/premium:
Belum diaktifkan pada starter ini. Sistem login admin, pembayaran/premium,
kuota pengguna, database riwayat, serta dashboard pemilik harus ditambahkan
di backend sebelum distribusi publik.
