const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.NEXT_PUBLIC_GROQ_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model: "qwen/qwen3.8-27b",
    messages: [{ role: "user", content: "Si tengo 3 manzanas, regalo la mitad de las que tengo y luego compro 5 más, ¿cuántas tengo? Explica el razonamiento." }],
  }),
});

console.log("Status:", response.status);
console.log(JSON.stringify(await response.json(), null, 2));