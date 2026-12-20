// Baut das Frontend, falls frontend/dist fehlt (der Rauchtest selbst baut sonst nicht).
import { existsSync } from 'node:fs';
import { execSync } from 'node:child_process';
const root = new URL('..', import.meta.url);
if (!existsSync(new URL('dist/index.html', root))) {
  console.log('frontend/dist fehlt, baue ...');
  execSync('npm run build', { cwd: root, stdio: 'inherit' });
}
