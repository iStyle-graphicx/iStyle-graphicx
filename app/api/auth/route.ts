import { withSupabase } from "@supabase/server"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function authErrorResponse(message: string) {
  const normalized = message.toLowerCase()

  if (normalized.includes("invalid login credentials")) {
    return Response.json({ error: "Invalid email or password." }, { status: 401 })
  }
  if (normalized.includes("email not confirmed")) {
    return Response.json({ error: "Please verify your email address before logging in." }, { status: 403 })
  }
  if (normalized.includes("password should be at least") || normalized.includes("weak_password")) {
    return Response.json({ error: "Choose a stronger password with at least 8 characters." }, { status: 400 })
  }
  if (normalized.includes("unable to validate email") || normalized.includes("email_address_invalid")) {
    return Response.json({ error: "Enter a valid email address." }, { status: 400 })
  }
  if (normalized.includes("rate limit") || normalized.includes("too many requests")) {
    return Response.json({ error: "Too many attempts. Please wait a moment and try again." }, { status: 429 })
  }
  if (normalized.includes("already registered") || normalized.includes("user already registered")) {
    return Response.json({ error: "Unable to create an account with those details." }, { status: 400 })
  }

  console.error("Supabase auth request failed:", message)
  return Response.json({ error: "Authentication is temporarily unavailable. Please try again." }, { status: 502 })
}

export const POST = withSupabase(
  { auth: "publishable", cors: "disabled", errors: { detailed: false } },
  async (request, { supabase }) => {
    let body: unknown
    try {
      body = await request.json()
    } catch {
      return Response.json({ error: "Invalid request body." }, { status: 400 })
    }

    if (!body || typeof body !== "object") {
      return Response.json({ error: "Invalid request body." }, { status: 400 })
    }

    const input = body as Record<string, unknown>
    const action = input.action
    const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : ""
    const password = typeof input.password === "string" ? input.password : ""

    if (action !== "login" && action !== "register") {
      return Response.json({ error: "Unsupported authentication action." }, { status: 400 })
    }
    if (!EMAIL_PATTERN.test(email) || email.length > 254) {
      return Response.json({ error: "Enter a valid email address." }, { status: 400 })
    }
    if (password.length < (action === "register" ? 8 : 1) || password.length > 128) {
      return Response.json(
        { error: action === "register" ? "Password must be at least 8 characters long." : "Enter your password." },
        { status: 400 },
      )
    }

    if (action === "login") {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) return authErrorResponse(error.message)
      return Response.json({ session: data.session, user: data.user })
    }

    const firstName = typeof input.firstName === "string" ? input.firstName.trim().slice(0, 80) : ""
    const lastName = typeof input.lastName === "string" ? input.lastName.trim().slice(0, 80) : ""
    const phone = typeof input.phone === "string" ? input.phone.trim().slice(0, 40) : ""
    const userType = input.userType === "driver" ? "driver" : "customer"

    if (!firstName || !lastName || !phone) {
      return Response.json({ error: "First name, last name, and phone number are required." }, { status: 400 })
    }

    const emailRedirectTo =
      process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? new URL("/auth/callback", request.url).toString()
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

    if (error) return authErrorResponse(error.message)
    return Response.json({ session: data.session, user: data.user, requiresEmailConfirmation: !data.session })
  },
)
