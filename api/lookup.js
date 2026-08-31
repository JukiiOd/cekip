// api/lookup.js

function getClientIp(req) { const forwarded =
req.headers[“x-forwarded-for”]; if (forwarded) return
String(forwarded).split(“,”)[0].trim();

return req.socket?.remoteAddress || ““; }

function normalizeIp(ip) { return String(ip ||
““).replace(/^::ffff:/,”“).trim(); }

function isValidIp(ip) { const v4 =
/^(25[0-5]|2[0-4]1?(.(25[0-5]|2[0-4]1?){3}/; constv6 = /^([0 − 9a − fA − F:])+/;
return v4.test(ip) || (ip.includes(“:”) && v6.test(ip)); }

export default async function handler(req, res) { if (req.method !==
“GET”) { return res.status(405).json({ error: “Method tidak didukung”
}); }

const ip = normalizeIp(req.query.ip || getClientIp(req));

if (!isValidIp(ip)) { return res.status(400).json({ error: “IP tidak
valid”, ip }); }

try { const apiKey = process.env.PROXYCHECK_API_KEY || ““;

    const params = new URLSearchParams({
      vpn: "3",
      risk: "1",
      asn: "1"
    });

    if (apiKey) params.append("key", apiKey);

    const response = await fetch(
      `https://proxycheck.io/v3/${ip}?${params}`
    );

    const json = await response.json();

    const data = json[ip] || json;

    const location = data.location || data.geo || {};
    const detections = data.detections || {};

    const vpn = String(detections.vpn || data.vpn || data.proxy || "").toLowerCase();
    const proxy = String(detections.proxy || data.proxy || "").toLowerCase();

    const isVpnProxy =
      vpn === "yes" ||
      vpn === "true" ||
      proxy === "yes" ||
      proxy === "true";

    return res.status(200).json({
      ip,
      city: location.city || data.city || "Tidak diketahui",
      region: location.region || data.region || data.state || "Tidak diketahui",
      country: location.country || data.country || "Tidak diketahui",
      isp: data.provider || data.isp || data.organisation || data.organization || "Tidak diketahui",
      asn: data.asn || data.ASN || "Tidak diketahui",
      isVpnProxy,
      vpnConfidence: data.confidence || detections.confidence || null
    });

} catch (err) { return res.status(500).json({ error: “Lookup gagal”,
detail: err.message }); } }
