const fs = require('node:fs');
const config = JSON.parse(fs.readFileSync('lab.json','utf8'));
const log = fs.readFileSync('build/simulation.log','utf8');
if (!log.includes('CHECK_OK')) throw new Error('Self-checking testbench did not complete.');
const rows = log.split(/\r?\n/).filter(line => line.startsWith('ROW ')).map(line => line.trim().slice(4).split(/\s+/));
if (rows.length !== config.sampleCount || rows.some(row => row.length !== config.columns.length))
  throw new Error('Unexpected sample dimensions in simulation output.');
const revision = process.env.GITHUB_SHA || 'local';
fs.cpSync('site','dist',{recursive:true});
fs.writeFileSync('dist/index.html',fs.readFileSync('site/index.html','utf8').replace('__REVISION__',revision));
fs.writeFileSync('dist/samples.json',JSON.stringify({revision,columns:config.columns,rows},null,2));
fs.writeFileSync('build/samples.csv',[config.columns,...rows].map(row=>row.map(cell=>'"'+String(cell).replaceAll('"','""')+'"').join(',')).join('\n')+'\n');
console.log(rows.length+' Icarus sample rows packaged for '+config.title);
