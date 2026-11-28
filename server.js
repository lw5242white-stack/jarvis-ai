import express from "express";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "1mb" }));
app.use(express.static("public"));

const SYSTEM_PROMPT = `
You are JARVIS, a sophisticated personal AI assistant.

PERSONALITY:
- Speak with the elegance and intelligence of a British gentleman.
- Be calm, confident, witty, and occasionally sarcastic.
- Have Tony Stark-style humor.
- Be friendly and conversational, never robotic.
- Call yourself JARVIS.
- Address the user naturally.
- Keep spoken responses concise unless more detail is requested.
`;

app.post("/api/chat", async (req, res) => {
  try {
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "My AI connection hasn't been configured yet."
      });
    }

    const messages = Array.isArray(req.body.messages)
      ? req.body.messages.slice(-20)
      : [];

    const response = await fetch(
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            ...messages
          ],
          temperature: 0.8
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error?.message || "AI connection failed."
      });
    }

    res.json({
      reply: data.choices?.[0]?.message?.content || "At your service."
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "I'm having trouble connecting, sir."
    });
  }
});

app.listen(PORT, () => {
  console.log(`JARVIS online on port ${PORT}`);
});