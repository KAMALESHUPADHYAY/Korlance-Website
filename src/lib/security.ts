export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim().slice(0, 64);
  return "unknown";
}

export function verifyCsrfOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin) return true;
  try {
    const originUrl = new URL(origin);
    if (host && originUrl.host === host) return true;
    const configuredUrl = process.env.NEXT_PUBLIC_APP_URL;
    if (configuredUrl) {
      const appUrl = new URL(configuredUrl);
      if (originUrl.host === appUrl.host) return true;
    }
    return false;
  } catch {
    return false;
  }
}

export async function verifyTurnstileToken(
  token: string,
  remoteIp?: string
): Promise<{ success: boolean; error?: string }> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      return {
        success: false,
        error: "Bot protection is not configured on the server.",
      };
    }
    return { success: true };
  }

  if (!token || token.length < 10) {
    return { success: false, error: "Please complete the human verification check." };
  }

  try {
    const formData = new URLSearchParams();
    formData.append("secret", secret);
    formData.append("response", token);
    if (remoteIp && remoteIp !== "unknown") {
      formData.append("remoteip", remoteIp);
    }

    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: formData,
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    });

    if (!res.ok) {
      return { success: false, error: "Verification service unavailable. Please retry." };
    }

    const data = (await res.json()) as { success?: boolean };
    if (!data.success) {
      return { success: false, error: "Verification check failed. Please retry." };
    }
    return { success: true };
  } catch {
    return { success: false, error: "Unable to verify security check. Please retry." };
  }
}
