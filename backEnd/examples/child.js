import { spawn } from 'node:child_process';
const child = spawn(process.execPath,['--version'],{stdio:'inherit'});
child.on('exit',code => console.log('Child exit code:',code));
