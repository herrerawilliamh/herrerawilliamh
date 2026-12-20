// Reúne los datos públicos del perfil en GitHub y los guarda en assets/datos.json.
// Lo ejecuta la acción .github/workflows/perfil.yml una vez al día.
//
//   GITHUB_TOKEN=<token> node tools/datos.mjs [--usuario herrerawilliamh]
//
// Solo lee datos públicos: repositorios públicos propios (sin bifurcaciones), estrellas,
// seguidores, lenguajes y el calendario de contribuciones. Las contribuciones privadas
// cuentan solo si el perfil tiene activada la opción "Private contributions".
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DESTACADOS } from './config.mjs';

const AQUI = join(dirname(fileURLToPath(import.meta.url)), '..');
const i = process.argv.indexOf('--usuario');
const USUARIO = i > 0 ? process.argv[i + 1] : 'herrerawilliamh';
const TOKEN = process.env.GITHUB_TOKEN;
if (!TOKEN) { console.error('Falta GITHUB_TOKEN'); process.exit(1); }
const H = { Authorization: `Bearer ${TOKEN}`, Accept: 'application/vnd.github+json', 'User-Agent': 'perfil-willedtech' };

async function rest(ruta) {
  const res = await fetch(`https://api.github.com${ruta}`, { headers: H });
  if (!res.ok) throw new Error(`${ruta}: HTTP ${res.status}`);
  return res.json();
}
async function paginas(ruta) {
  const todo = [];
  for (let p = 1; ; p++) {
    const lote = await rest(`${ruta}${ruta.includes('?') ? '&' : '?'}per_page=100&page=${p}`);
    todo.push(...lote);
    if (lote.length < 100) return todo;
  }
}

const usuario = await rest(`/users/${USUARIO}`);
const repos = (await paginas(`/users/${USUARIO}/repos?type=owner`)).filter((r) => !r.fork && !r.private);

// Lenguajes: bytes por lenguaje en los repos públicos propios con actividad en los dos últimos años.
const corte = Date.now() - 2 * 365 * 864e5;
const bytes = {};
for (const r of repos.filter((r) => Date.parse(r.pushed_at) > corte && !r.archived)) {
  for (const [l, b] of Object.entries(await rest(`/repos/${r.full_name}/languages`))) bytes[l] = (bytes[l] ?? 0) + b;
}
const total = Object.values(bytes).reduce((a, b) => a + b, 0) || 1;
const ordenados = Object.entries(bytes).sort((a, b) => b[1] - a[1]);
const lenguajes = ordenados.slice(0, 5).map(([nombre, b]) => ({ nombre, pct: (100 * b) / total }));
const resto = ordenados.slice(5).reduce((a, [, b]) => a + b, 0);
if (resto) lenguajes.push({ nombre: 'Otros', pct: (100 * resto) / total });

// Calendario de contribuciones del último año (GraphQL).
const consulta = `query($u:String!){user(login:$u){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}`;
const gql = await fetch('https://api.github.com/graphql', { method: 'POST', headers: H, body: JSON.stringify({ query: consulta, variables: { u: USUARIO } }) }).then((r) => r.json());
if (gql.errors) throw new Error('GraphQL: ' + JSON.stringify(gql.errors));
const cal = gql.data.user.contributionsCollection.contributionCalendar;

// Proyectos destacados: estrellas, bifurcaciones y lenguaje principal.
const destacados = [];
for (const d of DESTACADOS) {
  try {
    const r = await rest(`/repos/${d.repo}`);
    destacados.push({ repo: d.repo, estrellas: r.stargazers_count, bifurcaciones: r.forks_count, lenguaje: r.language });
  } catch (e) { console.warn(`Sin datos de ${d.repo}: ${e.message}`); }
}

const datos = {
  usuario: USUARIO,
  actualizado: new Date().toISOString().slice(0, 10),
  seguidores: usuario.followers,
  repos: repos.length,
  estrellas: repos.reduce((a, r) => a + r.stargazers_count, 0),
  contribuciones: cal.totalContributions,
  semanas: cal.weeks.map((w) => w.contributionDays.map((d) => [d.date, d.contributionCount])),
  lenguajes,
  destacados,
};
mkdirSync(join(AQUI, 'assets'), { recursive: true });
writeFileSync(join(AQUI, 'assets/datos.json'), JSON.stringify(datos, null, 1) + '\n');
console.log(`datos.json · ${datos.repos} repos · ${datos.estrellas} estrellas · ${datos.contribuciones} contribuciones`);
