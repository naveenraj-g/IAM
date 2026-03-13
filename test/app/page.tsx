"use client"

import { useSession } from "@/auth/auth-client"
import { useEffect, useState } from "react"

function Home() {
  const [session, setSession] = useState<any>(null)
  const { data: sessionData } = useSession();
  console.log(sessionData)
  
  useEffect(() => {
    // Check if we have tokens stored in local storage
    const token = localStorage.getItem("access_token")
    if (token) {
      fetchUserInfo(token)
    }
  }, [])

  async function fetchUserInfo(token: string) {
    try {
      const res = await fetch("http://localhost:5000/api/auth/oauth2/userinfo", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      
      if (res.ok) {
        const userInfo = await res.json()
        setSession({ user: userInfo, token })
      } else {
        localStorage.removeItem("access_token")
        setSession(null)
      }
    } catch (err) {
      console.error("Failed to fetch user info", err)
    }
  }

  // Base64URL encoding for PKCE
  const base64UrlEncode = (arrayBuffer: ArrayBuffer) => {
    const base64 = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));
    return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  // Generate random string
  const generateRandomString = (length: number) => {
    const array = new Uint8Array(length);
    window.crypto.getRandomValues(array);
    return base64UrlEncode(array.buffer);
  }

  // Generate SHA-256 hash
  const sha256 = async (plain: string) => {
    const encoder = new TextEncoder();
    const data = encoder.encode(plain);
    return window.crypto.subtle.digest('SHA-256', data);
  }

  async function handleSignout() {
    // Clear local token
    localStorage.removeItem("access_token")
    setSession(null)
    
    // Optional: Call end-session endpoint if supported
    window.location.href = "/"
  }

  async function handleAuth() {
    const clientId = process.env.NEXT_PUBLIC_OAUTH_CLIENT_ID
    
    if (!clientId) {
      alert("Please run the seed script first and add NEXT_PUBLIC_OAUTH_CLIENT_ID to .env")
      return
    }

    // Generate state string for CSRF protection
    const state = generateRandomString(32)
    sessionStorage.setItem("oauth_state", state)

    // Generate PKCE code verifier and challenge
    const codeVerifier = generateRandomString(64)
    sessionStorage.setItem("oauth_code_verifier", codeVerifier)
    
    const codeChallengeBuffer = await sha256(codeVerifier)
    const codeChallenge = base64UrlEncode(codeChallengeBuffer)

    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: "http://localhost:3000/callback",
      response_type: "code",
      scope: "openid profile email offline_access",
      state,
      code_challenge: codeChallenge,
      code_challenge_method: "S256"
    })

    window.location.href = `http://localhost:5000/api/auth/oauth2/authorize?${params}`
  }

  return (
    <div className="mx-auto my-6 max-w-md px-4 pt-12">
      <div className="space-y-6 text-center">
        <h1 className="text-3xl font-bold mb-8">Test Client App</h1>
        
        {session ? (
          <div className="bg-white/5 p-6 rounded-xl border border-white/10 space-y-4">
            <div className="text-2xl font-semibold">Welcome {session.user.name || session.user.email}</div>
            <div className="text-sm opacity-70 text-left overflow-hidden text-ellipsis">
              <strong>User ID:</strong> {session.user.sub}
            </div>
            {session.user.email && (
              <div className="text-sm opacity-70 text-left">
                <strong>Email:</strong> {session.user.email} {session.user.email_verified ? '✓' : ''}
              </div>
            )}
            <div className="pt-4">
              <button 
                onClick={handleSignout}
                className="bg-destructive text-destructive-foreground px-4 py-2 rounded-md hover:bg-destructive/90 transition-colors"
                style={{ backgroundColor: "#ef4444", color: "white", padding: "8px 16px", borderRadius: "6px" }}
              >
                Sign Out
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white/5 p-6 rounded-xl border border-white/10 space-y-4">
            <div className="text-xl">You are not logged in</div>
            <p className="text-sm opacity-70 mb-4">
              Click below to authenticate using the IAM provider. This will initiate an OAuth 2.1 code flow with PKCE.
            </p>
            <button 
              onClick={handleAuth}
              className="px-6 py-2 rounded-md transition-colors"
              style={{ backgroundColor: "white", color: "black", padding: "8px 24px", borderRadius: "6px", fontWeight: "bold" }}
            >
              Sign In / Sign Up
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default Home
