import fs from 'node:fs';
import path from 'node:path';

type EnvConfig = {
    username: string;
    password: string;
    url: string;
};

const resourcesDir = path.resolve(process.cwd(), 'resources');
const envPath = path.join(resourcesDir, 'env.json');
const githubEnvPath = path.join(resourcesDir, 'env.github.json');

const selectedPath = fs.existsSync(envPath) ? envPath : githubEnvPath;
const env: EnvConfig = JSON.parse(fs.readFileSync(selectedPath, 'utf-8'));

export default env;
