export const THEMES=[
 {at:0,colors:[0xf4f1dd,0xe5eef0],ink:0xa5bdc4},
 {at:3,colors:[0xfff0cb,0xf1d49b],ink:0xc2a361},
 {at:9,colors:[0xf4e7ef,0xd7c8e4],ink:0xa692be},
 {at:15,colors:[0xe6f2df,0xc6dfce],ink:0x87ae93},
 {at:21,colors:[0xe1eff7,0xbdd7e7],ink:0x7fa8be},
 {at:27,colors:[0xf6e2d5,0xe3b8a2],ink:0xb5826b},
 {at:33,colors:[0xe9e5fa,0xbcbce1],ink:0x8c89b9}
];
export const earnedThemes=n=>THEMES.filter(t=>t.at<=n).length;
export const roomProgress=(n,r)=>Math.min(6,Math.max(0,n-r*6));
export const nextMilestone=n=>n>=36?null:Math.floor(n/3)*3+3;
