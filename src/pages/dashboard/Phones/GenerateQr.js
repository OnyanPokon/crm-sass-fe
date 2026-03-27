import { BASE_URL } from '@/utils/api';

export async function generateQr(id) {
  try {
    const response = await fetch(`${BASE_URL}/phone/${id}/qr?format=image`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
        // kalau butuh auth
        // Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({}) // 🔥 penting walaupun kosong
    });

    if (!response.ok) {
      throw new Error('Failed to generate QR');
    }

    // 🔥 asumsi response image (blob)
    const blob = await response.blob();
    const imageUrl = URL.createObjectURL(blob);

    return imageUrl;
  } catch (error) {
    console.error('QR Error:', error);
    throw error;
  }
}
