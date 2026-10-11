import React, { useState, useEffect } from 'react'
import { supabase, requestPasswordReset, updateUserPassword } from '../lib/supabase'

export function ResetPasswordPage({ onBackToLogin, onBackToEvents }) {
  const [email, setEmail] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isRecoverySession, setIsRecoverySession] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [statusMessage, setStatusMessage] = useState(null)
  const [errorMessage, setErrorMessage] = useState(null)

  // Detect if user reached this page via Supabase recovery link (access_token in hash or active session)
  useEffect(() => {
    async function checkSession() {
      try {
        const { data } = await supabase.auth.getSession()
        // If there's an active session from recovery link or hash contains recovery token
        if (data?.session || window.location.hash.includes('type=recovery')) {
          setIsRecoverySession(true)
        }
      } catch {
        // ignore
      }
    }
    checkSession()

    const { data: authListener } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setIsRecoverySession(true)
      }
    })

    return () => {
      if (authListener?.subscription) {
        authListener.subscription.unsubscribe()
      }
    }
  }, [])

  const handleSendResetEmail = async (e) => {
    e.preventDefault()
    if (isLoading) return

    const trimmedEmail = email.trim()
    if (!trimmedEmail) {
      setErrorMessage('Please enter your campus email address.')
      return
    }

    setIsLoading(true)
    setErrorMessage(null)
    setStatusMessage(null)

    try {
      const result = await requestPasswordReset(trimmedEmail)

      if (result.error) {
        const lowerErr = result.error.toLowerCase()
        if (
          lowerErr.includes('rate limit') ||
          lowerErr.includes('429') ||
          lowerErr.includes('over_email_send_rate_limit')
        ) {
          setErrorMessage(
            'Email delivery rate limit reached. The authentication mail service temporarily throttles recovery requests to protect against abuse. Please wait a short while and try again, or contact your campus administrator for assistance.'
          )
        } else {
          setErrorMessage(result.error)
        }
      } else {
        setStatusMessage(
          `Password reset link has been dispatched to ${trimmedEmail}. Please check your inbox and follow the instructions.`
        )
      }
    } catch (err) {
      setErrorMessage(err.message || 'Failed to dispatch reset link.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpdatePassword = async (e) => {
    e.preventDefault()
    if (isLoading) return
    if (!newPassword || newPassword.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.')
      return
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage('Passwords do not match.')
      return
    }

    setIsLoading(true)
    setErrorMessage(null)
    setStatusMessage(null)

    try {
      const result = await updateUserPassword(newPassword)

      if (result.error) {
        setErrorMessage(result.error)
      } else {
        setStatusMessage('Your password has been successfully updated! You can now sign in with your new password.')
        setNewPassword('')
        setConfirmPassword('')
      }
    } catch (err) {
      setErrorMessage(err.message || 'Failed to update password.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-md py-12 px-4 sm:px-6">
      <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-10 shadow-xl shadow-slate-200/50">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-tr from-amber-500 to-orange-600 text-white shadow-lg shadow-amber-500/25">
            <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
            </svg>
          </div>
          <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-900">
            {isRecoverySession ? 'Set New Password' : 'Reset Password'}
          </h1>
          <p className="mt-1.5 text-xs text-slate-500">
            {isRecoverySession
              ? 'Choose a secure new password for your organizer account'
              : 'Enter your campus organizer email to receive a recovery link'}
          </p>
        </div>

        {statusMessage && (
          <div className="mt-5 rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs text-emerald-800">
            <div className="flex items-start gap-2">
              <svg className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
              <div>
                <p className="font-semibold">Success</p>
                <p className="mt-0.5">{statusMessage}</p>
              </div>
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="mt-5 rounded-2xl bg-rose-50 border border-rose-200 p-3.5 text-xs text-rose-800">
            <div className="flex items-start gap-2">
              <svg className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <p className="font-semibold">Reset Failed</p>
                <p className="mt-0.5">{errorMessage}</p>
              </div>
            </div>
          </div>
        )}

        {isRecoverySession ? (
          <form onSubmit={handleUpdatePassword} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="new-password">
                New Password
              </label>
              <input
                id="new-password"
                type="password"
                required
                disabled={isLoading}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-60 disabled:bg-slate-50 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="confirm-password">
                Confirm New Password
              </label>
              <input
                id="confirm-password"
                type="password"
                required
                disabled={isLoading}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-60 disabled:bg-slate-50 transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-60 transition-all cursor-pointer"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                  </svg>
                  <span>Updating Password...</span>
                </>
              ) : (
                <span>Save New Password</span>
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleSendResetEmail} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="reset-email">
                Campus Email Address
              </label>
              <input
                id="reset-email"
                type="email"
                required
                autoFocus
                disabled={isLoading}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="organizer@campus.edu"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-60 disabled:bg-slate-50 transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-60 transition-all cursor-pointer"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                  </svg>
                  <span>Sending Recovery Link...</span>
                </>
              ) : (
                <span>Send Password Reset Email</span>
              )}
            </button>
          </form>
        )}

        <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={onBackToLogin}
            className="font-medium text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer"
          >
            ← Return to Sign In
          </button>
          <button
            type="button"
            onClick={onBackToEvents}
            className="font-medium text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
          >
            Public Events
          </button>
        </div>
      </div>
    </div>
  )
}
