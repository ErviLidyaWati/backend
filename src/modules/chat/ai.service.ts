import axios from 'axios';
import { config } from '../../config/env';
import { query } from '../../db/client';

export class AIService {
  async generateResponse(
    userId: string,
    userMessage: string,
    conversationHistory: Array<{ role: string; content: string }>
  ): Promise<string> {
    if (!config.openai.apiKey) {
      return this.fallbackResponse(userId, userMessage);
    }
    
    try {
      const systemPrompt = await this.buildSystemPrompt(userId);
      
      const messages = [
        { role: 'system', content: systemPrompt },
        ...conversationHistory.slice(-10),
        { role: 'user', content: userMessage },
      ];
      
      const response = await axios.post(
        'https://openrouter.ai/api/v1/chat/completions',
        {
          model: config.openai.model,
          messages,
          temperature: 0.7,
          max_tokens: 500,
        },
        {
          headers: {
            'Authorization': `Bearer ${config.openai.apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );
      
      return response.data.choices[0].message.content;
    } catch (error) {
      console.error('OpenAI API Error:', error);
      return this.fallbackResponse(userId, userMessage);
    }
  }
  
  private async buildSystemPrompt(userId: string): Promise<string> {
    const childrenResult = await query(
      'SELECT * FROM children WHERE user_id = $1 ORDER BY date_of_birth DESC LIMIT 1',
      [userId]
    );
    
    let contextInfo = '';
    
    if (childrenResult.rows.length > 0) {
      const child = childrenResult.rows[0];
      
      const growthResult = await query(
        `SELECT * FROM growth_entries
         WHERE child_id = $1
         ORDER BY measurement_date DESC LIMIT 1`,
        [child.id]
      );
      
      if (growthResult.rows.length > 0) {
        const growth = growthResult.rows[0];
        contextInfo = `
Informasi Anak:
- Nama: ${child.name}
- Jenis Kelamin: ${child.gender === 'male' ? 'Laki-laki' : 'Perempuan'}
- Usia: ${this.calculateAge(child.date_of_birth)}

Data Pertumbuhan Terakhir:
- Tanggal Pengukuran: ${growth.measurement_date}
- Berat: ${growth.weight_kg} kg
- Tinggi: ${growth.height_cm} cm
- Z-Score BB/U: ${growth.z_score_wfa?.toFixed(2)}
- Z-Score TB/U: ${growth.z_score_lhfa?.toFixed(2)}
- Status Gizi: ${growth.status_gizi}
`;
      }
    }
    
    const articlesResult = await query(
      'SELECT title, content FROM education_articles ORDER BY created_at DESC LIMIT 5'
    );
    
    const educationContext = articlesResult.rows
      .map(a => `${a.title}: ${a.content.substring(0, 200)}...`)
      .join('\n\n');
    
    return `Anda adalah asisten kesehatan anak yang ahli dalam pertumbuhan dan gizi anak. 
Anda membantu orang tua memahami pertumbuhan anak mereka dan memberikan saran kesehatan.

${contextInfo}

Pengetahuan Edukasi Terkini:
${educationContext}

Tugasmu:
1. Jelaskan hasil pemantauan pertumbuhan dengan bahasa yang mudah dipahami
2. Berikan rekomendasi gizi yang sesuai dengan status anak
3. Jawab pertanyaan seputar kesehatan, gizi, dan tumbuh kembang anak
4. Berikan informasi yang akurat berdasarkan data WHO dan Permenkes Indonesia
5. Jika ada masalah serius, sarankan untuk konsultasi dengan tenaga kesehatan

Gunakan bahasa Indonesia yang ramah dan suportif. Fokus pada solusi praktis.`;
  }
  
  private fallbackResponse(userId: string, userMessage: string): string {
    const lowerMessage = userMessage.toLowerCase();
    
    if (lowerMessage.includes('z-score') || lowerMessage.includes('zscore')) {
      return `Z-Score adalah indikator yang digunakan untuk menilai status gizi anak dibandingkan dengan standar WHO. 

Interpretasi Z-Score:
- Z-Score > -2 SD: Normal
- Z-Score -3 SD hingga -2 SD: Berisiko
- Z-Score < -3 SD: Masalah gizi serius

Untuk informasi lebih detail tentang pertumbuhan anak Anda, silakan tambahkan data pengukuran di menu Pertumbuhan.`;
    }
    
    if (lowerMessage.includes('gizi') || lowerMessage.includes('nutrisi')) {
      return `Gizi seimbang sangat penting untuk pertumbuhan anak optimal. Berikut panduannya:

1. Karbohidrat: Nasi, roti, pasta sebagai sumber energi
2. Protein: Daging, ikan, telur, tahu, tempe untuk pertumbuhan
3. Sayuran: Wortel, bayam, brokoli untuk vitamin dan mineral
4. Buah-buahan: Pisang, apel, pepaya untuk serat dan vitamin
5. Susu: Sebagai sumber kalsium

Pastikan anak makan 3 kali sehari dengan 2 kali snack bergizi.`;
    }
    
    if (lowerMessage.includes('asi') || lowerMessage.includes('menyusui')) {
      return `ASI adalah makanan terbaik untuk bayi. Berikut informasi pentingnya:

- ASI Eksklusif: 0-6 bulan, hanya ASI tanpa tambahan apapun
- ASI Lanjutan: 6-24 bulan, ASI + MPASI
- Manfaat: Antibodi alami, nutrisi lengkap, bonding ibu-bayi

Tips Menyusui:
1. Posisi yang nyaman untuk ibu dan bayi
2. Pastikan perlekatan yang benar
3. Susui sesuai permintaan bayi (on demand)
4. Jaga asupan nutrisi ibu

Jika ada kesulitan, konsultasikan dengan konselor laktasi.`;
    }
    
    if (lowerMessage.includes('mpasi')) {
      return `MPASI (Makanan Pendamping ASI) dimulai saat bayi berusia 6 bulan:

Tahap MPASI:
- 6-8 bulan: Tekstur lumat halus, 2-3 kali sehari
- 9-11 bulan: Tekstur dicincang halus, 3-4 kali sehari
- 12-24 bulan: Makanan keluarga, 3-4 kali sehari + snack

Tips MPASI:
1. Perkenalkan satu jenis makanan baru setiap 3-5 hari
2. Perhatikan tanda alergi
3. Variasikan menu untuk nutrisi lengkap
4. Tetap lanjutkan ASI

Konsultasikan menu MPASI dengan dokter anak Anda.`;
    }
    
    if (lowerMessage.includes('stunting')) {
      return `Stunting adalah kondisi gagal tumbuh pada anak akibat kekurangan gizi kronis. 

Tanda-tanda Stunting:
- Tinggi badan di bawah standar WHO (Z-Score < -2 SD)
- Pertumbuhan terhambat
- Perkembangan kognitif terganggu

Pencegahan:
1. Gizi ibu saat hamil dan menyusui
2. ASI Eksklusif 6 bulan
3. MPASI bergizi sejak 6 bulan
4. Pemantauan pertumbuhan rutin
5. Sanitasi dan kebersihan yang baik

Jika anak menunjukkan tanda stunting, segera konsultasi ke Puskesmas atau dokter anak.`;
    }
    
    return `Terima kasih atas pertanyaan Anda. Saya siap membantu Anda dengan informasi seputar:

- Pertumbuhan dan perkembangan anak
- Gizi dan nutrisi
- ASI dan MPASI
- Pemantauan Z-Score
- Pencegahan stunting
- Tips kesehatan anak

Silakan tanyakan hal spesifik yang ingin Anda ketahui, atau tambahkan data pertumbuhan anak Anda untuk mendapatkan analisis yang lebih personal.`;
  }
  
  private calculateAge(birthDate: string): string {
    const birth = new Date(birthDate);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - birth.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 30) {
      return `${diffDays} hari`;
    } else if (diffDays < 365) {
      const months = Math.floor(diffDays / 30);
      return `${months} bulan`;
    } else {
      const years = Math.floor(diffDays / 365);
      const months = Math.floor((diffDays % 365) / 30);
      return `${years} tahun ${months} bulan`;
    }
  }
}