/* These routes are mounted by local Node servers only, never by Vercel functions. */
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto'),{filters,configuration,fetchMetrics,EXPECTED_URL}=require('./local-admin-metrics.cjs');
function isLocal(req){const ip=req.socket?.remoteAddress;let host;try{host=new URL('http://'+req.headers.host).hostname;}catch{return false;}return ['127.0.0.1','::1','::ffff:127.0.0.1'].includes(ip)&&['localhost','127.0.0.1','[::1]'].includes(host);}
function isAdminEntry(req){return req.method==='GET'&&['/local-admin','/local-admin/','/local-admin/login'].includes((req.originalUrl||req.url||'').split('?')[0]);}
function localOnly(req,res,next){res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('X-Frame-Options','DENY');if(!isLocal(req)||(!isAdminEntry(req)&&req.headers['sec-fetch-site']==='cross-site'))return res.status(403).json({error:'local_only',message:'이 페이지는 로컬 컴퓨터에서만 열 수 있습니다.'});if(!isAdminEntry(req)&&req.headers.origin&&req.headers.origin!=='http://'+req.headers.host&&req.headers.origin!=='https://'+req.headers.host)return res.status(403).json({error:'origin_not_allowed'});next();}
function normalizeIp(ip){return String(ip||'').replace(/^::ffff:/,'');}
function privateIp(ip){ip=normalizeIp(ip);const parts=ip.split('.').map(Number);if(parts.length===4&&parts.every(x=>Number.isInteger(x)&&x>=0&&x<=255))return parts[0]===10||(parts[0]===172&&parts[1]>=16&&parts[1]<=31)||(parts[0]===192&&parts[1]===168);return false;}
function loginPage(error='',csrf=''){
 return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BUSAN DROP · 관리자 로그인</title><style>*{box-sizing:border-box}body{margin:0;min-height:100dvh;display:grid;place-items:center;background:#f5f5f0;color:#1b1c19;font-family:system-ui,sans-serif;padding:24px}main{width:min(100%,400px);background:white;border:1px solid #dcdfd2;border-radius:12px;padding:32px}small{letter-spacing:2px;color:#747a69}h1{font-size:27px;margin:16px 0 10px}p{font-size:13px;color:#747a69;line-height:1.8}label{display:block;font-size:13px;margin-top:22px}input,button{width:100%;font:inherit;padding:13px;border:1px solid #cbd0bf;border-radius:6px;margin-top:8px}button{margin-top:26px;background:#ffd628;color:#1b1c19;font-weight:700;cursor:pointer}.error{color:#a03920}a{color:inherit}</style></head><body><main><small>BUSAN DROP / ADMIN</small><h1>관리자 로그인 ↘</h1><p>동일 네트워크에서 서비스 지표를 조회합니다.</p>${error?'<p class="error" role="alert">'+error+'</p>':''}<form action="/local-admin/login" method="post"><input type="hidden" name="csrf" value="${csrf}"><label>아이디<input name="username" autocomplete="username" required maxlength="80"></label><label>비밀번호<input name="password" type="password" autocomplete="current-password" required maxlength="200"></label><button type="submit">어드민 열기 ↗</button></form><p><a href="/busandrop/my">앱으로 돌아가기</a></p></main></body></html>`;
}
function createLanGuard({credentialFile,addresses=()=>Object.values(os.networkInterfaces()).flat().filter(Boolean).map(x=>x.address),now=()=>Date.now()}={}){
 const attempts=new Map(),lifetime=8*3600;
 const equal=(a,b)=>{a=Buffer.from(String(a));b=Buffer.from(String(b));return a.length===b.length&&crypto.timingSafeEqual(a,b);};
 return (req,res,next)=>{
  if(isLocal(req))return localOnly(req,res,next);
  res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('X-Frame-Options','DENY');res.setHeader('Referrer-Policy','no-referrer');
  let host;try{host=new URL('http://'+req.headers.host).hostname;}catch{}
  if(!privateIp(req.socket?.remoteAddress)||!privateIp(host)||!addresses().includes(host))return res.status(403).json({error:'lan_only',message:'같은 네트워크의 IP 주소로 접속해주세요.'});
  let credential;try{credential=JSON.parse(fs.readFileSync(credentialFile,'utf8'));if(!credential.password)throw Error();}catch{return res.status(503).json({error:'admin_access_not_configured'});}
  const signature=value=>crypto.createHmac('sha256',credential.password).update(credential.username+'|'+req.headers.host+'|'+value).digest('base64url');
  const route=(req.originalUrl||req.url||'').split('?')[0],peer=normalizeIp(req.socket.remoteAddress),time=now();
  const redirect=location=>res.redirect(303,location);
  const cookies=Object.fromEntries((req.headers.cookie||'').split(';').map(v=>v.trim().split(/=(.*)/s).slice(0,2)).filter(v=>v.length===2));
  const showLogin=(status=200,message='')=>{const payload=Math.floor(time/1000)+1800+'.'+crypto.randomBytes(18).toString('base64url'),csrf=payload+'.'+signature('csrf|'+payload);res.setHeader('Set-Cookie','busandrop_admin_csrf='+csrf+'; HttpOnly; SameSite=Strict; Path=/local-admin; Max-Age=1800');return res.status(status).type('html').send(loginPage(message,csrf));};
  const submitted=String(req.body?.csrf||''),csrfParts=submitted.split('.'),csrfPayload=csrfParts.slice(0,2).join('.');
  const validCsrf=csrfParts.length===3&&equal(submitted,cookies.busandrop_admin_csrf||'')&&Number(csrfParts[0])>time/1000&&Number(csrfParts[0])<=time/1000+1800&&equal(csrfParts[2],signature('csrf|'+csrfPayload));
  const formSubmit=route==='/local-admin/login'&&req.method==='POST';
  const foreignOrigin=req.headers['sec-fetch-site']==='cross-site'||(req.headers.origin&&req.headers.origin!=='http://'+req.headers.host&&req.headers.origin!=='https://'+req.headers.host);
  if(!isAdminEntry(req)&&foreignOrigin&&!(formSubmit&&validCsrf)){
   if(formSubmit)return showLogin(403,'로그인 화면이 갱신되었습니다. 다시 로그인해주세요.');
   return res.status(403).json({error:'origin_not_allowed'});
  }
  if(route==='/local-admin/login'){
   if(req.method==='GET')return showLogin();
   if(req.method!=='POST')return res.status(405).end();
   if(!validCsrf)return showLogin(403,'로그인 화면이 만료되었습니다. 다시 로그인해주세요.');
   let record=attempts.get(peer);if(!record||time-record.at>600000){record={at:time,count:0};attempts.set(peer,record);}if(attempts.size>256)attempts.delete(attempts.keys().next().value);
   if(record.count>=10)return showLogin(429,'로그인 시도가 많습니다. 10분 후 다시 시도해주세요.');
   if(!equal(req.body?.username||'',credential.username)||!equal(req.body?.password||'',credential.password)){record.count++;return showLogin(401,'아이디 또는 비밀번호를 확인해주세요.');}
   attempts.delete(peer);const payload=Math.floor(time/1000)+lifetime+'.'+crypto.randomBytes(18).toString('base64url'),token=payload+'.'+signature(payload);
   res.setHeader('Set-Cookie','busandrop_admin='+token+'; HttpOnly; SameSite=Strict; Path=/; Max-Age='+lifetime);return redirect('/local-admin');
  }
  if(route==='/local-admin/logout'&&req.method==='POST'){res.setHeader('Set-Cookie','busandrop_admin=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0');return redirect('/local-admin/login');}
  const token=(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('busandrop_admin='))?.slice(16)||'',parts=token.split('.'),payload=parts.slice(0,2).join('.'),expires=Number(parts[0]);
  if(parts.length===3&&expires>time/1000&&expires<=time/1000+lifetime&&equal(parts[2],signature(payload)))return next();
  if(route.startsWith('/api/'))return res.status(401).json({error:'admin_login_required',message:'관리자 로그인이 필요합니다.'});
  return redirect('/local-admin/login');
 };
}
function attach(app,{rootDir,envFiles=[],snapshotFile=path.join(rootDir,'.local/admin-metrics-snapshot.json'),fetcher=fetch,allowLan=false}={}){
 const assets=path.join(rootDir,'local-admin'),cache=new Map();
 const guard=allowLan?createLanGuard({credentialFile:path.join(rootDir,'.local/admin-access.json')}):localOnly;
 app.use('/local-admin',require('express').urlencoded({extended:false,limit:'4kb'}));
 app.use('/local-admin',guard);app.use('/api/local-admin',guard);
 app.get('/local-admin',(req,res)=>res.sendFile(path.join(assets,'index.html')));
 app.get('/local-admin/:file',(req,res)=>{const file=req.params.file;if(!['admin.js','admin-ga4.js','admin-kpis.js','admin.css','launcher.js','launcher.css'].includes(file))return res.status(404).end();res.sendFile(path.join(assets,file));});
 app.get('/api/local-admin/ga4',require('./local-admin-ga4.cjs').createHandler({envFiles,fetcher}));
 app.get('/api/local-admin/metrics',async(req,res)=>{try{const f=filters(req.query),config=configuration(envFiles);if(!config.configured){let snapshot;try{snapshot=JSON.parse(fs.readFileSync(snapshotFile,'utf8'));}catch{}const data=snapshot?.environments?.[f.environment];if(data)return res.json({...data,source:{mode:'snapshot',project:EXPECTED_URL,fetchedAt:snapshot.fetchedAt},requestedFilters:f});return res.status(503).json({error:'admin_not_configured',message:'로컬 어드민 조회 키를 설정해주세요.',project:EXPECTED_URL});}
 const key=JSON.stringify(f),hit=cache.get(key);if(hit&&Date.now()-hit.at<30000&&req.query.refresh!=='1')return res.json(hit.value);const data=await fetchMetrics(config,f,fetcher),value={...data,source:{mode:'live',project:config.url,fetchedAt:new Date().toISOString()}};cache.set(key,{at:Date.now(),value});if(cache.size>30)cache.delete(cache.keys().next().value);return res.json(value);
 }catch(err){res.status(err.status||502).json({error:err.message==='invalid_filters'?'invalid_filters':'metrics_unavailable',message:err.status===400?'기간·환경 필터를 확인해주세요. 최대 366일까지 조회할 수 있습니다.':'지표를 불러오지 못했습니다. 서버 키와 프로젝트 조회 권한을 확인해주세요.',upstreamStatus:err.upstreamStatus});}});
 return {sendApp(req,res,file){if(!isLocal(req))return res.sendFile(file);const html=fs.readFileSync(file,'utf8').replace('</head>','<link rel="stylesheet" href="/local-admin/launcher.css"><script defer src="/local-admin/launcher.js"></script></head>');res.setHeader('Cache-Control','no-store');return res.type('html').send(html);}};
}
module.exports={attach,isLocal,localOnly,createLanGuard,privateIp};
