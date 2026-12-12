exports.handler = async (event) => {
  const allowed = ["number", "last_name", "first_name", "city", "state", "postal_code", "taxonomy_description"];
  const params = new URLSearchParams({ version: "2.1", limit: "20" });
  const qs = event.queryStringParameters || {};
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
