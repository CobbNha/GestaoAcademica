'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { authClient } from '@/lib/auth-client'

export function SignOutButton() {
  const router = useRouter()
  const [isSigningOut, setIsSigningOut] = useState(false)

  async function handleSignOut() {
    setIsSigningOut(true)
    await authClient.signOut()
    router.replace('/sign-in')
    router.refresh()
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={isSigningOut}
      className="h-10 rounded-lg border border-foreground/15 px-4 text-sm font-medium hover:bg-background disabled:opacity-60 focus-visible:ring-2 focus-visible:ring-primary"
    >
      {isSigningOut ? 'A terminar…' : 'Terminar sessão'}
    </button>
  )
}
