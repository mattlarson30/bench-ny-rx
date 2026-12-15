exports.handler = async (event) => {
  const allowed = ["number", "last_name", "first_name", "organization_name", "city", "state", "postal_code", "taxonomy_description", "enumeration_type"];
  const qs = event.queryStringParameters || {};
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
