import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { code, code_verifier, redirect_uri } = body;

    const clientId = process.env.NEXT_PUBLIC_OAUTH_CLIENT_ID;
    const clientSecret = process.env.OAUTH_CLIENT_SECRET;
    const betterAuthUrl = process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "http://localhost:5000";

    if (!clientId || !clientSecret) {
      return NextResponse.json(
        { error: "Server Configuration Error: Missing OAuth Credentials" },
        { status: 500 }
      );
    }

    if (!code || !code_verifier || !redirect_uri) {
      return NextResponse.json(
        { error: "Missing required parameters" },
        { status: 400 }
      );
    }

    const tokenEndpoint = `${betterAuthUrl}/api/auth/oauth2/token`;

    // The BetterAuth OAuth implementation expects form URL encoded parameters
    const params = new URLSearchParams({
      grant_type: "authorization_code",
      client_id: clientId,
      client_secret: clientSecret,
      code,
      code_verifier,
      redirect_uri,
    });

    const tokenResponse = await fetch(tokenEndpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "Accept": "application/json",
      },
      body: params.toString(),
    });

    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok) {
      console.error("Token exchange failed:", tokenData);
      return NextResponse.json(
        { error: tokenData.error_description || tokenData.error || "Token exchange failed" },
        { status: tokenResponse.status }
      );
    }

    return NextResponse.json(tokenData);
    
  } catch (error: any) {
    console.error("Server error exchanging token:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
