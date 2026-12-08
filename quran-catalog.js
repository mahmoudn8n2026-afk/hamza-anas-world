/**
 * Structured Quran Audio Catalog & Provider (غراس علم).
 * Keeps reciter metadata, riwayah, source attribution, and asset URL construction
 * decoupled from the UI player components.
 */

export const QURAN_RECITERS = Object.freeze([
  {
    id: 'Minshawy_Murattal_128kbps',
    display_name_ar: 'محمد صديق المنشاوي',
    display_name_en: 'Muhammad Siddiq Al-Minshawi',
    source_name: 'EveryAyah',
    source_url: 'https://everyayah.com/data/Minshawy_Murattal_128kbps/',
    license_note: 'Linked via EveryAyah public recitation archive; not re-hosted.',
    riwayah: 'حفص عن عاصم',
    segmentation_type: 'ayah_by_ayah',
    format: 'audio/mpeg',
    is_verified: true
  },
  {
    id: 'Alafasy_128kbps',
    display_name_ar: 'مشاري راشد العفاسي',
    display_name_en: 'Mishary Rashid Alafasy',
    source_name: 'EveryAyah',
    source_url: 'https://everyayah.com/data/Alafasy_128kbps/',
    license_note: 'Linked via EveryAyah public recitation archive; not re-hosted.',
    riwayah: 'حفص عن عاصم',
    segmentation_type: 'ayah_by_ayah',
    format: 'audio/mpeg',
    is_verified: true
  },
  {
    id: 'Husary_128kbps',
    display_name_ar: 'محمود خليل الحصري',
    display_name_en: 'Mahmoud Khalil Al-Husary',
    source_name: 'EveryAyah',
    source_url: 'https://everyayah.com/data/Husary_128kbps/',
    license_note: 'Linked via EveryAyah public recitation archive; not re-hosted.',
    riwayah: 'حفص عن عاصم',
    segmentation_type: 'ayah_by_ayah',
    format: 'audio/mpeg',
    is_verified: true
  }
]);

const pad3 = n => String(n).padStart(3, '0');

export function getReciterById(id) {
  return QURAN_RECITERS.find(r => r.id === id) || QURAN_RECITERS[0];
}

export function buildRecitationAsset(reciterId, surahNumber, ayahNumber) {
  const reciter = getReciterById(reciterId);
  const file = `${pad3(surahNumber)}${pad3(ayahNumber)}.mp3`;
  return {
    id: `${reciter.id}:${surahNumber}:${ayahNumber}`,
    reciter_id: reciter.id,
    surah_number: Number(surahNumber),
    ayah_number: Number(ayahNumber),
    audio_url: `${reciter.source_url}${file}`,
    format: reciter.format,
    segmentation_type: reciter.segmentation_type,
    source_reference: reciter.source_name
  };
}
