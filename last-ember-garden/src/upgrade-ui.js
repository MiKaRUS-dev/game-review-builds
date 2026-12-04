// Values are supplied by the combat model, never recalculated by the interface.
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function upgradeStats(choice){
 if(!choice.stats?.length)return '';
 return `<span class="upgrade-stats" aria-label="Изменения характеристик">${choice.stats.map(stat=>`<span class="upgrade-stat"><span class="stat-label">${escape(stat.label)}</span><span class="stat-values"><span class="stat-before">${escape(stat.before)}</span><span class="stat-arrow" aria-label="станет">→</span><span class="stat-after">${escape(stat.after)}</span></span></span>`).join('')}</span>${choice.statsNote?`<span class="stats-note">${escape(choice.statsNote)}</span>`:''}`;
}
