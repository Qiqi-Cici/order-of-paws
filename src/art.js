/* 原创矢量玩具、工厂和操作图标。图形直接参与游戏状态显示。 */
const Art = (()=>{
  const ink='#163f46', milk='#fff9e7';
  const attrs=`stroke="${ink}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"`;
  const svg=(box,body,cls='')=>`<svg class="${cls}" viewBox="${box}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  const glyphs={
    up:'<path d="m6 15 6-6 6 6"/>', down:'<path d="m6 9 6 6 6-6"/>',
    left:'<path d="m14 6-6 6 6 6"/>',next:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
    play:'<path fill="currentColor" d="M6 4v16l14-8z"/>', pause:'<path stroke-width="4" d="M8 5v14M16 5v14"/>',
    skip:'<path fill="currentColor" d="M4 5v14l11-7z"/><path d="M19 5v14"/>',
    check:'<path d="m4 12 5 5L20 6"/>', close:'<path d="m5 5 14 14M5 19 19 5"/>',
    reset:'<path d="M3 5v6h6M4 10a8.6 8.6 0 1 1 1.7 8"/>',
    back:'<path d="M3 5v6h6M4 10a8.6 8.6 0 1 1 1.7 8M12 8v5l3 2"/>',
    help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3.1 3.1 0 1 1 5 2.4Q12 13 12 14m0 3h.01"/>',
    sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14"/>',
    mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 10l5 5m0-5-5 5"/>',
    grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    clock:'<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/>',
    bolt:'<path fill="currentColor" d="m14 2-11 12h7l-1 8 12-13h-8z"/>',
    box:'<path d="m3 7 9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M8 5l9 5v4"/>',
    tool:'<path d="M20 4l-4 4-3-1-1-3 2-2a6 6 0 0 0-7 8l-5 6a3 3 0 0 0 4 4l6-6a6.5 6.5 0 0 0 8-10Z"/>',
    star:'<path fill="currentColor" d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>',
    hint:'<path d="M9 17c0-3-4-3-4-8a7 7 0 1 1 14 0c0 5-4 5-4 8zM10 21h4M9 9l3 3 3-3M12 12v5"/>',
    drag:'<path stroke-width="3.5" d="M9 5h.01M9 12h.01M9 19h.01M15 5h.01M15 12h.01M15 19h.01"/>',
    list:'<rect x="4" y="4" width="16" height="18" rx="2.5"/><rect fill="var(--tab,#fff8df)" x="8" y="2" width="8" height="5" rx="1.5"/><path d="M8 12h8M8 17h5"/>',
    save:'<path d="M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5"/>',
    flag:'<path d="M4 22V3c6-4 10 4 16 0v11c-6 4-10-4-16 0"/>',
    medal:'<circle cx="12" cy="9" r="7"/><path d="M7 14 5 22l7-3 7 3-2-8M10 9l1 1 3-3"/>',
    timeline:'<path d="M3 3v18h19M7 8h7m-3 5h9M7 17h4"/>'
  };
  const icon=(key,s=20)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">${glyphs[key]}</svg>`;
  function cat(mood='smile') {
    return `<g ${attrs}>
      <path fill="#f79835" d="M19 40Q4 5 14 9Q24 11 34 24M79 38Q95 4 85 10Q71 17 65 26"/>
      <path fill="#ffba51" d="M15 43Q12 21 48 20Q84 20 84 44Q98 83 52 86Q3 86 15 43Z"/>
      <path fill="#fff5d9" stroke="none" d="M20 69Q21 54 39 56Q49 53 58 56Q80 54 80 69Q75 84 50 84Q26 84 20 69"/>
      <path d="m15 52 7 3m-8 4 7 2m63-9-7 3m8 4-7 2" stroke="#b65b28"/>
      <g fill="#fa8863" stroke="none"><ellipse cx="25" cy="65" rx="5" ry="3"/><ellipse cx="75" cy="65" rx="5" ry="3"/></g>
      <g fill="${ink}" stroke="none"><path d="M45 60Q50 58 55 60L50 65Z"/>${mood==='yay'?'<path d="M28 56q5-10 11 0M61 56q6-10 11 0" fill="none" stroke="#163f46"/>':'<ellipse cx="33" cy="53" rx="3.5" ry="5.8"/><ellipse cx="67" cy="53" rx="3.5" ry="5.8"/>'}</g>
      ${mood==='oops'?'<ellipse cx="50" cy="71" rx="4" ry="3" fill="#c9563f"/>':'<path d="M41 66q4 6 9-2q5 8 9 2" fill="none" stroke-width="2.6"/>'}
      <path fill="#ffca38" d="M16 34C17 0 81-5 83 34Z"/><path d="M25 25q3-9 12-11" fill="none" stroke="#fff2a1" stroke-width="4"/>
      <path d="M43 20V8q7-4 14 0v12" fill="#ffda55"/><path fill="#ffce3d" d="M15 29Q50 23 85 29Q95 31 91 39Q50 34 9 39Q5 31 15 29Z"/>
      <path d="M9 68 2 66m8 8-6 2m87-8 7-2m-8 8 6 2" fill="none" stroke-width="2.8"/>
      </g>`;
  }
  const toys = {
    fox:`<path d="M42 87C9 95 1 65 13 47C17 62 34 55 43 71Z" fill="#fa7837"/>
      <path d="M13 47Q5 59 11 74Q14 68 22 68L20 62 27 59Q16 58 13 47Z" fill="#fff6dc" stroke-width="2.5"/>
      <path d="M36 56Q28 69 32 82Q33 90 57 90Q79 90 80 82Q81 69 71 55Z" fill="#fa793d"/>
      <path d="M44 61Q41 87 55 88Q70 87 67 61" fill="#fff6e1" stroke="none"/>
      <path d="M32 79Q18 90 36 91Q46 91 45 84M74 79Q90 90 74 91Q64 91 64 84" fill="#b84e33"/>
      <path d="M22 34Q16 18 22 7Q33 8 44 21Q54 18 65 21Q76 8 86 7Q92 19 87 36Q93 42 93 49Q81 65 54 66Q27 64 16 49Q16 41 22 34Z" fill="#fb803c"/>
      <path d="M27 17Q24 24 27 30L36 24ZM81 17L72 24 81 30Q84 23 81 17Z" fill="#b74b36" stroke="none"/>
      <path d="M19 47Q32 40 46 53Q54 58 63 53Q76 40 90 47Q84 60 55 64Q29 61 19 47Z" fill="#fff9e5" stroke="none"/>
      <g fill="${ink}" stroke="none"><ellipse cx="37" cy="42" rx="3.6" ry="4.6"/><ellipse cx="72" cy="42" rx="3.6" ry="4.6"/><path d="M48 49Q54 46 61 49Q56 59 53 55Z"/></g>
      <path d="M49 56q5 6 11 0" stroke-width="2.5" fill="none"/>
      <path d="M29 50h5m41 0h5" stroke="#ff9e81" stroke-width="4.3"/>`,
    duck:`<path d="M27 51Q7 45 9 52Q9 85 42 86Q81 89 82 66Q81 57 74 51C102 12 36 0 34 36Q33 45 39 51Z" fill="#ffcd31"/>
      <path d="M23 66Q57 90 78 63C85 84 36 94 23 66" fill="#f29b24" stroke="none"/>
      <path d="M77 37Q94 33 95 42Q92 52 74 48Q68 42 77 37Z" fill="#ff793c"/>
      <path d="M26 55Q33 74 53 67Q59 58 46 54Q36 58 26 55Z" fill="#ffde5c"/>
      <circle cx="65" cy="33" r="3" fill="${ink}"/><path d="M60 43h5" stroke="#ef8340" stroke-width="6"/>
      <path stroke="#fff8b9" stroke-width="5" d="M44 30q2-5 8-6"/>`,
    penguin:`<g fill="#ffa733"><ellipse cx="33" cy="85" rx="16" ry="7" transform="rotate(-8 33 85)"/><ellipse cx="68" cy="85" rx="16" ry="7" transform="rotate(8 68 85)"/></g>
      <path d="M21 51Q9 55 5 70Q7 79 23 67M77 52Q93 57 95 70Q93 78 78 68" fill="#448cc8"/>
      <path d="M19 45Q19 20 43 15Q38 10 40 6Q49 6 56 13Q66 8 73 11L67 18Q85 26 82 53Q88 85 51 86Q12 85 19 45Z" fill="#448fcd"/>
      <path d="M29 46C24 34 39 21 50 34C60 21 77 31 72 46Q80 57 76 70Q72 82 51 83Q30 82 25 71Q20 58 29 46Z" fill="#fffbec" stroke="none"/>
      <path d="M36 40V44M65 40V44" stroke-width="6.3"/>
      <path d="M43 48Q50 42 58 48Q52 58 43 48Z" fill="#ffad24" stroke-width="2.8"/>
      <path d="M30 51h5m31 0h5" stroke="#f7a49f" stroke-width="4.3"/>
      <path d="M25 58Q50 64 78 58L78 65Q53 72 25 65Z" fill="#6ed9f3" stroke-width="2.5"/>
      <path d="M64 65l3 11 11-4-6-10Z" fill="#71d0ef" stroke-width="2.4"/>`,
    whale:`<path d="M33 55Q47 31 69 38C96 43 102 78 71 84Q35 91 20 60C6 57 4 42 4 42Q16 39 22 48Q23 35 35 33Q39 46 33 55Z" fill="#4dc3bf"/>
      <path d="M37 69Q70 81 91 64Q89 83 62 84Q45 81 37 69" fill="#fffde4" stroke="none"/>
      <circle cx="73" cy="55" r="3" fill="${ink}"/>
      <path d="M50 62q-13 4-4 14q9 3 13-8" fill="#50d3bd"/>
      <path d="M60 29Q57 8 45 16M63 26Q70 8 76 17" fill="none" stroke="#3297b0" stroke-width="6"/><path stroke="#f28e77" d="M63 62h5" stroke-width="5"/>`,
    bunny:`<ellipse cx="50" cy="75" rx="18" ry="15" fill="#aa8bdc"/>
      <path fill="#fff8f1" d="M29 37Q11 12 22 6Q34 1 43 31h14Q67 0 79 6Q89 14 71 37Q94 69 51 70Q6 69 29 37Z"/>
      <path d="M26 15l8 13m39-13-7 13" stroke="#ff9ba3" stroke-width="6"/>
      <path d="M35 47v5m30-5v5" stroke-width="5"/><path d="M46 54q4 7 8 0" fill="none"/>
      <path d="M27 56h5m37 0h5" stroke="#ff9b9f" stroke-width="4"/>
      <ellipse cx="32" cy="84" rx="10" ry="6" fill="#fff7ea"/><ellipse cx="68" cy="84" rx="10" ry="6" fill="#fff7ea"/>`,
    pig:`<path d="M75 67Q94 72 94 59C94 49 83 53 87 60Q91 65 97 59" fill="none" stroke-width="3.5"/>
      <g fill="#de7795"><rect x="23" y="70" width="16" height="20" rx="6"/><rect x="61" y="70" width="16" height="20" rx="6"/></g>
      <path d="M13 46Q15 18 49 18Q84 18 87 51Q92 83 50 83Q9 83 13 46Z" fill="#ffa7b6"/>
      <path d="M18 42Q5 35 9 18Q11 9 31 20L36 26M82 42Q95 33 91 18Q89 9 69 20L64 26" fill="#ffa7b6"/>
      <path d="M16 34L15 21Q21 21 27 27ZM84 34L85 21Q79 21 73 27Z" fill="#dc658a" stroke="none"/>
      <path d="M15 56Q49 92 86 56Q88 81 50 81Q16 81 15 56Z" fill="#f68ba0" stroke="none"/>
      <path d="M32 40v4m36-4v4" stroke-width="6.5"/>
      <path d="M20 52h6m48 0h6" stroke="#eb6582" stroke-width="5"/>
      <rect x="32" y="48" width="36" height="23" rx="11.5" fill="#ffced1"/>
      <path d="M43 57v5m14-5v5" stroke-width="4.7"/>
      <path d="M41 27Q47 24 52 25" fill="none" stroke="#ffe3e0" stroke-width="4"/>`
  };
  const toy=(id)=>`<g ${attrs}>${toys[id]}</g>`;
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const stripe=(x,y,w,h,c='#ffcb43')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/><path d="${repeat(Math.floor(w/18),i=>`M${x+i*18} ${y+h}l8 -${h}h8l-8 ${h}Z`)}" fill="${ink}"/>`;
  const parcel=(color)=>`<g ${attrs}><path d="M12 28l9-14h58l9 14v56H12Z" fill="${color}"/><path d="M12 28h76M42 28l2-14h12l2 14v18l-8-4-8 4Z" fill="#fff2bd"/><path d="M20 78h60" stroke="#132e39" opacity=".15" stroke-width="6"/><rect x="59" y="56" width="20" height="15" rx="3" fill="#fffcdf" stroke-width="2.5"/></g>`;
  function scene(){
    const text=(x,y,t,size=16,col=ink,weight=900)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${col}" stroke="none" font-size="${size}" font-weight="${weight}">${t}</text>`;
    const rivet=(x,y)=>`<circle cx="${x}" cy="${y}" r="3.2" fill="#fffee4" stroke="${ink}" stroke-width="1.8"/>`;
    const gate=(i,x,base,shade,top)=>`<g transform="translate(${x} 0)" class="station" id="station${i}">
      <g stroke="${ink}" stroke-width="3.7" stroke-linejoin="round">
        <rect x="-103" y="81" width="204" height="146" rx="13" fill="${shade}"/>
        <rect x="-107" y="78" width="197" height="148" rx="11" fill="${base}"/>
        <rect x="-77" y="98" width="151" height="118" rx="6" fill="#416668"/>
        <path d="M-72 119H67v96H-72Z" fill="#5d8581" stroke="none"/>
        <path d="M-73 155H70m-143 22H70m-143 20H70" fill="none" stroke="#537976" stroke-width="2.5"/>
        <path d="M-67 123v90m128-90v90" stroke="#c4dfc9" stroke-width="5"/>
        <g class="piston">
          <path d="M-24 91h48v46h-48Z" fill="#bad0bd"/><path d="M-14 105v29M10 105v29" stroke="#f1ffde" stroke-width="5"/>
          ${i===0?`<rect x="-48" y="126" width="96" height="16" rx="4" fill="#9ab4b1"/><path d="M-36 144h72v7h-72z" fill="#244b54"/>${stripe(-45,129,90,9)}`:
             `<path d="M-44 142v-14h88v14" fill="#306366"/><path d="M-44 137v23l8 6m80-29v23l-8 6" stroke="#ffdc80" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="-22" y="131" width="44" height="18" rx="4" fill="#e89354"/><path d="M-6 132H6v15H-6Z" fill="#ffeeb6" stroke-width="2"/>`}
        </g>
        <g transform="translate(-82 0)"><rect x="-8" y="28" width="20" height="28" rx="9" class="signal" fill="#ff7053"/><path d="M-3 36v5" stroke="white" stroke-linecap="round" stroke-width="3"/><rect x="-12" y="47" width="28" height="9" rx="2" fill="#415b5a"/></g>
        <rect x="-114" y="56" width="224" height="54" rx="12" fill="${shade}"/>
        <rect x="-115" y="53" width="211" height="53" rx="11" fill="${base}"/>
        <path d="M-103 58H84" stroke="${top}" stroke-width="4" stroke-linecap="round"/>
        <rect x="-76" y="65" width="139" height="30" rx="7" fill="#fff8d8" stroke-width="2.6"/>
        <path d="M-40 65v30" stroke-width="2"/>
        ${text(-58,86,'0'+(i+1),17)}${text(11,87,i?'打 包':'组 装',21)}
        ${rivet(-98,80)}${rivet(79,80)}
        <rect x="-100" y="122" width="16" height="44" rx="5" fill="#fdf4d4" stroke-width="2.5"/>
        ${repeat(3,j=>`<circle cx="-92" cy="${132+j*12}" r="3.3" stroke-width="1.4" fill="${['#f57452','#ffcc50','#45baa0'][j]}"/>`)}
        ${repeat(4,j=>`<path d="M-98 ${180+j*6}h13" stroke-linecap="round" stroke-width="2.4"/>`)}
      </g>
      <g id="work${i}"></g>
      <g class="sparks" stroke="#ffda66" fill="none" stroke-width="4" stroke-linecap="round"><path d="M-40 165l-7-8M-48 176l-10-1M35 165l8-8M46 175l8-1"/></g>
    </g>`;
    return svg('0 0 760 306',`<defs>
      <linearGradient id="wall" x2="0" y2="1"><stop stop-color="#85c8c2"/><stop offset="1" stop-color="#bde6ca"/></linearGradient>
      <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#9adedf"/><stop offset="1" stop-color="#f9f5ce"/></linearGradient>
      <pattern id="grate" width="36" height="21" patternUnits="userSpaceOnUse"><path d="M0 0H36V21H0Z" fill="none" stroke="#3c7d7b" stroke-opacity=".15" stroke-width="2"/></pattern>
      <pattern id="belt" width="30" height="24" patternUnits="userSpaceOnUse"><circle cx="14" cy="12" r="9.2" fill="#a1bcb1" stroke="${ink}" stroke-width="2.8"/><circle cx="14" cy="12" r="3" fill="${ink}"/></pattern></defs>
      <rect width="760" height="306" fill="url(#wall)"/><path d="M0 0H760V180H0Z" fill="url(#grate)"/>
      <g stroke="#3d7776" stroke-width="3.2" stroke-linejoin="round">
        <rect x="49" y="-15" width="647" height="168" rx="11" fill="#f4ebc5"/>
        <rect x="57" y="-15" width="631" height="158" rx="7" fill="url(#sky)"/>
        <path d="M58 79q0-18 17-16q6-28 32-21q7-5 15 0Q124 0 165 14q12 4 14 21q24-5 26 10h39v41M498 104q10-24 31-20q8-25 31-21q15-33 43-18q13 6 13 17q24-8 31 8q23-1 24 23" fill="#fff9da" stroke="none"/>
        <path d="M59 142v-28h23V94h35v18h66V79h47v30l38-12v15l42-16v-33h15v46h16V78h15v35l38-15v12l35-15v17h35v-25h18v27h53l37-17v14l37-15v-23h13v33h42v36" fill="#85c4b6" stroke="none"/>
        ${repeat(27,i=>`<path d="M${71+i*22} 122h9v10h-9Z" fill="#c5e7c7" stroke="none"/>`)}
        <path d="M90 0H140L58 111V43ZM178 0h15L86 142H71ZM405 0h50L348 142H298ZM472 0h15L380 142h-15ZM653 0h22L569 142h-22Z" stroke="none" fill="#fff" opacity=".28"/>
        ${repeat(6,i=>`<rect x="${144+i*90}" y="-10" width="6" height="153" fill="#f4ebc5" stroke-width="2"/>`)}
        <rect x="56" y="53" width="633" height="6" fill="#f6ecc8" stroke-width="2.1"/>
        <rect x="0" y="144" width="760" height="10" fill="#729e90"/>
        <path d="M0 183H760V291H0Z" fill="#72aaa0"/>
        <path d="M-10 92h20q19 0 19 20v63q0 18 19 18h57M729-8v95q0 17-17 17h-58q-18 0-18 15v66" stroke-width="16" fill="none"/>
        <path d="M-10 92h20q19 0 19 20v63q0 18 19 18h57M729-8v95q0 17-17 17h-58q-18 0-18 15v66" stroke-width="10" stroke="#f7d989" fill="none"/>
        <path d="M18 133h22v10H18ZM718 52h22v10h-22ZM676 93h9v22h-9Z" fill="#d4ecdd"/>
      </g>
      <g stroke="${ink}" stroke-width="3.2"><path d="M350-8v25M404-8v25"/><rect x="319" y="13" width="116" height="22" rx="8" fill="#346465"/><rect x="327" y="22" width="100" height="15" rx="7" fill="#ffed9e"/><path d="M330 29h93" stroke="#fffad9" stroke-width="5"/>
        <path d="M300 37h154l28 133H261Z" fill="#fffdd7" opacity=".15" stroke="none"/>
        <g transform="translate(318 108) scale(.87)"><circle r="29" fill="#244e50" opacity=".2" cy="3"/><circle r="27" fill="#fffbe0"/><circle r="22" fill="none" stroke="#c0cdb4" stroke-width="1.5"/>
        ${repeat(12,i=>`<path transform="rotate(${i*30})" d="M0-22v4" stroke-width="2.3"/>`)}
        <path id="hour" d="M0 0v-12" transform="rotate(90)" stroke-linecap="round" stroke-width="4.2"/><path id="minute" d="M0 0v-17" stroke="#eb5638" stroke-linecap="round"/><circle r="2.6" fill="${ink}"/></g>
        <g fill="none" stroke="#3f817b" stroke-width="5.5" stroke-linecap="round"><path d="m313 165 10 9-10 9m17-18 10 9-10 9M586 165l10 9-10 9m17-18 10 9-10 9"/></g>
        <path fill="#b5cbb5" d="M0 270h760v36H0Z"/><path stroke="#8bb2a6" d="m102 270-32 36m162-36-17 36m161-36v36m149-36 16 36m105-36 28 36M0 288h760" stroke-width="2"/>
      </g>
      ${gate(0,184,'#ffb432','#de7939','#ffe07b')}${gate(1,463,'#52c8a9','#249487','#9aeecb')}
      <g stroke="${ink}" stroke-width="3.5" fill="#558387">
        ${repeat(3,i=>`<path d="M${i*256+43} 233h18v45h-18Z"/><path fill="#315257" d="M${i*256+37} 273h30v9h-30Z"/>`)}
        <rect x="-16" y="216" width="656" height="36" rx="14" fill="#35585a"/>
        <path d="M-2 216H625" stroke="#d6ecda" stroke-width="5"/>
        <rect class="rollers" x="-10" y="222" width="640" height="24" fill="url(#belt)" stroke="none"/>
        <path d="M-8 251h638" stroke-width="4.4"/>
      </g>
      <g id="between"></g><g id="outgoing"></g>
      <g transform="translate(611 0)" id="truck">
        <ellipse cx="73" cy="280" rx="77" ry="8" fill="#3a696d" opacity=".32"/>
        <g stroke="${ink}" stroke-width="3.5" stroke-linejoin="round">
          <rect x="0" y="150" width="92" height="109" rx="8" fill="#fff5d3"/>
          <path d="M1 158q0-8 8-8h74q9 0 9 8v9H1Z" fill="#ff8157"/>
          <g stroke-width="4" stroke-linecap="round" fill="none"><path d="m16 186h18m-24 9h18m-11 9h14" stroke="#ed7646"/><path d="M40 184h31v24H40z" fill="#ffc758"/><path d="M55 185v9"/></g>
          <path d="M0 229h89v15H0Z" fill="#ff875e" stroke-width="0"/>
          <path d="M83 250v-63q0-8 8-8h21q8 0 11 9l12 32 8 7v31H83Z" fill="#f5754e"/>
          <path d="M92 189h21l10 28H92Z" fill="#9adddd"/><path d="M99 191h10l-15 21v-10Z" fill="#fcffec" stroke="none"/>
          <path d="M94 229h10" stroke-linecap="round"/><path d="M135 228h8v12h-8Z" fill="#fff2a3"/>
          <rect x="-5" y="248" width="151" height="12" rx="5" fill="#4f7577"/>
          ${[21,112].map(x=>`<circle cx="${x}" cy="262" r="17" fill="#284c52"/><circle cx="${x}" cy="262" r="8.3" fill="#d6e5d1"/>`).join('')}
        </g>
      </g>
      <g stroke="${ink}" stroke-width="3" fill="#fffcdf">
        <rect x="67" y="245" width="211" height="47" rx="10"/><rect x="346" y="245" width="211" height="47" rx="10"/>
        ${rivet(80,268)}${rivet(265,268)}${rivet(359,268)}${rivet(544,268)}
        <g font-size="19" font-weight="800" text-anchor="middle" fill="${ink}" stroke="none"><text id="status0" x="172" y="275">等待开工</text><text id="status1" x="452" y="275">等待开工</text></g>
      </g>
      <g ${attrs} transform="translate(-14 155) scale(.62)">${parcel('#e7b570')}</g>`,'factory');
  }
  return {svg,icon,cat,toy,scene,parcel,ink};
})();
if (typeof module !== 'undefined' && module.exports) module.exports=Art;
