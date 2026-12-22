const { spawn } = require('child_process');
const n = Number(process.argv[2]);
const kids = [];
for (let i = 0; i < n; i++) kids.push(spawn(process.execPath, ['-e', 'const end=Date.now()+600000;while(Date.now()<end){}'], { stdio: 'ignore' }));
const h = spawn(process.execPath, process.argv.slice(3), { stdio: 'inherit' });
h.on('exit', () => { for (const k of kids) k.kill(); });
