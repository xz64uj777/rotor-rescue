// Run: node apply-bell206-name.mjs
import fs from 'fs';
let t = fs.readFileSync('app.js', 'utf8');
if (t.includes("'Bell 206 JetRanger'")) {
  console.log('already renamed');
  process.exit(0);
}
if (!t.includes("'Falcon H1'")) throw new Error('Falcon H1 not found');
t = t.replace("'Falcon H1'", "'Bell 206 JetRanger'");
// hangar / advice strings if any
t = t.replace(/Falcon H1/g, 'Bell 206 JetRanger');
fs.writeFileSync('app.js', t);
console.log('Renamed Falcon H1 -> Bell 206 JetRanger in app.js');
