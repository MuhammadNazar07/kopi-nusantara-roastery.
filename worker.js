// Cloudflare Worker: simpan FOOTBALL_DATA_TOKEN sebagai Secret di pengaturan Worker.
const ALLOWED = [
  /^\/competitions\/[A-Z0-9]+\/(matches|standings)$/,
  /^\/teams\/[0-9]+\/matches$/
];
export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowedOrigin = env.ALLOWED_ORIGIN || '';
    const headers = {
      'Access-Control-Allow-Origin': allowedOrigin,
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin'
    };
    if (origin && origin !== allowedOrigin) return Response.json({error:'Origin tidak diizinkan'},{status:403,headers});
    if (request.method === 'OPTIONS') return new Response(null,{status:204,headers});
    if (request.method !== 'GET') return Response.json({error:'Metode tidak diizinkan'},{status:405,headers});
    if (!env.FOOTBALL_DATA_TOKEN) return Response.json({error:'Secret FOOTBALL_DATA_TOKEN belum dipasang'},{status:500,headers});
    const url = new URL(request.url);
    if (!ALLOWED.some(pattern=>pattern.test(url.pathname))) return Response.json({error:'Endpoint tidak diizinkan'},{status:404,headers});
    const upstream = new URL(`https://api.football-data.org/v4${url.pathname}`);
    for (const key of ['dateFrom','dateTo','status','limit']) if (url.searchParams.has(key)) upstream.searchParams.set(key,url.searchParams.get(key));
    try {
      const result = await fetch(upstream,{headers:{'X-Auth-Token':env.FOOTBALL_DATA_TOKEN}});
      const data = await result.json();
      return Response.json(data,{status:result.status,headers:{...headers,'Cache-Control':'public, max-age=300'}});
    } catch {
      return Response.json({error:'Tidak dapat menghubungi penyedia data sepak bola'},{status:502,headers});
    }
  }
};
