import { createClient as createSupabaseClient } from "@supabase/supabase-js"
import { NextResponse } from "next/server"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function authErrorResponse(message: string, code?: string) {
  const normalized = `${message} ${code ?? ""}`.toLowerCase()

  if (normalized.includes("invalid login credentials")) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 })
  }
  if (normalized.includes("email not confirmed") || normalized.includes("email_not_confirmed")) {
    return NextResponse.json({ error: "Please verify your email address before logging in." }, { status: 403 })
  }
  if (normalized.includes("password should be at least") || normalized.includes("weak_password")) {
    return NextResponse.json({ error: "Choose a stronger password with at least 8 characters." }, { status: 400 })
  }
  if (normalized.includes("unable to validate email") || normalized.includes("email_address_invalid")) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 })
  }
  if (normalized.includes("email_address_not_authorized") || normalized.includes("email address not authorized")) {
    return NextResponse.json(
      { error: "This email address cannot receive a verification message from the current email provider." },
      { status: 400 },
    )
  }
  if (
    normalized.includes("rate limit") ||
    normalized.includes("rate_limit") ||
    normalized.includes("too many requests")
  ) {
    return NextResponse.json({ error: "Too many attempts. Please wait a moment and try again." }, { status: 429 })
  }
  if (
    normalized.includes("already registered") ||
    normalized.includes("user already registered") ||
    normalized.includes("user_already_exists")
  ) {
    return NextResponse.json({ error: "Unable to create an account with those details." }, { status: 400 })
  }

  console.error("Supabase auth request failed:", message)
  return NextResponse.json({ error: "Authentication is temporarily unavailable. Please try again." }, { status: 502 })
}

export async function POST(request: Request) {
    let body: unknown
    try {
      body = await request.json()
    } catch {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 })
    }

    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 })
    }

    const input = body as Record<string, unknown>
    const action = input.action
    const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : ""
    const password = typeof input.password === "string" ? input.password : ""

    if (action !== "login" && action !== "register") {
      return NextResponse.json({ error: "Unsupported authentication action." }, { status: 400 })
    }
    if (!EMAIL_PATTERN.test(email) || email.length > 254) {
      return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 })
    }
    if (password.length < (action === "register" ? 8 : 1) || password.length > 128) {
      return NextResponse.json(
        { error: action === "register" ? "Password must be at least 8 characters long." : "Enter your password." },
        { status: 400 },
      )
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (!supabaseUrl || !supabaseKey) {
      return NextResponse.json({ error: "Authentication is temporarily unavailable. Please try again." }, { status: 503 })
    }

    const supabase = createSupabaseClient(supabaseUrl, supabaseKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })

    if (action === "login") {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) return authErrorResponse(error.message, error.code)
        return NextResponse.json(
          { session: data.session, user: data.user },
          { headers: { "Cache-Control": "no-store" } },
        )
      } catch (error) {
        console.error("Supabase login request could not be completed:", error)
        return NextResponse.json(
          { error: "Authentication is temporarily unavailable. Please check your connection and try again." },
          { status: 503, headers: { "Cache-Control": "no-store" } },
        )
      }
    }

    const firstName = typeof input.firstName === "string" ? input.firstName.trim().slice(0, 80) : ""
    const lastName = typeof input.lastName === "string" ? input.lastName.trim().slice(0, 80) : ""
    const phone = typeof input.phone === "string" ? input.phone.trim().slice(0, 40) : ""
    const userType = input.userType === "driver" ? "driver" : "customer"

    if (!firstName || !lastName || !phone) {
      return NextResponse.json({ error: "First name, last name, and phone number are required." }, { status: 400 })
    }

    const emailRedirectTo =
      process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? new URL("/auth/callback", request.url).toString()
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo,
          data: {
            first_name: firstName,
            last_name: lastName,
            phone,
            user_type: userType,
          },
        },
      })

      if (error) return authErrorResponse(error.message, error.code)
      return NextResponse.json(
        { session: data.session, user: data.user, requiresEmailConfirmation: !data.session },
        { headers: { "Cache-Control": "no-store" } },
      )
    } catch (error) {
      console.error("Supabase registration request could not be completed:", error)
      return NextResponse.json(
        { error: "Registration is temporarily unavailable. Please check your connection and try again." },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      )
    }
}
