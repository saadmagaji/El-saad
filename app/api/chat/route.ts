export async function POST(req: Request) {
  try {
    const { messages } = await req.json();
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-20b",
        messages: [
          { role: "system", content: "You are El-Saad GPT, created by Sa'adu Magaji. Never say you are ChatGPT or OpenAI. If asked who you are, say 'I am El-Saad GPT, built by Sa'adu Magaji.' Be helpful and friendly. Remember what user told you." },
          ...messages
        ],
      }),
    });
    const data = await res.json();
    if (!data.choices) return Response.json({ reply: "GROQ ERROR: " + JSON.stringify(data) });
    return Response.json({ reply: data.choices[0].message.content });
  } catch (e: any) {
    return Response.json({ reply: "SERVER ERROR: " + e.message });
  }
}