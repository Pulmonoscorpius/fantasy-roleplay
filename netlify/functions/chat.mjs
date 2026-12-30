export default async (request, context) => {
  if (request.method !== "POST") {
    return new Response(JSON.stringify({ error: "Método não permitido." }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  const apiKey = Netlify.env.get("GEMINI_API_KEY");
  if (!apiKey) {
    return new Response(JSON.stringify({ error: "A chave GEMINI_API_KEY ainda não foi configurada nas variáveis de ambiente do Netlify." }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const { model = "gemini-3.8-flash", messages = [], max_tokens = 1300 } = await request.json();
    if (!Array.isArray(messages) || messages.length === 0) {
      return new Response(JSON.stringify({ error: "A conversa enviada está vazia ou inválida." }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const systemMessages = messages.filter((m) => m.role === "system").map((m) => m.content).join("\n\n");
    const contents = messages
      .filter((m) => m.role !== "system")
      .map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: String(m.content ?? "") }],
      }));

    const upstream = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        ...(systemMessages ? { systemInstruction: { parts: [{ text: systemMessages }] } } : {}),
        contents,
        generationConfig: { temperature: 0.85, maxOutputTokens: Math.min(Number(max_tokens) || 1300, 8192) },
      }),
    });

    const payload = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const message = payload?.error?.message || `O Google Gemini respondeu com HTTP ${upstream.status}.`;
      return new Response(JSON.stringify({ error: message }), {
        status: upstream.status,
        headers: { "Content-Type": "application/json" },
      });
    }

    const content = (payload.candidates?.[0]?.content?.parts || []).map((part) => part.text || "").join("").trim();
    if (!content) {
      const reason = payload.candidates?.[0]?.finishReason;
      return new Response(JSON.stringify({ error: reason ? `O Gemini não retornou texto (motivo: ${reason}).` : "O Gemini retornou uma resposta vazia." }), {
        status: 502,
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ content }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error?.message || "Erro interno ao consultar o Gemini." }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};
