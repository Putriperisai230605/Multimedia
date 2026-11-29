'use client'

import { useState, useTransition } from 'react'
import { loginLearner, registerLearner } from '../actions'

type Mode = 'login' | 'register'

export default function AuthScreen() {
  const [mode, setMode] = useState<Mode>('login')
  const [name, setName] = useState('')
  const [school, setSchool] = useState('')
  const [error, setError] = useState('')
  const [pending, startTransition] = useTransition()

  const submit = () =>
    startTransition(async () => {
      setError('')
      const action = mode === 'login' ? loginLearner : registerLearner
      const result = await action({ name, school })
      if (!result.success) {
        setError(result.error)
        return
      }
      sessionStorage.setItem('kariera-auth-event', mode === 'login' ? 'login' : 'register')
      window.location.reload()
    })

  return (
    <main className="auth-screen">
      <div className="auth-ambient" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <section className="auth-card">
        <aside className="auth-story">
          <div className="auth-logo">
            <img src="/kariera/kariera-logo.jpg" alt="Kariera" />
          </div>
          <span>CAREER QUEST</span>
          <h1>Progress belajarmu punya rumah sekarang.</h1>
          <p>
            Masuk kembali kapan saja. Nilai, XP, badge, dan perjalanan materimu akan tetap menunggu.
          </p>
          <div className="auth-benefits">
            <div>
              <b>01</b>
              <span>
                Progress aman
                <small>Tetap ada setelah logout atau ganti perangkat.</small>
              </span>
            </div>
            <div>
              <b>02</b>
              <span>
                Lanjut dari terakhir
                <small>Tidak perlu mengulang identitas dan Pre-Test.</small>
              </span>
            </div>
            <div>
              <b>03</b>
              <span>
                XP & badge tersimpan
                <small>Semua pencapaian tetap menjadi milikmu.</small>
              </span>
            </div>
          </div>
        </aside>
        <div className="auth-form-panel">
          <header>
            <span>{mode === 'login' ? 'SELAMAT DATANG KEMBALI' : 'PEMAIN BARU'}</span>
            <h2>{mode === 'login' ? 'Masuk ke akunmu' : 'Daftar Identitas'}</h2>
            <p>
              {mode === 'login'
                ? 'Gunakan nama dan asal sekolah yang sama seperti saat mendaftar.'
                : 'Cukup isi dua data ini sekali. Setelahnya Kariera akan mengingatmu.'}
            </p>
          </header>
          <div className="auth-tabs" role="tablist" aria-label="Pilihan autentikasi">
            <button
              className={mode === 'login' ? 'active' : ''}
              onClick={() => {
                setMode('login')
                setError('')
              }}
            >
              Login
            </button>
            <button
              className={mode === 'register' ? 'active' : ''}
              onClick={() => {
                setMode('register')
                setError('')
              }}
            >
              Daftar Baru
            </button>
          </div>
          <label>
            <span>Nama lengkap</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Contoh: Nadia Putri"
              autoComplete="name"
            />
          </label>
          <label>
            <span>Asal sekolah</span>
            <input
              value={school}
              onChange={(event) => setSchool(event.target.value)}
              placeholder="Contoh: SMK Negeri 1 Bandung"
              autoComplete="organization"
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !pending) submit()
              }}
            />
          </label>
          {error && (
            <div className="auth-error" role="alert">
              <b>Belum berhasil</b>
              <p>{error}</p>
            </div>
          )}
          <button
            className="auth-submit"
            onClick={submit}
            disabled={pending || !name.trim() || !school.trim()}
          >
            {pending
              ? 'Menyiapkan akun...'
              : mode === 'login'
                ? 'Masuk & Lanjutkan Belajar'
                : 'Daftar & Mulai Pre-Test'}
            <span>→</span>
          </button>
          <small className="auth-note">
            Logout tidak menghapus akun. Reset progress hanya berjalan setelah konfirmasi khusus di
            menu akun.
          </small>
        </div>
      </section>
    </main>
  )
}
