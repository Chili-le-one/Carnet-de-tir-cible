/* ===== Icônes lisses médiévales ===== */
const sv=b=>'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 40" width="36" height="40"><g stroke="#2e1d10" stroke-width="2" stroke-linejoin="round">'+b+'</g></svg>');
const P=(d,f)=>`<path d="${d}" fill="${f}"/>`;
const SV={
coin:sv('<circle cx="18" cy="20" r="15" fill="#e0ac3a"/><circle cx="18" cy="20" r="9" fill="none" stroke-width="1.5"/>'),
sac:sv(P('M9 2C13 6 17 7 20 7L27 2Q30 6 24 9Q33 13 32 23Q31 29 35 34Q30 38 25 36Q18 39 10 36Q5 38 1 34C5 30 5 27 4 22C3 15 8 11 13 9Q7 7 9 2Z','#e2c585')+'<path d="M13 9Q19 12 24 9" fill="none" stroke="#8a3f22" stroke-width="3.5"/>'),
tonneau:sv(P('M7 5H29Q37 20 29 35H7Q-1 20 7 5Z','#a9783f')+P('M5 12H31M5 28H31','none')),
'Bâtiments':sv(P('M7 36V20H29V36Z','#d9c7a0')+P('M2 21L11 6H25L34 21Z','#8a4a32')+P('M15 36V28Q18 23 21 28V36Z','#5a3a1f')),
'Chemin':sv(P('M12 3H22Q14 16 26 24T28 37H12Q18 28 10 22T12 3Z','#c9a670')),
'Retirer':sv(P('M5 10L11 4L18 13L25 4L31 10L23 20L31 30L25 36L18 27L11 36L5 30L13 20Z','#a8352c')),
'Transport':sv(P('M3 12H33L29 27H7Z','#a9783f')+'<circle cx="18" cy="29" r="8" fill="#6b4a2a"/><circle cx="18" cy="29" r="2" fill="#c99a2e"/>'),
'Ouvriers':sv(P('M9 38L12 22Q18 17 24 22L27 38Z','#7a3d2c')+'<circle cx="18" cy="13" r="7" fill="#d8aa84"/>'+P('M9 15Q8 2 18 2T27 15Q22 7 18 8T9 15Z','#4f5a38'))};
const icU=icUrl;icUrl=n=>SV[n]||icU(n);
const picS=pic;pic=k=>{const n=k===ICON.malt?'sac':k===ICON.biere?'tonneau':null;return n?`<img src="${SV[n]}" width="22" height="24" alt="" style="vertical-align:middle">`:picS(k)};
nav();
