/* What a page may not ask for itself: which recordings are official (YouTube Music's own marks), the Thai chart, and the song catalogue. Only these addresses, nothing else. */
const P={'songs':'EgWKAQIIAWoKEAkQBRAKEAMQBA==','videos':'EgWKAQIQAWoKEAkQChAFEAMQBA=='};
const plays=t=>{const m=/([\d.,]+)\s*([KMB])?/i.exec(t||'');return m?Math.round(parseFloat(m[1].replace(/,/g,''))*({K:1e3,M:1e6,B:1e9}[(m[2]||'').toUpperCase()]||1)):0};
export function tracks(j){const o=[],sec=t=>t.split(':').reduce((a,b)=>a*60+ +b,0),runs=x=>x?.musicResponsiveListItemFlexColumnRenderer?.text?.runs||[],pg=q=>q.navigationEndpoint?.browseEndpoint?.browseId||'';
  const walk=x=>{if(!x||typeof x!=='object')return;const c=x.musicCardShelfRenderer,r=x.musicResponsiveListItemRenderer;
    if(c||r){const a=c?c.title?.runs||[]:runs(r.flexColumns?.[0]),b=c?c.subtitle?.runs||[]:(r.flexColumns||[]).slice(1).flatMap(runs),w=a[0]?.navigationEndpoint?.watchEndpoint;
      if(w?.videoId){const ty=w.watchEndpointMusicSupportedConfigs?.watchEndpointMusicConfig?.musicVideoType||'',d=b.map(q=>q.text.trim()).find(q=>/^\d+:\d\d(:\d\d)?$/.test(q));o.push({id:w.videoId,ty:ty.replace('MUSIC_VIDEO_TYPE_',''),title:a.map(q=>q.text).join(''),arts:b.filter(q=>/^(UC|FE)/.test(pg(q))).map(q=>q.text),album:b.find(q=>/^MPRE/.test(pg(q)))?.text||'',len:d?sec(d):0,plays:plays(b.map(q=>q.text).find(q=>/\b(plays|views)$/i.test(q)))})}
      if(c)walk(c.contents);return}
    for(const k in x)walk(x[k])};walk(j.contents);return o}
const out=(b,s,ttl)=>new Response(b,{status:s,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':ttl?'public, max-age=300':'no-store',...(ttl?{'Netlify-CDN-Cache-Control':`public, durable, s-maxage=${ttl}, stale-while-revalidate=86400`,'Netlify-Vary':'query'}:{})}});
export default async req=>{const u=new URL(req.url),p=u.pathname.replace(/^\/api/,''),site=req.headers.get('sec-fetch-site');if(site&&site!=='same-origin'&&site!=='none')return out('{}',403,0);
  try{
    if(p==='/ytm'){const q=(u.searchParams.get('q')||'').slice(0,200),[k,hl]=(u.searchParams.get('k')||'').split('-');if(!q||!P[k]||!/^(th|en)$/.test(hl))return out('{}',400,0);const d=new Date(Date.now()-864e5).toISOString().slice(0,10).replace(/-/g,'');
      const r=await fetch('https://music.youtube.com/youtubei/v1/search?prettyPrint=false',{method:'POST',headers:{'Content-Type':'application/json','Origin':'https://music.youtube.com'},signal:AbortSignal.timeout(9000),body:JSON.stringify({context:{client:{clientName:'WEB_REMIX',clientVersion:'1.'+d+'.01.00',hl,gl:'TH'}},query:q,params:P[k]})});if(!r.ok)return out('{}',502,0);const t=tracks(await r.json());return out(JSON.stringify(t),200,t.length?86400:0)}
    const to=p==='/chart'?'https://rss.applemarketingtools.com/api/v2/th/music/most-played/50/songs.json':/^\/deezer\/(search(\/artist)?|artist\/\d+(\/(top|radio|albums))?|album\/\d+(\/tracks)?)$/.test(p)?'https://api.deezer.com/'+p.slice(8)+u.search:'';if(!to)return out('{}',404,0);
    const r=await fetch(to,{signal:AbortSignal.timeout(9000)}),b=await r.text();return out(b,r.status,r.ok&&!/^\{"error"/.test(b)?p==='/chart'?3600:21600:0)
  }catch{return out('{}',502,0)}};
export const config={path:'/api/*',cache:'manual'};
