// src/lib/auth-store.ts
// ── SUPABASE AUTH + PROFILES ──────────────────────────────────────────
// Replaces the old localStorage-based auth system.
// All data is now persisted in Supabase auth.users + public.profiles.

import { supabase } from './supabase';
import type { User, Session } from '@supabase/supabase-js';

// ── TYPE DEFINITIONS ──────────────────────────────────────────────────

export interface RegisteredUser {
  id: string;
  profileFor: string;
  name: string;
  mobile: string;
  email?: string;
  dob?: string;
  gender?: 'male' | 'female';
  height?: string;
  weight?: string;
  physicalStatus?: string;
  maritalStatus?: string;
  religion?: string;
  caste?: string;
  subcaste?: string;
  gothram?: string;
  motherTongue?: string;
  education?: string;
  college?: string;
  occupation?: string;
  company?: string;
  employmentType?: string;
  income?: string;
  country?: string;
  state?: string;
  city?: string;
  nativePlace?: string;
  diet?: string;
  smoking?: string;
  drinking?: string;
  disabilities?: string;
  star?: string;
  rasi?: string;
  dhosham?: string;
  languages?: string[];
  hobbies?: string[];
  interests?: string[];
  about?: string;
  photoUrl?: string;
  isVerified?: boolean;
  isPremium?: boolean;
  partnerAgeMin?: number;
  partnerAgeMax?: number;
  partnerReligion?: string;
  partnerCaste?: string;
  partnerEducation?: string;
  partnerOccupation?: string;
  partnerIncome?: string;
  partnerHeightMin?: string;
  partnerHeightMax?: string;
  partnerCountry?: string;
  partnerMaritalStatus?: string[];
  partnerMotherTongue?: string[];
  fatherOccupation?: string;
  motherOccupation?: string;
  familyStatus?: string;
  familyType?: string;
  brothers?: number;
  sisters?: number;
  createdAt: string;
  lastActive?: string;
}

export type RegisterPayload = Omit<RegisteredUser, 'id' | 'createdAt' | 'isVerified' | 'isPremium'> & {
  password: string;
};

// ── DB ↔ APP SHAPE ADAPTERS ───────────────────────────────────────────

// Convert snake_case DB row → camelCase app object
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function dbToUser(row: Record<string, any>): RegisteredUser {
  return {
    id: row.id,
    profileFor: row.profile_for ?? '',
    name: row.name ?? '',
    mobile: row.mobile ?? '',
    email: row.email ?? undefined,
    dob: row.dob ?? undefined,
    gender: row.gender as 'male' | 'female' | undefined,
    height: row.height ?? undefined,
    weight: row.weight ?? undefined,
    physicalStatus: row.physical_status ?? undefined,
    maritalStatus: row.marital_status ?? undefined,
    religion: row.religion ?? undefined,
    caste: row.caste ?? undefined,
    subcaste: row.subcaste ?? undefined,
    gothram: row.gothram ?? undefined,
    motherTongue: row.mother_tongue ?? undefined,
    education: row.education ?? undefined,
    college: row.college ?? undefined,
    occupation: row.occupation ?? undefined,
    company: row.company ?? undefined,
    employmentType: row.employment_type ?? undefined,
    income: row.income ?? undefined,
    country: row.country ?? 'India',
    state: row.state ?? undefined,
    city: row.city ?? undefined,
    nativePlace: row.native_place ?? undefined,
    diet: row.diet ?? undefined,
    smoking: row.smoking ?? undefined,
    drinking: row.drinking ?? undefined,
    disabilities: row.disabilities ?? undefined,
    star: row.star ?? undefined,
    rasi: row.rasi ?? undefined,
    dhosham: row.dhosham ?? undefined,
    languages: row.languages ?? [],
    hobbies: row.hobbies ?? [],
    interests: row.interests ?? [],
    about: row.about ?? undefined,
    photoUrl: row.photo_url ?? undefined,
    isVerified: row.is_verified ?? false,
    isPremium: row.is_premium ?? false,
    partnerAgeMin: row.partner_age_min ?? 22,
    partnerAgeMax: row.partner_age_max ?? 35,
    partnerReligion: row.partner_religion ?? undefined,
    partnerCaste: row.partner_caste ?? undefined,
    partnerEducation: row.partner_education ?? undefined,
    partnerOccupation: row.partner_occupation ?? undefined,
    partnerIncome: row.partner_income ?? undefined,
    partnerHeightMin: row.partner_height_min ?? undefined,
    partnerHeightMax: row.partner_height_max ?? undefined,
    partnerCountry: row.partner_country ?? 'India',
    partnerMaritalStatus: row.partner_marital_status ?? [],
    partnerMotherTongue: row.partner_mother_tongue ?? [],
    fatherOccupation: row.father_occupation ?? undefined,
    motherOccupation: row.mother_occupation ?? undefined,
    familyStatus: row.family_status ?? undefined,
    familyType: row.family_type ?? undefined,
    brothers: row.brothers ?? 0,
    sisters: row.sisters ?? 0,
    createdAt: row.created_at ?? new Date().toISOString(),
    lastActive: row.last_active ?? undefined,
  };
}

// Convert camelCase app object → snake_case DB fields
// IMPORTANT: Empty strings are treated as null (skipped) to prevent
// Postgres type errors on date/check-constrained columns.
function userToDb(data: Partial<RegisteredUser>): Record<string, unknown> {
  const db: Record<string, unknown> = {};

  // Helper: skip undefined OR empty string values
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const set = (col: string, val: any) => {
    if (val !== undefined && val !== null && val !== '') {
      db[col] = val;
    }
  };

  // Text fields — safe to skip empty string
  set('profile_for',    data.profileFor);
  set('name',          data.name);
  set('mobile',        data.mobile);
  set('email',         data.email);
  set('gender',        data.gender);
  set('height',        data.height);
  set('weight',        data.weight);
  set('physical_status', data.physicalStatus);
  set('marital_status',  data.maritalStatus);
  set('religion',      data.religion);
  set('caste',         data.caste);
  set('subcaste',      data.subcaste);
  set('gothram',       data.gothram);
  set('mother_tongue', data.motherTongue);
  set('education',     data.education);
  set('college',       data.college);
  set('occupation',    data.occupation);
  set('company',       data.company);
  set('employment_type', data.employmentType);
  set('income',        data.income);
  set('country',       data.country);
  set('state',         data.state);
  set('city',          data.city);
  set('native_place',  data.nativePlace);
  set('diet',          data.diet);
  set('smoking',       data.smoking);
  set('drinking',      data.drinking);
  set('disabilities',  data.disabilities);
  set('star',          data.star);
  set('rasi',          data.rasi);
  set('dhosham',       data.dhosham);
  set('about',         data.about);
  set('photo_url',     data.photoUrl);
  set('partner_religion',       data.partnerReligion);
  set('partner_caste',          data.partnerCaste);
  set('partner_education',      data.partnerEducation);
  set('partner_occupation',     data.partnerOccupation);
  set('partner_income',         data.partnerIncome);
  set('partner_height_min',     data.partnerHeightMin);
  set('partner_height_max',     data.partnerHeightMax);
  set('partner_country',        data.partnerCountry);
  set('father_occupation',      data.fatherOccupation);
  set('mother_occupation',      data.motherOccupation);
  set('family_status',          data.familyStatus);
  set('family_type',            data.familyType);

  // Date field — MUST be a valid ISO date string or omitted entirely
  // An empty string "" would cause: invalid input syntax for type date: ""
  if (data.dob && data.dob.trim() !== '') {
    db.dob = data.dob;
  }

  // Array fields — send empty arrays rather than skipping
  if (data.languages !== undefined)           db.languages = data.languages;
  if (data.hobbies !== undefined)             db.hobbies = data.hobbies;
  if (data.interests !== undefined)           db.interests = data.interests;
  if (data.partnerMaritalStatus !== undefined) db.partner_marital_status = data.partnerMaritalStatus;
  if (data.partnerMotherTongue !== undefined)  db.partner_mother_tongue = data.partnerMotherTongue;

  // Numeric fields — only include if they are actual numbers
  if (typeof data.partnerAgeMin === 'number') db.partner_age_min = data.partnerAgeMin;
  if (typeof data.partnerAgeMax === 'number') db.partner_age_max = data.partnerAgeMax;
  if (typeof data.brothers === 'number')      db.brothers = data.brothers;
  if (typeof data.sisters === 'number')       db.sisters = data.sisters;

  return db;
}


// ── AUTH FUNCTIONS ─────────────────────────────────────────────────────

/**
 * Register a new user with Supabase Auth and create their profile row.
 * Uses synthetic email (mobile@etm.app) — email confirmation is disabled
 * in Supabase Dashboard so no confirmation email is sent.
 */
export async function registerUser(payload: RegisterPayload): Promise<RegisteredUser> {
  const emailToUse = payload.email || `${payload.mobile}@etm.app`;
  const passwordToUse = payload.password || `ETM_${payload.mobile}_2024`;

  // 1. Create Supabase auth user
  // Pass name+mobile in metadata so the DB trigger pre-fills correctly
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: emailToUse,
    password: passwordToUse,
    options: {
      emailRedirectTo: undefined,
      data: {
        name: payload.name,
        mobile: payload.mobile,
        profile_for: payload.profileFor,
      },
    },
  });

  if (authError) throw new Error(authError.message);
  if (!authData.user) throw new Error('Registration failed — no user returned');

  const userId = authData.user.id;

  // 2. If session is null (email confirmation pending), immediately sign in
  // This works when "Confirm email" is disabled in Supabase Dashboard
  if (!authData.session) {
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: emailToUse,
      password: passwordToUse,
    });
    if (signInError) throw new Error(`Could not sign in after registration: ${signInError.message}`);
  }

  // 3. Build the full profile payload
  // IMPORTANT: Never store the synthetic @etm.app email in profiles.email
  const realEmail = payload.email && !payload.email.includes('@etm.app') ? payload.email : undefined;

  const profilePayload = userToDb({
    profileFor: payload.profileFor,
    name: payload.name,
    mobile: payload.mobile,
    email: realEmail,          // only real emails
    dob: payload.dob,
    gender: payload.gender,
    height: payload.height,
    physicalStatus: payload.physicalStatus,
    maritalStatus: payload.maritalStatus,
    religion: payload.religion,
    caste: payload.caste,
    subcaste: payload.subcaste,
    motherTongue: payload.motherTongue,
    education: payload.education,
    occupation: payload.occupation,
    income: payload.income,
    country: payload.country || 'India',
    state: payload.state,
    city: payload.city,
    diet: payload.diet,
    star: payload.star,
    rasi: payload.rasi,
    about: payload.about,
    photoUrl: payload.photoUrl,
  });

  // 4. Upsert profile — this OVERWRITES the trigger-created placeholder row
  // Using explicit update set so all columns get saved
  const { data: profileData, error: profileError } = await supabase
    .from('profiles')
    .upsert(
      { id: userId, ...profilePayload },
      {
        onConflict: 'id',
        ignoreDuplicates: false,   // force update even if row exists
      }
    )
    .select()
    .single();

  if (profileError) throw new Error(`Profile creation failed: ${profileError.message}`);
  return dbToUser(profileData);
}

/**
 * Sign in with email/phone and password.
 */
export async function loginWithPassword(
  identifier: string,
  password: string
): Promise<RegisteredUser | null> {
  // identifier can be email or mobile — convert mobile to synthetic email
  const emailToUse = identifier.includes('@')
    ? identifier
    : `${identifier}@etm.app`;

  const { data, error } = await supabase.auth.signInWithPassword({
    email: emailToUse,
    password,
  });

  if (error || !data.user) return null;

  return fetchProfile(data.user.id);
}

/**
 * Sign in with mobile number only (OTP-less, for demo / easy login).
 * Looks up by synthetic email.
 */
export async function loginWithMobile(mobile: string): Promise<RegisteredUser | null> {
  const { data } = await supabase
    .from('profiles')
    .select('*')
    .eq('mobile', mobile)
    .single();

  return data ? dbToUser(data) : null;
}

/**
 * Get the current Supabase session.
 */
export async function getSession(): Promise<{ user: User; session: Session } | null> {
  const { data } = await supabase.auth.getSession();
  if (!data.session) return null;
  return { user: data.session.user, session: data.session };
}

/**
 * Fetch a profile row by auth user id.
 */
export async function fetchProfile(userId: string): Promise<RegisteredUser | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (error || !data) return null;
  return dbToUser(data);
}

/**
 * Fetch a profile by any user id (for viewing other profiles).
 */
export async function getUserById(id: string): Promise<RegisteredUser | null> {
  return fetchProfile(id);
}

/**
 * Sign out.
 */
export async function logout(): Promise<void> {
  await supabase.auth.signOut();
}

/**
 * Update the current user's profile.
 */
export async function updateProfile(
  userId: string,
  updates: Partial<RegisteredUser>
): Promise<RegisteredUser> {
  const dbUpdates = {
    ...userToDb(updates),
    updated_at: new Date().toISOString(),
    last_active: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from('profiles')
    .update(dbUpdates)
    .eq('id', userId)
    .select()
    .single();

  if (error) throw new Error(`Profile update failed: ${error.message}`);
  return dbToUser(data);
}

/**
 * Fetch all profiles for the matches page (excludes current user).
 * Returns top 50 by last_active descending.
 */
export async function fetchMatchProfiles(
  currentUserId?: string,
  currentUserGender?: 'male' | 'female'
): Promise<RegisteredUser[]> {
  // Determine the opposite gender to show
  const oppositeGender = currentUserGender === 'male' ? 'female'
    : currentUserGender === 'female' ? 'male'
    : null;

  let query = supabase
    .from('profiles')
    .select('*')
    .order('last_active', { ascending: false })
    .limit(50);

  if (currentUserId) {
    query = query.neq('id', currentUserId);
  }

  // Filter by opposite gender if known
  if (oppositeGender) {
    query = query.eq('gender', oppositeGender);
  }

  const { data, error } = await query;
  if (error) return [];
  return (data || []).map(dbToUser);
}

/**
 * Shortlist a profile.
 */
export async function shortlistProfile(
  userId: string,
  targetId: string
): Promise<void> {
  await supabase
    .from('shortlists')
    .upsert({ user_id: userId, target_id: targetId });
}

/**
 * Remove shortlist.
 */
export async function removeShortlist(
  userId: string,
  targetId: string
): Promise<void> {
  await supabase
    .from('shortlists')
    .delete()
    .eq('user_id', userId)
    .eq('target_id', targetId);
}

/**
 * Get shortlisted profiles for the current user.
 */
export async function getShortlistedProfiles(
  userId: string
): Promise<RegisteredUser[]> {
  const { data } = await supabase
    .from('shortlists')
    .select('target_id, profiles!shortlists_target_id_fkey(*)')
    .eq('user_id', userId);

  if (!data) return [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return data.map((row: any) => dbToUser(row.profiles)).filter(Boolean);
}

/**
 * Record a profile view.
 */
export async function recordProfileView(
  viewerId: string,
  viewedId: string
): Promise<void> {
  await supabase
    .from('profile_views')
    .insert({ viewer_id: viewerId, viewed_id: viewedId });
}

/**
 * Send interest to another profile.
 */
export async function sendInterest(
  senderId: string,
  receiverId: string
): Promise<void> {
  await supabase
    .from('interests_sent')
    .upsert({ sender_id: senderId, receiver_id: receiverId, status: 'pending' });
}

// ── BACKWARD-COMPAT SHIMS ─────────────────────────────────────────────
// Some pages called setSession() / getSession() synchronously.
// These no-op shims prevent import errors during migration.
export function setSession(_user: RegisteredUser): void {
  // Noop — Supabase handles session automatically
}
