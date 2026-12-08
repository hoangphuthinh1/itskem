import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('YOUR_PROJECT_ID') &&
    !supabaseAnonKey.includes('YOUR_SUPABASE_ANON_KEY')
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true
      }
    })
  : null;

/**
 * Lay profile nguoi dung tu bang profiles tren Supabase BE (chua role: student | tutor | admin).
 * Quyen admin duoc xac thuc hoan toan phia Backend, khong luu tai khoan/mat khau admin o Frontend.
 */
export async function fetchUserProfile(userId) {
  if (!supabase || !userId) return null;
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  if (error) return null;
  return data;
}

export async function signUpWithBackend({ fullName, email, password, role }) {
  if (!supabase) {
    return {
      error: {
        message: 'Hệ thống tạm thời chưa sẵn sàng. Vui lòng thử lại sau.'
      }
    };
  }
  const safeRole = role === 'tutor' ? 'tutor' : 'student';
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName.trim(),
        role: safeRole
      }
    }
  });
  return { data, error };
}

export async function signInWithBackend({ email, password }) {
  if (!supabase) {
    return {
      error: {
        message: 'Hệ thống tạm thời chưa sẵn sàng. Vui lòng thử lại sau.'
      }
    };
  }
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  return { data, error };
}

export async function signOutWithBackend() {
  if (!supabase) return;
  await supabase.auth.signOut();
}
