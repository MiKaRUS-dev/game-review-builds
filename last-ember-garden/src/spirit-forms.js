const ORIGINAL=new Set(['guard','salamander','fox','owl']);
export const spiritForm=level=>level>=5?'master':level>=3?'awakened':'young';
export const spiritSheet=(role,level)=>`${ORIGINAL.has(role)?'allies':'new-allies'}-${spiritForm(level)==='master'?'motion':spiritForm(level)}`;
export const spiritPortraitKey=(role,level=5)=>`${role}:${spiritForm(level)}`;
export const spiritScale=level=>[.82,.88,.93,.97,1][Math.max(0,Math.min(4,(level||1)-1))];
export const SPIRIT_ROWS={guard:0,salamander:1,fox:2,owl:3,hare:0,boar:1,moth:2,serpent:3};
