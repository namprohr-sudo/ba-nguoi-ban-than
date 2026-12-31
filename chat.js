// Máy chủ nhỏ giữ API key. Key nằm trong biến môi trường GEMINI_API_KEY, không nằm trong web.
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();
  const m = req.body && req.body.messages;
  if (!Array.isArray(m) || !m.length || m.length > 30 || JSON.stringify(m).length > 20000 ||
      !m.every(x => x && ['user', 'assistant'].includes(x.role) && typeof x.content === 'string'))
    return res.status(400).end();
  const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: 'This app is only for friendly Japanese, Chinese and English conversation practice. Politely decline other tasks, in the JSON format requested.' }] },
      contents: m.map(x => ({ role: x.role === 'assistant' ? 'model' : 'user', parts: [{ text: x.content }] })),
      generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 2000 }
    })
  });
  if (!r.ok) return res.status(r.status).end();
  const d = await r.json();
  const parts = d.candidates?.[0]?.content?.parts || [];
  res.status(200).json({ text: parts.filter(p => !p.thought).map(p => p.text || '').join('') });
};
