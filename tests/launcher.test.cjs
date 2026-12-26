'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const guide = require('../Quellcode/Update.js');
const nodes = require('../Quellcode/nodes.json');
const js = fs.readFileSync(require.resolve('../Quellcode/Update.js'), 'utf8');
assert.deepEqual(JSON.parse(js.match(/var NODES=(\[.*\]);/)[1]), nodes);
const profiles = ['assa','combat','sub'];
const names = ['Assassination','Combat','Subtlety'];
const skills = {hemo:52,cold:11,ghost:48,boot:53,mark:54,mutilate:17,prep:51,
    premed:45,flurry:33,rush:36,riposte:26,venom:14,ambush:42};

// Fill early rows first to make legal, synthetic test builds without live requests.
function sample(spec, variant) {
    const points = [0,0,0];
    points[spec] = 31 + variant;
    points[(spec+1)%3] = 20 - variant;
    const left = points.slice(), groups = ['','',''];
    const ranks = nodes.map(([tree,,max]) => {
        const value = Math.min(max, left[tree-1]);
        left[tree-1] -= value;
        groups[tree-1] += value;
        return value;
    });
    const code = groups.join('-');
    assert.deepEqual(guide.validate(code, spec), points);
    const entries = Object.entries(skills).filter(([,n]) => ranks[n-1])
        .map(([key,n]) => key + '=' + ranks[n-1] + ',').join('');
    const row = ' {profile="' + profiles[spec] + '", tier="A", main=' + (variant===0)
        + ', assa=' + points[0] + ', combat=' + points[1] + ', sub=' + points[2]
        + ', dps=1234, calc="vkndmh' + code + '", skills={' + entries + '}},';
    const html = '<h2>Recommended ' + names[spec] + ' build ' + points.join(' / ')
        + '</h2><a href="https://www.wowhead.com/forever/de/talent-calc/rogue/vkndmh'
        + code + '/">Guide</a>';
    return {code,row,html};
}
const builds = [0,1,2].flatMap(spec => [sample(spec,0), sample(spec,1)]);
const best = builds.filter((_,i) => i%2===0);
const html = best.map(b => b.html).join('');
const pve = guide.parse(html);
assert.deepEqual(pve, best.map(b => b.code));
assert.match(guide.payload(pve,'26.12.2026'), /^-- SaiqoPvP PvEData v1/);
assert.throws(() => guide.parse(html.replace('31 / 20', '30 / 20')));
assert.throws(() => guide.parse(best[0].html));
assert.throws(() => guide.validate('9-0-0',0));
const pvp = ['-- SaiqoPvP GuideData v1','local _, A = ...','if not A.rogue then return end',
    'A.guideDate="26.12.2026"','A.guideData={', ...builds.map(b=>b.row),'}',''].join('\n');
assert.deepEqual(guide.pvpBuilds(pvp), builds.map(b=>b.code));
assert.throws(() => guide.pvpBuilds(pvp.replace(builds[1].row,builds[0].row)));
assert.throws(() => guide.pvpBuilds(pvp.replace('main=true','main=false')));
assert.throws(() => guide.pvpBuilds(pvp.replace('assa=31','assa=30')));
assert.throws(() => guide.pvpBuilds(pvp.replace('skills={','skills={cold=9,')));
assert.throws(() => guide.pvpBuilds(pvp+'print(1)'));
console.log('Passed offline checks for six PvP and three PvE builds and invalid inputs.');
