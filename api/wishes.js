/**
 * Vercel Serverless Function: /api/wishes
 * Membaca SUPABASE_URL dan SUPABASE_ANON_KEY dari Environment Variables Vercel.
 */
module.exports = async function handler(req, res) {
  const supabaseUrl = (process.env.SUPABASE_URL || "").replace(/\/+$/, "");
  const supabaseKey = process.env.SUPABASE_ANON_KEY || "";
  const table = process.env.SUPABASE_TABLE || "wishes";

  if (!supabaseUrl || !supabaseKey) {
    return res.status(500).json({
      error: "Environment variable SUPABASE_URL atau SUPABASE_ANON_KEY belum diatur di Vercel.",
    });
  }

  const endpoint = `${supabaseUrl}/rest/v1/${encodeURIComponent(table)}`;

  if (req.method === "GET") {
    try {
      const response = await fetch(
        `${endpoint}?select=id,name,message,created_at&order=created_at.desc&limit=100`,
        {
          headers: {
            apikey: supabaseKey,
            Authorization: `Bearer ${supabaseKey}`,
          },
        }
      );
      const data = await response.json();
      if (!response.ok) {
        return res.status(response.status).json(data);
      }
      res.setHeader("Cache-Control", "no-store");
      return res.status(200).json(data);
    } catch (err) {
      return res.status(500).json({ error: "Gagal mengambil data ucapan." });
    }
  }

  if (req.method === "POST") {
    try {
      const body =
        typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
      const name = String(body.name || "").trim();
      const message = String(body.message || "").trim();

      if (!name || name.length > 80 || !message || message.length > 500) {
        return res.status(400).json({
          error: "Nama (1-80 karakter) dan ucapan (1-500 karakter) wajib diisi.",
        });
      }

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          Prefer: "return=representation",
        },
        body: JSON.stringify({ name, message }),
      });
      const data = await response.json();
      if (!response.ok) {
        return res.status(response.status).json(data);
      }
      return res.status(201).json(data);
    } catch (err) {
      return res.status(500).json({ error: "Gagal menyimpan ucapan." });
    }
  }

  res.setHeader("Allow", "GET, POST");
  return res.status(405).json({ error: "Method not allowed" });
};
