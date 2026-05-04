-- Create education categories table
CREATE TABLE IF NOT EXISTS education_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    icon VARCHAR(255),
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create education articles table
CREATE TABLE IF NOT EXISTS education_articles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category_id UUID REFERENCES education_categories(id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    thumbnail VARCHAR(255),
    author VARCHAR(255),
    read_time INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create user bookmarks table
CREATE TABLE IF NOT EXISTS user_bookmarks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    article_id UUID NOT NULL REFERENCES education_articles(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, article_id)
);

CREATE INDEX idx_education_articles_category_id ON education_articles(category_id);
CREATE INDEX idx_education_articles_created_at ON education_articles(created_at);
CREATE INDEX idx_user_bookmarks_user_id ON user_bookmarks(user_id);
CREATE INDEX idx_user_bookmarks_article_id ON user_bookmarks(article_id);

-- Insert default categories
INSERT INTO education_categories (name, icon, description) VALUES
('Kehamilan', 'pregnancy_icon', 'Informasi seputar kehamilan dan persiapan melahirkan'),
('Makanan Bayi', 'baby_food_icon', 'Panduan MPASI dan nutrisi bayi'),
('Kesehatan Anak', 'health_icon', 'Tips menjaga kesehatan anak'),
('Tumbuh Kembang', 'growth_icon', 'Milestone dan perkembangan anak'),
('Gizi Seimbang', 'nutrition_icon', 'Panduan gizi seimbang untuk anak'),
('ASI & Menyusui', 'breastfeeding_icon', 'Tips dan informasi ASI eksklusif'),
('Imunisasi', 'vaccine_icon', 'Jadwal dan pentingnya imunisasi'),
('Kebersihan', 'hygiene_icon', 'Kebersihan dan sanitasi untuk anak'),
('Penyakit Umum', 'disease_icon', 'Penyakit umum pada anak dan pencegahannya'),
('Stimulasi Anak', 'stimulation_icon', 'Aktivitas stimulasi perkembangan anak'),
('Kesehatan Mental', 'mental_health_icon', 'Kesehatan mental ibu dan anak'),
('Konseling Gizi', 'counseling_icon', 'Konsultasi dan konseling gizi');

-- Insert sample articles
INSERT INTO education_articles (category_id, title, content, author, read_time) 
SELECT 
    (SELECT id FROM education_categories WHERE name = 'ASI & Menyusui'),
    'Pentingnya ASI Eksklusif 6 Bulan Pertama',
    'ASI eksklusif adalah pemberian ASI saja tanpa tambahan cairan atau makanan lain kepada bayi sejak lahir hingga usia 6 bulan. ASI mengandung semua nutrisi yang dibutuhkan bayi untuk tumbuh kembang optimal. Manfaat ASI eksklusif meliputi: perlindungan dari infeksi, nutrisi lengkap dan seimbang, meningkatkan ikatan ibu dan bayi, serta mengurangi risiko penyakit kronis di masa depan.',
    'Dr. Siti Nurjanah, SpA',
    5
WHERE EXISTS (SELECT 1 FROM education_categories WHERE name = 'ASI & Menyusui');

INSERT INTO education_articles (category_id, title, content, author, read_time)
SELECT
    (SELECT id FROM education_categories WHERE name = 'Makanan Bayi'),
    'Panduan MPASI Pertama untuk Bayi 6 Bulan',
    'MPASI (Makanan Pendamping ASI) diberikan mulai usia 6 bulan untuk melengkapi kebutuhan nutrisi yang tidak dapat dipenuhi ASI saja. Langkah memulai MPASI: 1) Mulai dengan tekstur lumat halus, 2) Berikan satu jenis makanan baru setiap 3-5 hari, 3) Perhatikan reaksi alergi, 4) Tingkatkan tekstur bertahap, 5) Tetap lanjutkan ASI. Contoh MPASI awal: pure pisang, pure alpukat, bubur beras, pure wortel.',
    'Dr. Maya Kusuma, SpGK',
    7
WHERE EXISTS (SELECT 1 FROM education_categories WHERE name = 'Makanan Bayi');

INSERT INTO education_articles (category_id, title, content, author, read_time)
SELECT
    (SELECT id FROM education_categories WHERE name = 'Tumbuh Kembang'),
    'Milestone Perkembangan Anak Usia 0-12 Bulan',
    'Setiap anak berkembang dengan kecepatan berbeda, namun ada milestone umum yang perlu diperhatikan. 0-3 bulan: mengangkat kepala, tersenyum, menggenggam. 4-6 bulan: tengkurap, duduk dengan bantuan, meraih benda. 7-9 bulan: duduk sendiri, merangkak, berdiri dengan pegangan. 10-12 bulan: berdiri sendiri, melangkah, mengucapkan kata pertama. Jika terdapat keterlambatan signifikan, konsultasikan dengan dokter anak.',
    'Dr. Andi Prasetyo, SpA',
    6
WHERE EXISTS (SELECT 1 FROM education_categories WHERE name = 'Tumbuh Kembang');

INSERT INTO education_articles (category_id, title, content, author, read_time)
SELECT
    (SELECT id FROM education_categories WHERE name = 'Gizi Seimbang'),
    'Menu Gizi Seimbang untuk Anak 1-3 Tahun',
    'Anak usia 1-3 tahun membutuhkan nutrisi lengkap untuk pertumbuhan optimal. Komponen menu seimbang: 1) Karbohidrat: nasi, roti, pasta, 2) Protein: daging, ikan, telur, tahu, tempe, 3) Sayuran: wortel, bayam, brokoli, 4) Buah-buahan: pisang, apel, pepaya, 5) Susu dan produk turunannya. Porsi makan: 3-4 kali makan utama dan 2 kali snack. Hindari gula berlebih, makanan tinggi garam, dan makanan olahan.',
    'Dr. Fitri Handayani, SpGK',
    8
WHERE EXISTS (SELECT 1 FROM education_categories WHERE name = 'Gizi Seimbang');

INSERT INTO education_articles (category_id, title, content, author, read_time)
SELECT
    (SELECT id FROM education_categories WHERE name = 'Imunisasi'),
    'Jadwal Imunisasi Lengkap untuk Bayi dan Anak',
    'Imunisasi adalah cara terbaik melindungi anak dari penyakit berbahaya. Jadwal imunisasi dasar: 0 bulan (Hepatitis B, Polio 0), 1 bulan (BCG), 2 bulan (DPT-HB-Hib 1, Polio 1), 3 bulan (DPT-HB-Hib 2, Polio 2), 4 bulan (DPT-HB-Hib 3, Polio 3, IPV), 9 bulan (Campak). Imunisasi lanjutan: 18 bulan (DPT-HB-Hib, Campak), 24 bulan (Typhoid). Imunisasi tambahan seperti Rotavirus, PCV, Influenza juga direkomendasikan. Simpan kartu imunisasi dengan baik.',
    'Dr. Budi Santoso, SpA',
    10
WHERE EXISTS (SELECT 1 FROM education_categories WHERE name = 'Imunisasi');