// Vercel Serverless Function.
// Optional: set PROXYCHECK_API_KEY in Vercel Environment Variables for a higher API quota.

function getClientIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  if (forwarded) return String(forwarded).split(",")[0].trim();
  return req.socket?.remoteAddress || "";
}

function normalizeIp(ip) {
  return String(ip || "").replace(/^::ffff:/, "").trim();
}

function isValidIp(ip) {
  const v4 = /^(25[0-5]|2[0-4]\d|1?\d?\d)(\.(25[0-5]|2[0-4]\d|1?\d?\d)){3}$/;
  const v6 = /^[0-9a-fA-F:]+$/;
  return v4.test(ip) || (ip.includes(":") && v6.test(ip));
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method tidak didukung." });
  }

  const ip = normalizeIp(req.query.ip || getClientIp(req));

  if (!ip || !isValidIp(ip)) {
    return res.status(400).json({ error: "Alamat IP tidak valid." });
  }

  try {
    const key = process.env.PROXYCHECK_API_KEY || "";
    const params = new URLSearchParams({
      vpn: "3",
      asn: "1",
      risk: "1",
      port: "1",
      seen: "1",
      days: "7"
    });
    if (key) params.set("key", key);

    const response = await fetch(
      `https://proxycheck.io/v3/${encodeURIComponent(ip)}?${params.toString()}`,
      { headers: { Accept: "application/json" } }
    );

    if (!response.ok) {
      return res.status(502).json({ error: "Provider IP lookup sedang tidak tersedia." });
    }

    const raw = await response.json();
    const d = raw[ip] || raw.data?.[ip] || raw;

    const proxyText = String(d.proxy ?? d.vpn ?? "").toLowerCase();
    const typeText = String(d.type ?? "").toLowerCase();

    const isVpnProxy =
      proxyText === "yes" ||
      proxyText === "true" ||
      d.proxy === true ||
      d.vpn === true ||
      typeText.includes("vpn") ||
      typeText.includes("proxy") ||
      typeText.includes("tor");

    const confidenceRaw =
      d.confidence ??
      d.proxy_confidence ??
      d.detections?.confidence ??
      null;

    const vpnConfidence =
      confidenceRaw === null || confidenceRaw === undefined
        ? null
        : Number(String(confidenceRaw).replace("%", ""));

    return res.status(200).json({
      ip,
      city: d.city || d.location?.city || null,
      region: d.region || d.state || d.location?.region || null,
      country: d.country || d.location?.country || null,
      isp: d.provider || d.isp || d.organisation || d.organization || null,
      asn: d.asn || d.ASN || null,
      isVpnProxy,
      vpnConfidence: Number.isFinite(vpnConfidence) ? vpnConfidence : null
    });
  } catch {
    return res.status(500).json({ error: "Terjadi kesalahan saat melakukan lookup." });
  }
}