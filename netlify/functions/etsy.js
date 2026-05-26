GitHub:

// v202605252336 — TrendyGurlSales
exports.handler = async function(event) {
  const SHOP   = 'TrendyGurlSales';
  const KEY    = 'ej3kmjp6fob5x4ulqed6053v';
  const SECRET = 'ambhc2u7gu';
  const HEADER = { 'x-api-key': `${KEY}:${SECRET}` };

  try {
    const shopResp = await fetch(
      `https://openapi.etsy.com/v3/application/shops?shop_name=${SHOP}`,
      { headers: HEADER }
    );
    const shopData = await shopResp.json();
    const shopId = shopData.results?.[0]?.shop_id;
    if (!shopId) return respond(404, { error: 'Shop not found' });

    let allListings = [];
    let offset = 0;
    while (true) {
      const resp = await fetch(
        `https://openapi.etsy.com/v3/application/shops/${shopId}/listings/active?limit=100&offset=${offset}&includes=Images`,
        { headers: HEADER }
      );
      if (!resp.ok) break;
      const page = await resp.json();
      const results = page.results || [];
      allListings = allListings.concat(results);
      if (results.length < 100 || allListings.length >= 500) break;
      offset += 100;
    }

    const results = allListings.map(listing => ({
      listing_id: listing.listing_id,
      title: listing.title,
      description: listing.description || '',
      price: listing.price,
      url: listing.url,
      quantity: listing.quantity,
      image_url: listing.images?.[0]?.url_fullxfull || listing.images?.[0]?.url_570xN || null,
      images: (listing.images || []).map(img => img.url_fullxfull || img.url_570xN).filter(Boolean)
    }));

    return respond(200, { results, count: results.length });
  } catch (err) {
    return respond(500, { error: err.message });
  }
};

function respond(status, body) {
  return {
    statusCode: status,
    headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
    body: JSON.stringify(body)
  };
}
