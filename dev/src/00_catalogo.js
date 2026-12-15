// Capítulos fijos de laboratorio. Cada publicación congela su propia ficha.
let mc8Catalog = {
    'CTR-01': {id: 'CTR-01', chapter: 1, hours: 1, kind: 'carrera', auto: true, winners: 3, cc: 6000, pg: 5},
    'CTR-12': {id: 'CTR-12', chapter: 1, hours: 24, kind: 'global', target: 'minecraft:zombie',
        goal: 200, min: 10, cap: 40, ccPerKill: 200, killsPerPg: 10, limit: 2},
    'CTR-21': {id: 'CTR-21', chapter: 1, hours: 2, target: 'create:cogwheel', goal: 64, cc: 4000, pg: 3},
    'CTR-52': {id: 'CTR-52', chapter: 1, hours: 120, kind: 'obra', cc: 65000, pg: 16,
        reserve: 20000, percentages: [20, 35, 30, 15]},
    'MAG-I-04': {id: 'MAG-I-04', chapter: 1, goal: 20, distinct: 3, cc: 4560, pg: 5},
    'CTR-15': {id: 'CTR-15', chapter: 3, hours: 24, target: 'minecraft:wither',
        cc: 15000, pg: 10, fraction: 0.15, radius: 64, revision: 'F4-D04-v0.1/P02-dev1'}
}
