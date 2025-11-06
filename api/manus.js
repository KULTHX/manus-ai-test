/**
 * Serverless function to safely handle Manus AI API calls
 * This function acts as a proxy to keep the API key secure on the server
 */

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  const { prompt } = req.body;

  // Validate input
  if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
    return res.status(400).json({ message: "Prompt is required and must be a non-empty string" });
  }

  // Get API key from environment variables (set in Vercel dashboard)
  const apiKey = process.env.MANUS_API_KEY;

  if (!apiKey) {
    console.error("[API] MANUS_API_KEY is not configured");
    return res.status(500).json({ 
      message: "API key not configured on the server. Please add MANUS_API_KEY to environment variables." 
    });
  }

  try {
    // Call Manus AI API with the secure API key
    const response = await fetch("https://api.manus.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        messages: [
          {
            role: "user",
            content: prompt.trim(),
          },
        ],
      }),
    });

    // Handle non-OK responses
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("[API] Manus AI error:", response.status, errorData);
      
      return res.status(response.status).json({
        message: errorData.message || "Failed to get response from Manus AI",
        error: errorData,
      });
    }

    // Parse and return the response
    const data = await response.json();
    return res.status(200).json(data);

  } catch (error) {
    console.error("[API] Error calling Manus AI:", error);
    return res.status(500).json({
      message: "Failed to process your request",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
}
