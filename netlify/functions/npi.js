const CMS_ORDER_REFER_URL = "https://data.cms.gov/data-api/v1/dataset/c99b5865-1119-4436-bb80-c5af2773ea1f/data";
const CMS_OPT_OUT_URL = "https://data.cms.gov/data-api/v1/dataset/9887a515-7552-4693-bf58-735c77af46d7/data";

async function fetchJsonSafe(url, timeoutMs = 8000) {
  const res = await fetch(url, {
    headers: { "User-Agent": "BenchRx/1.0" },
    signal: AbortSignal.timeout(timeoutMs)
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function handleCredsCheck(npi) {
  if (!/^\d{10}$/.test(npi)) {
    return {
      statusCode: 400,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: "Valid 10-digit NPI required" })
    };
  }

  const [nppesRes, orRes, optRes] = await Promise.allSettled([
    fetchJsonSafe(`https://npiregistry.cms.hhs.gov/api/?version=2.1&number=${npi}`),
    fetchJsonSafe(`${CMS_ORDER_REFER_URL}?filter[NPI]=${npi}&size=5`),
    fetchJsonSafe(`${CMS_OPT_OUT_URL}?filter[NPI]=${npi}&size=5`)
  ]);

  let nppes = { ok: false, found: false };
  if (nppesRes.status === "fulfilled") {
    const p = (nppesRes.value && nppesRes.value.results && nppesRes.value.results[0]) || null;
    if (p) {
      const b = p.basic || {};
      const seenLic = new Set();
      const licenses = [];
      for (const t of p.taxonomies || []) {
        const licNum = String(t.license || "").trim();
        const licState = String(t.state || "").trim().toUpperCase();
        if (!licNum) continue;
        const key = `${licState}|${licNum.toUpperCase()}`;
        if (seenLic.has(key)) continue;
        seenLic.add(key);
        licenses.push({
          state: licState,
          number: licNum,
          desc: t.desc || "",
          primary: Boolean(t.primary)
        });
      }
      licenses.sort((a, bLic) => (bLic.primary ? 1 : 0) - (a.primary ? 1 : 0));
      const stCode = String(b.status || "").toUpperCase();
      nppes = {
        ok: true,
        found: true,
        status: stCode,
        statusLabel: stCode === "A" ? "Active" : stCode === "D" ? "Deactivated" : stCode || "Unknown",
        name: b.organization_name || [b.first_name, b.last_name, b.credential].filter(Boolean).join(" "),
        credential: b.credential || "",
        enumerationDate: b.enumeration_date || "",
        lastUpdated: b.last_updated || "",
        deactivationDate: b.deactivation_date || "",
        deactivationReason: b.deactivation_reason_code || "",
        reactivationDate: b.reactivation_date || "",
        licenses
      };
    } else {
      nppes = { ok: true, found: false, status: "", statusLabel: "Not Found", licenses: [] };
    }
  } else {
    nppes = { ok: false, error: nppesRes.reason?.message || "NPPES unavailable" };
  }

  let medicareOrderRefer = { ok: false, found: false };
  if (orRes.status === "fulfilled") {
    const row = Array.isArray(orRes.value) && orRes.value[0] ? orRes.value[0] : null;
    medicareOrderRefer = row
      ? {
          ok: true,
          found: true,
          partB: row.PARTB === "Y",
          dme: row.DME === "Y",
          hha: row.HHA === "Y",
          pmd: row.PMD === "Y",
          hospice: row.HOSPICE === "Y"
        }
      : { ok: true, found: false };
  } else {
    medicareOrderRefer = { ok: false, error: orRes.reason?.message || "CMS O&R unavailable" };
  }

  let medicareOptOut = { ok: false, optedOut: false };
  if (optRes.status === "fulfilled") {
    const row = Array.isArray(optRes.value) && optRes.value[0] ? optRes.value[0] : null;
    medicareOptOut = row
      ? {
          ok: true,
          optedOut: true,
          effectiveDate: row["Optout Effective Date"] || "",
          endDate: row["Optout End Date"] || "",
          eligibleOrderRefer: row["Eligible to Order and Refer"] === "Y",
          lastUpdated: row["Last Updated"] || "",
          specialty: row["Specialty"] || ""
        }
      : { ok: true, optedOut: false };
  } else {
    medicareOptOut = { ok: false, error: optRes.reason?.message || "CMS Opt-Out unavailable" };
  }

  return {
    statusCode: 200,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "public, max-age=300"
    },
    body: JSON.stringify({
      npi,
      checkedAt: new Date().toISOString(),
      nppes,
      medicareOrderRefer,
      medicareOptOut
    })
  };
}

exports.handler = async (event) => {
  const qs = event.queryStringParameters || {};
  if (qs.mode === "creds") {
    return handleCredsCheck(String(qs.npi || qs.number || "").trim());
  }

  const allowed = ["number", "last_name", "first_name", "organization_name", "city", "state", "postal_code", "taxonomy_description", "enumeration_type"];
  const rawLimit = parseInt(qs.limit, 10);
  const limit = Number.isFinite(rawLimit) ? Math.min(200, Math.max(1, rawLimit)) : 20;
  const params = new URLSearchParams({ version: "2.1", limit: String(limit) });
  for (const key of allowed) {
    if (qs[key]) params.set(key, qs[key]);
  }
  try {
    const res = await fetch(`https://npiregistry.cms.hhs.gov/api/?${params.toString()}`);
    const body = await res.text();
    return {
      statusCode: res.status,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=300"
      },
      body
    };
  } catch (err) {
    return {
      statusCode: 502,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: err.message || "NPPES lookup failed" })
    };
  }
};
