import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {videos,video,youtubeId} from './videos.mjs';
export {videos,video};
export const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export const out=path.join(root,'dist');
const styleVersions=Object.fromEntries(await Promise.all(['header-design','home-design','team-design','site-refresh','site-design'].map(async name=>[name,createHash('sha256').update(await fs.readFile(path.join(root,`assets/theme/${name}.css`))).digest('hex').slice(0,12)])));
const scriptVersions=Object.fromEntries(await Promise.all(['header-stickiness','home-video-scroll','publications'].map(async name=>[name,createHash('sha256').update(await fs.readFile(path.join(root,`assets/theme/${name}.js`))).digest('hex').slice(0,12)])));
export const data=JSON.parse(await fs.readFile(path.join(root,'data/site.json'),'utf8'));
export const lab=JSON.parse(await fs.readFile(path.join(root,'data/lab.json'),'utf8'));
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const md=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>');
export const ext=(url,text,attributes='')=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" ${attributes}>${text}</a>`;
export const image=(src,alt,cls='',eager=false,zoomable=true)=>`<img src="${esc(src)}" alt="${esc(alt)}"${cls?` class="${cls}"`:''} loading="${eager?'eager':'lazy'}" ${eager?'fetchpriority="high" ':''}decoding="async"${zoomable?'':' data-lightbox="off"'}>`;
export const nav=[['index','Home'],['team','Team'],['news','News'],['research','Research'],['publications','Publications'],['projects','Projects'],['teaching','Teaching'],['talks','Talks'],['gallery','Gallery'],['contact','Contact'],['joining','Join CILAB']];
export const heading=(title,description='')=>`<div class="publications-heading"><div><h1>${title}</h1>${description?`<p>${description}</p>`:''}</div></div>`;
export const yearValues=items=>[...new Set(items.map(p=>p.year))].sort((a,b)=>b-a);
export const publicationUrl=(filters={},paperId='publication-results')=>'publications.html?'+new URLSearchParams({region:'all',type:'all',year:'all',venue:'all',...filters}).toString().replaceAll('+','%20')+'#'+paperId;
export const memberUrl=person=>'team.html#member-'+data.team.indexOf(person);
// One YouTube setting updates the homepage, research page, and publication links.
for(const p of data.publications){const v=videos.find(v=>v.paperId===p.id);if(!v)continue;const id=youtubeId(v.youtubeUrl);p.links=p.links.filter(l=>l.label!=='Video');if(id)p.links.push({label:'Video',url:'https://www.youtube.com/watch?v='+id});}
export function header(key){return `<header class="site-header">
  <div class="institution-bar"><div class="header-inner institution-inner"><a class="cilab-top-logo" href="index.html" aria-label="CILAB home">${image(lab.logo,'CILAB logo','',true,false)}</a><a class="cilab-header-title" href="index.html" aria-label="Computational Intelligence Laboratory home"><span class="cilab-header-word"><span class="cilab-header-initial">C</span>omputational</span> <span class="cilab-header-word"><span class="cilab-header-initial">I</span>ntelligence</span> <span class="cilab-header-word"><span class="cilab-header-initial">Lab</span>oratory</span></a><span class="cilab-header-affiliation">Kookmin University</span></div></div>
  <button class="header-inner nav-toggle" type="button" aria-expanded="false" aria-controls="primary-navigation"><span class="nav-toggle-icon" aria-hidden="true"></span><span>Menu</span></button><nav class="header-inner primary-nav" id="primary-navigation" aria-label="Primary navigation">${nav.map(([id,title])=>`<a href="${id}.html"${key===id?' aria-current="page"':''}${id==='joining'?' class="primary-nav-join"':''}>${title}</a>`).join('')}</nav></header>`;}
export function footer(){return `<footer class="site-footer"><div class="footer-inner"><div class="footer-main"><section class="footer-brand" aria-label="CILAB"><div class="footer-brand-mark">${image(lab.logo,'CILAB logo')}</div><p>${esc(lab.name)} (${esc(lab.shortName)})</p><a class="footer-join-link" href="joining.html">Join CILAB <span aria-hidden="true">→</span></a></section><section class="footer-column" aria-labelledby="footer-affiliation-title"><h2 id="footer-affiliation-title">Affiliation</h2><p>${ext("https://ee.kookmin.ac.kr/",lab.department)}</p><p>College of Engineering</p><p>${ext('https://english.kookmin.ac.kr/','Kookmin University')}</p></section><section class="footer-column" aria-labelledby="footer-contact-title"><h2 id="footer-contact-title">Contact</h2><address><span>Seongwon Lee</span><a href="mailto:${lab.email}">${lab.email}</a></address></section><section class="footer-column footer-address" aria-labelledby="footer-address-title"><h2 id="footer-address-title">Address</h2><address>${lab.office}<br>77 Jeongneung-ro, Seongbuk-gu<br>Seoul 02707, Republic of Korea</address></section></div><div class="footer-bottom"><p>© ${new Date().getFullYear()} CILAB, Kookmin University. All rights reserved.</p><nav aria-label="Footer navigation"><a href="research.html">Research</a><a href="publications.html">Publications</a><a href="contact.html">Contact</a></nav></div></div></footer>`;}
export function shell(key,body){
  const title=nav.find(p=>p[0]===key)?.[1]||'Page not found';
  const design=key==='index'?'home':key;
  const css=['styles','header-design',...(key!=='404'?[design+'-design']:[]),'site-refresh'];
  const scripts=[...(key==='publications'?['publications']:[]),...(key==='index'?['home-video-scroll']:[]),...(key==='gallery'?['gallery-carousel']:[]),...(key==='teaching'?['teaching']:[]),'lightbox','header-stickiness','nav-toggle'];
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} | KMU_CILAB</title><meta name="description" content="${lab.name}, Kookmin University. Physical AI through multimodal perception, spatial intelligence, and embodied action."><meta name="theme-color" content="#0076b3"><link rel="preload" href="assets/vendor/figtree/figtree-latin.woff2" as="font" type="font/woff2" crossorigin><link rel="icon" type="image/png" href="assets/brand/favicon-32x32.png">${css.map(c=>`<link rel="stylesheet" href="assets/theme/${c}.css${styleVersions[c]?'?v='+styleVersions[c]:''}">`).join('')}${key==='contact'?'<link rel="stylesheet" href="assets/vendor/leaflet/leaflet.css">':''}<link rel="stylesheet" href="assets/site.css"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;600;700&amp;display=optional" rel="stylesheet"><link rel="stylesheet" href="assets/theme/site-design.css?v=${styleVersions['site-design']}"></head><body class="${key==='index'?'home-brand cilab-header':'cilab-header'}" data-page="${key}"><a class="cilab-skip-link" href="#main">Skip to content</a>${header(key)}${body}${footer()}${scripts.map(s=>`<script src="assets/theme/${s}.js${scriptVersions[s]?'?v='+scriptVersions[s]:''}"></script>`).join('')}<script src="assets/site.js"></script>${key==='contact'?'<script src="assets/vendor/leaflet/leaflet.js"></script><script src="assets/contact-map.js"></script>':''}</body></html>`;
}
export const newsKo=[
 '**AAAI 2027**에 논문 **1편**이 채택되었습니다.',
 '**ACCV 2026**에 논문 **1편**이 채택되었습니다.',
 '**ICCAS 2026**에 논문 **1편**이 채택되었습니다.',
 '**Scientific Reports**에 논문 **1편**이 게재되었습니다.',
 '**International Journal of Control, Automation and Systems (IJCAS)**에 논문 **1편**이 게재 승인되었습니다.',
 '우리 연구실이 로봇 파운데이션 모델 연구를 위한 NRF **기초연구실(BRL) 사업**에 선정되었습니다.',
 '**IROS 2026**에 논문 **1편**이 채택되었습니다.',
 '**한국전자통신연구원(ETRI)**의 **비전-언어 네비게이션(VLN) 에이전트** 연구과제에 선정되었습니다.',
 '**BStar Robotics**의 **물류창고 로봇을 위한 3차원 재구성** 연구과제에 선정되었습니다.',
 '**비전-언어 네비게이션(VLN) 에이전트** 연구를 위한 NRF **신진연구 사업**에 선정되었습니다.',
 '**CVPR 2026**에 논문 **2편**이 채택되었습니다.', '**ICRA 2026**에 논문 **1편**이 채택되었습니다.',
 '**IEEE Transactions on Intelligent Vehicles (TIV)**에 논문 **1편**이 게재되었습니다. (IF: 14.0, JCR 상위 2%)',
 '**한국전자통신연구원(ETRI)**의 **뇌파 신호 기반 이미지 생성** 연구과제에 선정되었습니다.',
 '**한국전자기술연구원(KETI)**의 **차량 3차원 재구성** 연구과제에 선정되었습니다.',
 '**IEEE Transactions on Pattern Analysis and Machine Intelligence (TPAMI)**에 논문 **1편**이 게재되었습니다. (IF: 20.6, JCR 상위 1%)',
 '**ICRA 2025**에 논문 **1편**이 채택되었습니다.', '**IEEE Access**에 논문 **1편**이 채택되었습니다. (IF: 3.4, JCR 상위 40%)',
 '**국민대학교 CILAB**이 문을 열었습니다!', '**BMVC 2023**에 논문 **1편**이 채택되었습니다.', '**CVPR 2023**에 논문 **1편**이 채택되었습니다.',
 '이성원 교수가 **Qualcomm Innovation Fellowship 2022**에 선정되었습니다.',
 '**Correlation Verification for Image Retrieval** 논문이 **CVPR 2022 Oral presentation**에 선정되었습니다.',
 '**CVPR 2022**에 논문 **2편**이 채택되었습니다.', '**ICCV 2021**에 논문 **1편**이 채택되었습니다.'
];
function newsContent(description,n) {
  const destination=n.publicationFilters||n.paperId?publicationUrl(n.publicationFilters,n.paperId):n.projectId?`projects.html#${n.projectId}`:'';
  let html=md(description).replace(/<strong>(.*?)<\/strong>/g,(_,text)=>{
    const venue=n.category==='Publication'&&/^(?:AAAI|ACCV|ICCAS|IROS|ICRA|CVPR|ICCV|BMVC|IEEE|Scientific Reports|International Journal)\b/.test(text);
    const project=n.category==='Project'&&/(?:Program grant|BRL|신진연구 사업|Vision-Language Navigation|3D Reconstruction|Brain Signal Based|비전-언어|3차원 재구성|뇌파 신호)/.test(text);
    const cls=venue?'news-inline-label news-inline-venue':project?'news-inline-label news-inline-project':'';
    if(destination)return `<a href="${esc(destination)}"${cls?` class="${cls}"`:''}>${text}</a>`;
    return `<strong>${text}</strong>`;
  });
  for(const name of ['Seongwon Lee','이성원 교수'])html=html.replaceAll(name,`<a href="team.html#member-0">${name}</a>`);
  return html;
}
export function newsItem(n,i){
  const category={Project:'Funding',Career:'People'}[n.category]||n.category;
  const en=newsContent(n.description,n),ko=newsContent(newsKo[i]||n.description,n);
  return `<li data-news-category="${category.toLowerCase()}" data-news-id="cilab-news-${i}" data-home-reveal="true"><time datetime="${n.year}-${String(n.month).padStart(2,'0')}">${new Date(n.year,n.month-1).toLocaleString('en',{month:'short'})} ${n.year}</time><p><span class="news-tag tag-${category.toLowerCase()}">${category}</span><span data-news-content data-news-en="${esc(n.description)}" data-news-ko="${esc(newsKo[i]||n.description)}" data-news-en-html="${esc(en)}" data-news-ko-html="${esc(ko)}">${en}</span></p></li>`;
}
export const languageControl=`<div class="news-language-toggle language-control" role="group" aria-label="News language"><button class="is-active" type="button" data-news-language="en" aria-pressed="true">English</button><button type="button" data-news-language="ko" aria-pressed="false">한국어</button></div>`;
