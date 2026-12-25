import { createClient } from '@supabase/supabase-js';

/**
 * ============================================================================
 * SUPABASE CONFIGURATION
 * Drop your credentials into `.env` (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY)
 * or replace the fallback strings below for quick local testing.
 * ============================================================================
 */
function normalizeSupabaseUrl(raw = '') {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-z0-9-]+$/i.test(trimmed)) {
    return `https://${trimmed}.supabase.co`;
  }
  return `https://${trimmed}`;
}

const SUPABASE_CONFIG = {
  url: normalizeSupabaseUrl(import.meta.env.VITE_SUPABASE_URL || ''),
  anonKey: (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim(),
};

export const isSupabaseConfigured = Boolean(
  SUPABASE_CONFIG.url &&
    SUPABASE_CONFIG.anonKey &&
    !SUPABASE_CONFIG.url.includes('YOUR_PROJECT_ID') &&
    !SUPABASE_CONFIG.anonKey.includes('YOUR_ANON_PUBLIC_KEY')
);

export const supabase = isSupabaseConfigured
  ? createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
    })
  : null;

/**
 * Unwraps Google Images search wrapper URLs (google.com/imgres?...&imgurl=...)
 * and ensures http/https scheme on pasted image URLs.
 */
export function extractDirectImageUrl(rawUrl = '') {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('data:')) return trimmed;

  try {
    const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const parsed = new URL(withScheme);
    if (
      parsed.hostname.includes('google.') &&
      parsed.pathname.includes('/imgres')
    ) {
      const imgUrl = parsed.searchParams.get('imgurl');
      if (imgUrl) return imgUrl;
    }
    return withScheme;
  } catch {
    return trimmed;
  }
}

function compressImageToDataUrl(file, maxDimension = 420) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format.'));
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Uploads a custom cover image file directly to the Supabase Storage `covers` bucket.
 * Falls back to a compressed data URL if Storage RLS/bucket is not yet configured.
 */
export async function uploadCoverToStorage(file, userId) {
  if (!supabase) {
    throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.');
  }
  if (!userId) {
    throw new Error('You must be signed in to upload custom cover art.');
  }

  const maxSizeBytes = 5 * 1024 * 1024;
  if (file.size > maxSizeBytes) {
    throw new Error('Cover image must be 5 MB or smaller.');
  }

  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
  const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}.${ext || 'jpg'}`;
  const filePath = `${userId}/${uniqueName}`;

  const { error: uploadError } = await supabase.storage
    .from('covers')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type || 'image/jpeg',
    });

  if (uploadError) {
    // Graceful fallback if covers bucket RLS policy hasn't been enabled yet
    console.warn('Supabase Storage upload failed, using compressed cover fallback:', uploadError.message);
    return compressImageToDataUrl(file, 420);
  }

  const { data } = supabase.storage.from('covers').getPublicUrl(filePath);
  if (!data?.publicUrl) {
    return compressImageToDataUrl(file, 420);
  }
  return data.publicUrl;
}

/**
 * Uploads a user's profile avatar image to Supabase Storage (`avatars` bucket, falling back to `covers`).
 */
export async function uploadAvatarToStorage(file, userId) {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }
  if (!userId) {
    throw new Error('You must be signed in to upload a profile picture.');
  }

  const maxSizeBytes = 5 * 1024 * 1024;
  if (file.size > maxSizeBytes) {
    throw new Error('Profile picture must be 5 MB or smaller.');
  }

  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
  const uniqueName = `avatar-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext || 'jpg'}`;
  const filePath = `${userId}/${uniqueName}`;

  let bucket = 'avatars';
  let { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type || 'image/jpeg',
    });

  // Fallback to 'covers' bucket if 'avatars' bucket hasn't been created yet
  if (uploadError && /bucket.*not found/i.test(uploadError.message || '')) {
    bucket = 'covers';
    const retry = await supabase.storage
      .from(bucket)
      .upload(`avatars/${filePath}`, file, {
        cacheControl: '3600',
        upsert: false,
        contentType: file.type || 'image/jpeg',
      });
    uploadError = retry.error;
    if (!uploadError) {
      const { data } = supabase.storage.from(bucket).getPublicUrl(`avatars/${filePath}`);
      return data?.publicUrl;
    }
  }

  if (uploadError) {
    console.warn('Avatar Storage upload failed, using compressed avatar fallback:', uploadError.message);
    return compressImageToDataUrl(file, 256);
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
  if (!data?.publicUrl) {
    return compressImageToDataUrl(file, 256);
  }
  return data.publicUrl;
}
