'use server'

import { cookies } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import { APP_SESSION_COOKIE, getCurrentLearner, learnerCredentials } from '@/lib/learner-auth'

type ActionResult = { success: true; message?: string } | { success: false; error: string }

export type LearnerBootstrap = Awaited<ReturnType<typeof getCurrentLearner>>

export async function loadLearnerSession(): Promise<LearnerBootstrap> {
  return getCurrentLearner()
}

const cleanIdentity = (value: unknown, label: string) => {
  if (typeof value !== 'string') throw new Error(`${label} wajib diisi.`)
  const cleaned = value.trim().replace(/\s+/g, ' ')
  if (cleaned.length < 2 || cleaned.length > 100)
    throw new Error(`${label} harus berisi 2–100 karakter.`)
  return cleaned
}

const setSessionCookie = async (token: string) => {
  const store = await cookies()
  store.set(APP_SESSION_COOKIE, token, {
    httpOnly: true,
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  })
}

const loginWithIdentity = async (name: string, school: string) => {
  const payload = await getPayload({ config })
  const credentials = learnerCredentials(name, school)
  const result = await payload.login({
    collection: 'users',
    data: credentials,
    overrideAccess: false,
  })
  if (!result.token) throw new Error('Sesi login tidak dapat dibuat.')
  await setSessionCookie(result.token)
}

export async function registerLearner(input: {
  name: string
  school: string
}): Promise<ActionResult> {
  try {
    const name = cleanIdentity(input.name, 'Nama')
    const school = cleanIdentity(input.school, 'Asal sekolah')
    const credentials = learnerCredentials(name, school)
    const payload = await getPayload({ config })

    await payload.create({
      collection: 'users',
      data: {
        ...credentials,
        name,
        school,
      },
      overrideAccess: false,
    })

    await loginWithIdentity(name, school)
    return { success: true, message: 'Akun berhasil dibuat.' }
  } catch (error) {
    const message = error instanceof Error ? error.message : ''
    if (/unique|duplicate|already/i.test(message))
      return {
        success: false,
        error: 'Akun dengan nama dan sekolah tersebut sudah terdaftar. Silakan masuk.',
      }
    return {
      success: false,
      error: message || 'Akun belum dapat dibuat. Coba lagi.',
    }
  }
}

export async function loginLearner(input: { name: string; school: string }): Promise<ActionResult> {
  try {
    const name = cleanIdentity(input.name, 'Nama')
    const school = cleanIdentity(input.school, 'Asal sekolah')
    await loginWithIdentity(name, school)
    return { success: true }
  } catch {
    return {
      success: false,
      error: 'Akun tidak ditemukan. Periksa kembali nama dan asal sekolah, atau pilih Daftar Baru.',
    }
  }
}

export async function logoutLearner(): Promise<ActionResult> {
  const store = await cookies()
  store.delete(APP_SESSION_COOKIE)
  return { success: true }
}

const allowedProgressKey = (key: string) =>
  [
    'kariera-slide-screen',
    'kariera-slide-completed',
    'kariera-slide-scores',
    'kariera-slide-tests',
    'kariera-identity',
    'kariera-completed-activities',
    'kariera-current-lesson',
    'kariera-current-lesson-phase',
    'kariera-current-content-page',
    'kariera-last-learning-screen',
    'kariera-final-checks',
    'kariera-revision-note',
    'kariera-revisions',
  ].includes(key) || /^kariera-(case|lesson|pre|post)-[a-z0-9-]+$/i.test(key)

const safeJSONValue = (value: unknown, depth = 0): unknown => {
  if (depth > 8) throw new Error('Data progress terlalu dalam.')
  if (
    value === null ||
    typeof value === 'string' ||
    typeof value === 'boolean' ||
    (typeof value === 'number' && Number.isFinite(value))
  )
    return value
  if (Array.isArray(value)) return value.slice(0, 100).map((item) => safeJSONValue(item, depth + 1))
  if (typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .slice(0, 100)
        .map(([key, item]) => [key.slice(0, 100), safeJSONValue(item, depth + 1)]),
    )
  }
  throw new Error('Format progress tidak didukung.')
}

const summarizeProgress = (snapshot: Record<string, unknown>) => {
  const completed = Array.isArray(snapshot['kariera-slide-completed'])
    ? snapshot['kariera-slide-completed'].filter(
        (value): value is number => typeof value === 'number' && value >= 0 && value < 6,
      )
    : []
  const activities = Array.isArray(snapshot['kariera-completed-activities'])
    ? snapshot['kariera-completed-activities'].filter((value) => typeof value === 'number')
    : []
  const scores =
    snapshot['kariera-slide-scores'] && typeof snapshot['kariera-slide-scores'] === 'object'
      ? snapshot['kariera-slide-scores']
      : {}
  const tests =
    snapshot['kariera-slide-tests'] && typeof snapshot['kariera-slide-tests'] === 'object'
      ? (snapshot['kariera-slide-tests'] as Record<string, unknown>)
      : {}
  const xp =
    (typeof tests.pre === 'number' ? 50 : 0) +
    activities.length * 30 +
    Object.keys(scores).length * 40 +
    completed.length * 110 +
    (typeof tests.post === 'number' ? 100 : 0)
  const badge: 'CV Rookie' | 'Skill Builder' | 'Career Explorer' | 'CV Champion' =
    xp >= 1000
      ? 'CV Champion'
      : xp >= 600
        ? 'Career Explorer'
        : xp >= 250
          ? 'Skill Builder'
          : 'CV Rookie'
  return {
    badge,
    learningProgress: Math.round((completed.length / 6) * 100),
    lastMaterial:
      typeof snapshot['kariera-current-lesson'] === 'number'
        ? Math.min(6, Math.max(0, snapshot['kariera-current-lesson'] + 1))
        : completed.length,
    xp,
  }
}

export async function saveLearnerProgress(input: Record<string, unknown>): Promise<ActionResult> {
  try {
    const learner = await getCurrentLearner()
    if (!learner) return { success: false, error: 'Sesi telah berakhir.' }
    const entries = Object.entries(input).filter(([key]) => allowedProgressKey(key))
    const snapshot = Object.fromEntries(entries.map(([key, value]) => [key, safeJSONValue(value)]))
    const serialized = JSON.stringify(snapshot)
    if (serialized.length > 250_000) throw new Error('Data progress terlalu besar.')
    const summary = summarizeProgress(snapshot)
    const payload = await getPayload({ config })
    const { user } = await payload.auth({
      headers: new Headers({
        Authorization: `JWT ${(await cookies()).get(APP_SESSION_COOKIE)?.value ?? ''}`,
      }),
    })
    if (!user || user.collection !== 'users')
      return { success: false, error: 'Sesi telah berakhir.' }

    await payload.update({
      collection: 'users',
      id: learner.id,
      data: { progress: snapshot, ...summary },
      overrideAccess: false,
      user,
    })
    return { success: true }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Progress gagal disimpan.',
    }
  }
}

export async function resetLearnerProgress(): Promise<ActionResult> {
  try {
    const learner = await getCurrentLearner()
    if (!learner) return { success: false, error: 'Sesi telah berakhir.' }
    const payload = await getPayload({ config })
    const token = (await cookies()).get(APP_SESSION_COOKIE)?.value
    const { user } = await payload.auth({
      headers: new Headers({ Authorization: `JWT ${token ?? ''}` }),
    })
    if (!user || user.collection !== 'users')
      return { success: false, error: 'Sesi telah berakhir.' }
    await payload.update({
      collection: 'users',
      id: learner.id,
      data: {
        badge: 'CV Rookie',
        lastMaterial: 0,
        learningProgress: 0,
        progress: {},
        xp: 0,
      },
      overrideAccess: false,
      user,
    })
    return { success: true }
  } catch {
    return { success: false, error: 'Progress belum dapat direset.' }
  }
}
