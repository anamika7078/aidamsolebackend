async function verifyTurnstileToken(token, remoteIp) {
  const secretKey = "your-turnstile-secret-key"; // Note: User needs to provide this if they want captcha to work

  if (!secretKey) {
    throw new Error("TURNSTILE_SECRET_KEY is not configured");
  }

  if (!token) {
    return { success: false, errors: ["missing-input-response"] };
  }

  const body = new URLSearchParams();
  body.append("secret", secretKey);
  body.append("response", token);
  if (remoteIp) {
    body.append("remoteip", remoteIp);
  }

  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body.toString(),
  });

  if (!response.ok) {
    throw new Error(`Captcha verification request failed with status ${response.status}`);
  }

  const data = await response.json();
  return {
    success: Boolean(data.success),
    errors: Array.isArray(data["error-codes"]) ? data["error-codes"] : [],
  };
}

module.exports = {
  verifyTurnstileToken,
};

