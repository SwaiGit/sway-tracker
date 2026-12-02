'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [ready, setReady] = useState(false) // true once we have a session
  const [checking, setChecking] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const supabase = createClient()
    async function prepare() {
      // The email link may arrive with ?code=… — exchange it for a session
      const params = new URLSearchParams(window.location.search)
      const code = params.get('code')
      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code)
        if (!error) {
          setReady(true)
          setChecking(false)
          return
        }
      }
      // Otherwise check for an existing session (link may have signed us in already)
      const { data } = await supabase.auth.getSession()
      setReady(!!data.session)
      setChecking(false)
    }
    prepare()
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }
    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.updateUser({ password })
    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      router.push('/')
      router.refresh()
    }
  }

  if (checking) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <p className="auth-subtitle">Checking your reset link…</p>
        </div>
      </div>
    )
  }

  if (!ready) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-logo">
            <img src="/assets/sway-logo.png" alt="Sway" />
            <span className="auth-logo-text">Task Tracker</span>
          </div>
          <span className="auth-eyebrow">Hmm</span>
          <h1 className="auth-title">Link expired or invalid</h1>
          <p className="auth-subtitle">
            This reset link is no longer valid. Request a fresh one and try again.
          </p>
          <p className="auth-switch">
            <Link href="/forgot-password">Send a new reset link</Link>
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <img src="/assets/sway-logo.png" alt="Sway" />
          <span className="auth-logo-text">Task Tracker</span>
        </div>
        <span className="auth-eyebrow">Almost done</span>
        <h1 className="auth-title">Choose a new password</h1>
        <p className="auth-subtitle">Enter your new password below.</p>

        <form onSubmit={handleSubmit}>
          <div className="auth-field">
            <label className="auth-label" htmlFor="password">New password</label>
            <input
              id="password"
              className="auth-input"
              type="password"
              autoComplete="new-password"
              minLength={6}
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>
          <div className="auth-field">
            <label className="auth-label" htmlFor="confirm">Confirm new password</label>
            <input
              id="confirm"
              className="auth-input"
              type="password"
              autoComplete="new-password"
              minLength={6}
              value={confirm}
              onChange={e => setConfirm(e.target.value)}
              required
            />
          </div>
          {error && <div className="auth-error">{error}</div>}
          <button className="auth-btn" type="submit" disabled={loading}>
            {loading ? 'Saving…' : 'Save new password'}
          </button>
        </form>
      </div>
    </div>
  )
}
