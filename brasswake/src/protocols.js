// Earned starting approaches, never a new currency or a mutation of an active raid.
export const PROTOCOLS={
 none:{perk:null,name:{ru:'Без специализации',en:'No specialization'},hint:{ru:'Начать без дополнительного усиления.',en:'Start without an extra upgrade.'}},
 fire:{perk:'embercraft',name:{ru:'Зажигательный комплект',en:'Incendiary kit'},hint:{ru:'Начать с Пиротехника I. Открывается после первого завершённого рейда, в том числе неудачного.',en:'Start with Pyrotechnician I. Unlocks after the first ended raid, including a loss.'}},
 mobility:{perk:'slipstream',name:{ru:'Маневровый комплект',en:'Maneuver kit'},hint:{ru:'Начать с Попутного ветра I. Требует зачистить 3 этапа за всё время.',en:'Start with Slipstream I. Clear 3 stages across all raids to unlock.'}},
 crew:{perk:'tactics',name:{ru:'Командный комплект',en:'Command kit'},hint:{ru:'Начать с Тактика I. Требует спасти союзника и взять спутника на старт.',en:'Start with Tactician I. Rescue a companion and bring one at departure.'}},
 precision:{perk:'deadeye',name:{ru:'Комплект наводчика',en:'Gunner kit'},hint:{ru:'Начать с Первого выстрела I. Требует победить босса; для стрелкового оружия.',en:'Start with Opening shot I. Defeat a boss to unlock; ranged weapons only.'}}
};
export function protocolAvailable(p,id,starter){
 if(!Object.hasOwn(PROTOCOLS,id))return false;
 return id==='none'||id==='fire'&&(p.runs||0)>0||id==='mobility'&&(p.campaign?.stats?.floors||0)>=3||id==='crew'&&(p.campaign?.stats?.rescues||0)>0&&(starter===undefined||starter!=='none')||id==='precision'&&(p.campaign?.stats?.bosses||0)>0&&!['sabre','pike'].includes(p.weapon);
}
export function applyProtocol(s,p){
 const id=p.protocol||'none';s.expedition.protocol=protocolAvailable(p,id,s.allies[0]?.role||'none')?id:'none';
 const perk=PROTOCOLS[s.expedition.protocol].perk;if(perk)s.progress.upgrades[perk]=1;
}
