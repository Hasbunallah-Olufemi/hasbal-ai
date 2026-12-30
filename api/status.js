export default function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  res.status(200).json({
    ready: Boolean(process.env.OPENAI_API_KEY),
    name: "HASBAL AI"
  });
}
