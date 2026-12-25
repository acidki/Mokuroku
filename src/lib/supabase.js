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
 * Uploads a custom cover image file directly to the Supabase Storage `covers` bucket.
 * Returns the public URL of the uploaded image.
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
    throw uploadError;
  }

  const { data } = supabase.storage.from('covers').getPublicUrl(filePath);
  if (!data?.publicUrl) {
    throw new Error('Uploaded file, but failed to retrieve public URL.');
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
    throw uploadError;
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
  if (!data?.publicUrl) {
    throw new Error('Uploaded avatar, but failed to retrieve public URL.');
  }
  return data.publicUrl;
}
