const form = document.querySelector("#lookupForm");
const ipInput = document.querySelector("#ipInput");
const lookupBtn = document.querySelector("#lookupBtn");
const myIpBtn = document.querySelector("#myIpBtn");
const message = document.querySelector("#message");
const result = document.querySelector("#result");

const fields = {
  ip: document.querySelector("#rIp"),
  city: document.querySelector("#rCity"),
  region: document.querySelector("#rRegion"),
  country: document.querySelector("#rCountry"),
  isp: document.querySelector("#rIsp"),
  asn: document.querySelector("#rAsn"),
  confidence: document.querySelector("#rConfidence"),
  status: document.querySelector("#rStatus")
};

function validIp(value) {
  const v4 = /^(25[0-5]|2[0-4]\d|1?\d?\d)(\.(25[0-5]|2[0-4]\d|1?\d?\d)){3}$/;
  const v6 = /^[0-9a-fA-F:]+$/;
  return v4.test(value) || (value.includes(":") && v6.test(value));
}

async function lookup(ip = "") {
  message.textContent = "";
  result.classList.add("hidden");
  lookupBtn.disabled = true;
  myIpBtn.disabled = true;

  try {
    if (ip && !validIp(ip)) throw new Error("Format alamat IP tidak valid.");

    const url = ip ? `/api/lookup?ip=${encodeURIComponent(ip)}` : "/api/lookup";
    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok) throw new Error(data.error || "Lookup gagal.");

    fields.ip.textContent = data.ip || "-";
    fields.city.textContent = data.city || "Tidak diketahui";
    fields.region.textContent = data.region || "Tidak diketahui";
    fields.country.textContent = data.country || "Tidak diketahui";
    fields.isp.textContent = data.isp || "Tidak diketahui";
    fields.asn.textContent = data.asn || "Tidak diketahui";
    fields.confidence.textContent =
      data.vpnConfidence === null || data.vpnConfidence === undefined
        ? "-"
        : `${data.vpnConfidence}%`;

    fields.status.textContent = data.isVpnProxy
      ? "Terdeteksi Vpn/Proxy"
      : "Bukan Vpn/Proxy";
    fields.status.className = `status ${data.isVpnProxy ? "risk" : "safe"}`;

    result.classList.remove("hidden");
  } catch (err) {
    message.textContent = err.message;
  } finally {
    lookupBtn.disabled = false;
    myIpBtn.disabled = false;
  }
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  lookup(ipInput.value.trim());
});

myIpBtn.addEventListener("click", () => lookup());