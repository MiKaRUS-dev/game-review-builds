// Original generated illustrations. Runtime crops whole atlases without modifying the art.
const PORTRAITS = Object.freeze({hero:0,rally:0,breaker:1,veil:2,anchor:3,blast:4,guard:5,medic:6,warden:7});
export const WEAPON_ART_IDS=Object.freeze(['standard','scatter','arc','repeater','rifle','sabre','pike','tesla','mortar','frost']);
export function atlasArt(file,index,columns,rows,className){
 const x=(index%columns)*100/(columns-1),y=Math.floor(index/columns)*100/(rows-1);
 return '<span class="'+className+'" aria-hidden="true" style="background-image:url(&quot;assets/ui-v33/'+file+'&quot;);background-size:'+columns*100+'% '+rows*100+'%;background-position:'+x+'% '+y+'%;background-repeat:no-repeat"></span>';
}
export function portrait(role='hero'){
 const key=Object.hasOwn(PORTRAITS,role)?role:'hero';
 if(key==='hero'||key==='rally')return '<span class="portrait portrait-'+key+' portrait-generated portrait-signal" aria-hidden="true" style="background-image:url(assets/ui-v35/signal-captain.png);background-size:cover;background-position:center"></span>';
 return atlasArt('crew.png',PORTRAITS[key],4,2,'portrait portrait-'+key+' portrait-generated');
}
export function weaponArt(id='standard',extra=''){
 const index=Math.max(0,WEAPON_ART_IDS.indexOf(id));
 return atlasArt('weapons.png',index,5,2,'art-seal weapon-art generated-art '+extra);
}

const glyphs={
 guard:'<path d="M30 6 49 13v18Q45 44 30 54 15 44 11 31V13Z"/><path d="M30 15v28M20 28h20"/>',
 blast:'<path d="m30 5 5 14 13-7-7 13 14 5-14 5 7 13-13-7-5 14-5-14-13 7 7-13-14-5 14-5-7-13 13 7Z"/>',
 pierce:'<path d="M14 42 46 10m-2 12 2-12-12 2M17 18l5 5m6 6 5 5m6 6 5 5"/><path d="m11 25 5-5 9 9-5 5Z" fill="currentColor"/>',
 ricochet:'<path d="M8 44 27 25 43 34 48 11m-7 6 7-6 4 8M8 13l11 11M34 43l9 9"/><circle cx="27" cy="25" r="4"/>',
 orbit:'<ellipse cx="30" cy="30" rx="24" ry="11" transform="rotate(-30 30 30)"/><path d="m30 14 5 11 11 5-11 5-5 11-5-11-11-5 11-5Z" fill="currentColor"/><path d="m8 37 3-10 6 8Z" fill="currentColor"/>',
 teamwork:'<path d="m30 8 4 8 9 2-7 6 1 9-7-4-7 4 1-9-7-6 9-2Z"/><path d="m8 35 9 17 13-12 13 12 9-17M8 35l10 4m34-4-10 4"/>',
 demolition:'<path d="m30 5 5 14 13-7-7 13 14 5-14 5 7 13-13-7-5 14-5-14-13 7 7-13-14-5 14-5-7-13 13 7Z"/><circle cx="30" cy="30" r="7" fill="currentColor"/>',
 powder:'<path d="M17 20h26v29H17ZM21 13h18v7H21ZM25 6h10v7H25Z"/><path d="m30 26 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" fill="currentColor"/>',
 fieldheal:'<path d="M24 8h12v16h16v12H36v16H24V36H8V24h16Z"/><path d="m17 43-8 3m34-29 8-3M10 14l7 3m26 26 7 3"/>',
 magnet:'<path d="M13 9v25a17 17 0 0 0 34 0V9H36v25a6 6 0 0 1-12 0V9ZM13 18h11m12 0h11"/><path d="m6 25-4 4m52-4 4 4M25 26l5-5 5 5-5 5Z" fill="currentColor"/>',
 storm:'<path d="m35 5-22 29h15l-4 21 23-31H32Z" fill="currentColor"/><path d="M15 9 7 20m38 22 8-11"/>',
 compass:'<circle cx="30" cy="30" r="22"/><path d="m30 8 6 16 16 6-16 6-6 16-6-16-16-6 16-6Z"/><path d="m30 14 5 11-5 5-5-5Z" fill="currentColor"/>',
 cargo:'<path d="m9 20 21-10 21 10v28H9ZM9 20h42M21 15v33m18-33v33M9 28h42"/>',
 intel:'<path d="M17 9h31v39H17Z"/><path d="M13 17H8v35h33v-4M24 18h17m-17 8h17m-17 8h11"/><circle cx="39" cy="40" r="5"/>',
 pause:'<path d="M20 13h6v34h-6ZM35 13h6v34h-6Z" fill="currentColor"/>',
 sound:'<path d="M11 24h10l12-11v34L21 36H11ZM40 21q12 9 0 18m6-25q19 16 0 32"/>',
 muted:'<path d="M11 24h10l12-11v34L21 36H11ZM42 24l12 12m0-12L42 36"/>',
 flag:'<path d="M17 52V9m0 1 30 2-6 10 6 10-30-2"/><path d="M11 52h13"/>',
 wing:'<path d="m5 30 22 5 3-7 3 7 22-5-7 11-13 3-5 10-5-10-13-3Z"/><circle cx="30" cy="17" r="7"/>',
 carbine:'<path d="m8 43 9-10 7 5-10 11ZM19 30 43 9l7 7-23 21ZM35 16l10 10M25 35l6 9 6-6-5-8M40 9l5-5 9 9-5 5"/>',
 boots:'<path d="M16 8h14v25l17 8v10H12V33h4ZM16 16h14m-14 8h14M12 44h35"/>',
 bandage:'<path d="m18 7 12 8 12-8 9 17-9 5v23H18V29l-9-5ZM30 15v37M22 30h16m-16 8h16"/>',
 capacitor:'<path d="M18 12h24v37H18Zm-5 7h34M13 27h34M13 37h34M24 6h12v6M24 49v6h12v-6"/><path d="m32 16-8 15h9l-5 13 12-18h-9Z" fill="currentColor"/>',
 lens:'<circle cx="29" cy="28" r="17"/><circle cx="29" cy="28" r="10"/><path d="m42 40 10 12M29 15v26M16 28h26"/>',
 scatter:'<path d="m9 45 25-24 8 8-25 24ZM30 24 46 8l4 4-16 16m2 2L52 14l4 4-16 16M10 39l10 10"/>',
 arc:'<path d="m10 45 12-12 8 8-12 12ZM22 33 39 16l6 6-17 17M35 9l9-5-4 11h12L39 32l4-12H32Z"/>'
};
export function seal(id,extra=''){
 id=({embercraft:'powder',searing:'blast',wildfire:'demolition',tactics:'teamwork',targetmark:'compass',broadside:'carbine',slipstream:'wing',skirmisher:'pierce',mirror:'guard',deadeye:'compass',steady:'carbine',killzone:'pierce'})[id]||id;
 return `<span class="art-seal ${extra}" aria-hidden="true"><svg viewBox="0 0 60 60" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${glyphs[id]||glyphs.compass}</svg></span>`;
}

export function flagshipArt(){return `<svg class="flagship-art" viewBox="0 0 600 470" aria-hidden="true"><defs><linearGradient id="shipSail" x2="1" y2="1"><stop stop-color="#f6dfac"/><stop offset=".58" stop-color="#d4b67a"/><stop offset="1" stop-color="#8c6e46"/></linearGradient><linearGradient id="shipHull" x2="0" y2="1"><stop stop-color="#986a40"/><stop offset="1" stop-color="#322c2a"/></linearGradient><radialGradient id="shipHalo"><stop stop-color="#e3bd72" stop-opacity=".2"/><stop offset="1" stop-color="#e3bd72" stop-opacity="0"/></radialGradient></defs><circle cx="315" cy="226" r="220" fill="url(#shipHalo)"/><g fill="none" stroke="#d2ac64" stroke-opacity=".25"><circle cx="315" cy="226" r="180"/><circle cx="315" cy="226" r="168"/><path d="M315 22v39m0 330v39M112 226h39m330 0h39M175 86l26 26m228 228 26 26M175 366l26-26M429 112l26-26"/>${Array.from({length:36},(_,i)=>`<path d="M315 49v${i%3===0?13:6}" transform="rotate(${i*10} 315 226)"/>`).join('')}</g><g fill="#c2a278" opacity=".11"><path d="M45 315q35-36 72-13 30-40 65-9 55-10 80 25H45Z"/><path d="M368 137q20-30 49-10 29-42 61-10 26-8 44 22H368Z"/><path d="M346 358q26-29 56-10 37-44 70-7 35-8 68 28H346Z"/></g><g class="illustrated-ship"><path d="m90 281 230 92 183-93-223-58Z" fill="#1a292e" opacity=".5"/><path d="m85 261 231 65 191-78-15 38-174 75-191-59Z" fill="url(#shipHull)" stroke="#c7a263" stroke-width="2"/><path d="m85 261 193-58 229 45-191 78Z" fill="#b48a50" stroke="#e4c78b" stroke-width="2"/><path d="m109 259 168-48 202 39-164 66Z" fill="#7d5739"/><g fill="none" stroke="#c49d65" stroke-width="2"><path d="m143 251 205 54m-173-63 202 51m-167-61 201 49m-166-58 200 46M107 273l209 67 181-77m-360 20 6 19m29-10 5 21m31-10 4 22m31-10 3 21m31-10 1 22m51-14v-22m35 8v-23m34 7v-23m32 7v-22"/></g><path d="m159 305-25 13 37 16 29-14m209-17 29 10 35-15-25-12" fill="#3b4e4c" stroke="#c7a263" stroke-width="3"/><g fill="#d5b16c" stroke="#302e29" stroke-width="3"><ellipse cx="167" cy="326" rx="20" ry="9"/><ellipse cx="437" cy="303" rx="20" ry="8"/></g><g stroke="#b9a079" fill="none" stroke-width="2"><path d="m160 326 13 37m-25-18 37-3M431 304l13 29m-26-9 38-4"/></g><path d="M275 99v176M393 157v115M171 151v112" stroke="#3c3025" stroke-width="7"/><path d="M275 99v176M393 157v115M171 151v112" stroke="#c49a54" stroke-width="2"/><path d="M275 108 154 143 184 237 275 210Z" fill="url(#shipSail)" stroke="#e1c28b" stroke-width="2"/><path d="M275 108q-65 38-67 74t67 28M245 116q-60 56-32 104M181 137q-17 50 3 100" stroke="#947543" fill="none" opacity=".65"/><path d="M281 115 370 151 344 228 281 210Z" fill="#d8c38f" stroke="#efd8a1" stroke-width="2"/><path d="M281 115q61 47 63 113M303 124q45 51 23 97" fill="none" stroke="#8f754d" opacity=".5"/><path d="m393 165-65 20 16 57 49-12Z" fill="url(#shipSail)" stroke="#e0bd7d" stroke-width="2"/><path d="M171 159 124 174 137 217 171 208Z" fill="url(#shipSail)" stroke="#d9bb7f" stroke-width="2"/><path d="M275 84v28m-4-29 68 12-22 12-42-7" fill="#9b4e39" stroke="#d29a5c" stroke-width="2"/><path d="m393 147 37 6-12 9-25-5m-222-16 33 4-12 9-21-5" fill="#b66b46"/><path d="m275 104-158 172m118-148 79 197m79-163 82 96M171 158l-49 113" fill="none" stroke="#d5c08c" stroke-width="1.4" opacity=".65"/><path d="m267 245 29-7 28 9-29 10Z" fill="#d4ad68"/><path d="m267 245 28 12v22l-28-10Zm28 12 29-10v20l-29 12" fill="#4c625d" stroke="#cfaa66"/><path d="m310 289 26-11 16 4-25 12Z" fill="#302e29"/><path d="m338 280 24-9 9 4-26 11Z" fill="#d2a85f"/><path d="m465 253 19-9 17 3-20 9Zm-58 25 19-9 17 3-20 9Z" fill="#37362f"/><path d="m100 264 21-8m185 76 11 17 11-21" fill="none" stroke="#edcf8d" stroke-width="3"/></g><g fill="none" stroke="#b98f4e" stroke-opacity=".65"><path d="m315 402-9 13 9-3 9 3Zm0-366-9-13 9 3 9-3ZM120 226l-13-9 3 9-3 9Zm390 0 13-9-3 9 3 9"/></g></svg>`;}
