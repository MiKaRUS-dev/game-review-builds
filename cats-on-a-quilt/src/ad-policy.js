// Tunable launch hypothesis, not a platform rule or measured revenue optimum.
export const AD_POLICY={activeMs:120000,rounds:2};
export class AdPacing {
 constructor(now=()=>performance.now(),policy=AD_POLICY){this.now=now;this.policy=policy;this.active=false;this.at=now();this.elapsed=0;this.rounds=0;this.run=0;this.completed=-1;this.continued=-1;}
 tick(){const at=this.now();if(this.active)this.elapsed+=Math.max(0,at-this.at);this.at=at;}
 setActive(on){this.tick();this.active=on;}
 startRound(){this.run++;}
 complete(){if(this.completed===this.run)return;this.tick();this.completed=this.run;this.rounds++;}
 interaction(){this.tick();this.elapsed=0;this.rounds=0;}
 transition(){this.tick();if(this.completed!==this.run||this.continued===this.run)return false;this.continued=this.run;return this.elapsed>=this.policy.activeMs&&this.rounds>=this.policy.rounds;}
}
