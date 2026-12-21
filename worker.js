
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/chat") {
      if (request.method !== "POST") {
        return Response.json(
          { error: "Method not allowed" },
          { status: 405 }
        );
      }

      if (!env.GEMINI_API_KEY) {
        return Response.json(
          { error: "API key not configured" },
          { status: 500 }
        );
      }

      try {
        const body = await request.json();

        if (!body.message || typeof body.message !== "string") {
          return Response.json(
            { error: "Invalid message" },
            { status: 400 }
          );
        }

        const response = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": env.GEMINI_API_KEY
            },
            body: JSON.stringify({
              contents: [
                {
                  parts: [{ text: body.message }]
                }
              ]
            })
          }
        );

        const data = await response.json();

        if (!response.ok) {
          console.error("Gemini API error:", data);
          return Response.json(
            { error: "Gemini service error" },
            { status: 502 }
          );
        }

        return Response.json({
          reply:
            data.candidates?.[0]?.content?.parts?.[0]?.text ||
            "No reply received"
        });

      } catch (error) {
        console.error("Chat error:", error);
        return Response.json(
          { error: "Something went wrong" },
          { status: 500 }
        );
      }
    }

    return env.ASSETS.fetch(request);
  }
};
