'use client'

import { useEffect, useState } from 'react'
import { loadLearnerSession, type LearnerBootstrap } from '../actions'
import AuthScreen from './AuthScreen'
import KarieraApp from './KarieraApp'

export default function LearnerGate() {
  const [learner, setLearner] = useState<LearnerBootstrap | undefined>(undefined)

  useEffect(() => {
    let active = true

    loadLearnerSession()
      .then((session) => {
        if (active) setLearner(session)
      })
      .catch(() => {
        if (active) setLearner(null)
      })

    return () => {
      active = false
    }
  }, [])

  if (learner === undefined) {
    return (
      <main className="account-loading" aria-live="polite">
        <span aria-hidden="true">K</span>
        <h1>Menyiapkan Kariera</h1>
        <p>Mengambil akun dan progress belajarmu...</p>
      </main>
    )
  }

  if (!learner) return <AuthScreen />

  return (
    <KarieraApp
      learner={{
        badge: learner.badge,
        id: learner.id,
        lastMaterial: learner.lastMaterial,
        learningProgress: learner.learningProgress,
        name: learner.name,
        school: learner.school,
        xp: learner.xp,
      }}
      initialSnapshot={learner.progress}
    />
  )
}
