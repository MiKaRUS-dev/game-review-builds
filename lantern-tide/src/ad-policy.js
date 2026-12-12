// Tunable launch hypothesis, not a platform frequency rule or revenue optimum.
export function createAdPolicy({now=()=>performance.now(), activeMs=120000, rounds=2}={}) {
  let active=false,last=now(),elapsed=0,completed=0;
  function sample(){const time=now();if(active)elapsed+=Math.max(0,time-last);last=time;}
  return {
    activity(value){sample();active=Boolean(value);},
    complete(){sample();completed++;},
    interaction(){sample();elapsed=0;completed=0;},
    eligible(){sample();return elapsed>=activeMs&&completed>=rounds;},
  };
}
