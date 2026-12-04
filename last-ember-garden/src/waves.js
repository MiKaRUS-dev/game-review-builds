// Minute-by-minute population targets, with a pressure pulse and recovery window.
// Timed targets never read player HP or upgrades: stronger builds clear more enemies.
export const WAVE_PROFILES=[
 {minimum:12,cap:36,interval:1.4,batch:4,kinds:['beetle','beetle','beetle','runner']},
 {minimum:18,cap:42,interval:1.25,batch:5,kinds:['beetle','beetle','beetle','beetle','runner','runner','bat']},
 {minimum:24,cap:50,interval:1.2,batch:5,kinds:['beetle','beetle','beetle','beetle','runner','runner','bat','shaman']},
 {minimum:30,cap:56,interval:1.15,batch:6,kinds:['beetle','beetle','beetle','beetle','beetle','runner','runner','bat','bat','brute']},
 {minimum:34,cap:60,interval:1.1,batch:6,kinds:['beetle','beetle','beetle','beetle','runner','runner','spider','bat','shaman']},
 {minimum:40,cap:64,interval:1,batch:7,kinds:['beetle','beetle','beetle','beetle','beetle','runner','runner','brute','bat','bat']},
 {minimum:42,cap:68,interval:1,batch:7,kinds:['beetle','beetle','beetle','beetle','runner','runner','wisp','spider','bat','bat']},
 {minimum:46,cap:72,interval:.95,batch:8,kinds:['beetle','beetle','beetle','beetle','runner','runner','brute','spider','bat','bat']},
 {minimum:50,cap:76,interval:.9,batch:8,kinds:['beetle','beetle','beetle','beetle','runner','runner','wisp','bat','bat','brute']},
 {minimum:54,cap:80,interval:.85,batch:9,kinds:['beetle','beetle','beetle','runner','runner','runner','wisp','spider','brute','bat']}
];
export function wavePressure(time,difficulty=0){
 const minute=Math.min(9,Math.floor(time/60)),profile=WAVE_PROFILES[minute],second=time%60;
 const phase=second<15?'build':second<42?'surge':'recover';
 const minimum=Math.ceil(profile.minimum*(phase==='surge'?1.2:phase==='recover'?.65:1));
 return {...profile,minute,phase,minimum,interval:profile.interval*(phase==='recover'?1.4:1)/(1+difficulty*.08),trickle:minute<5?1:2};
}
export const experienceForLevel=level=>10+4*(level-1)+Math.floor(.35*(level-1)**2);
