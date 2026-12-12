import { c as e, l as t, s as n } from './vendor-BQReJcZM.js';
import { f as r, p as i } from './index-tCJX2I7T.js';
import { t as a } from './players.contract-D0_zSgOt.js';
var o = [
    {
      id: `usr-player-1`,
      email: `amadou.ouedraogo@fasohoops.bf`,
      fullName: `Amadou Ouédraogo`,
      role: `PLAYER`,
      validationStatus: `APPROVED`,
    },
    {
      id: `usr-club-pending`,
      email: `contact@asfb-basket.bf`,
      fullName: `ASFB Bobo-Dioulasso`,
      role: `CLUB`,
      validationStatus: `PENDING`,
    },
    {
      id: `usr-admin-1`,
      email: `admin@febba.bf`,
      fullName: `Direction Technique FEBBA`,
      role: `ADMIN`,
      validationStatus: `APPROVED`,
    },
  ],
  s = [
    {
      id: `plr-1`,
      fullName: `Koné Traoré`,
      position: `POWER_FORWARD`,
      level: `PRO`,
      heightCm: 201,
      age: 18,
      city: `Ouagadougou`,
      clubName: `AS Douanes`,
      febbaLicensed: !0,
      contactVisible: !0,
      avatarUrl: null,
      pts: 19.4,
      reb: 8.2,
      ast: 2.1,
      weightKg: 92,
      nationality: `Burkinabè`,
      licenseNumber: `BF-2026-0142`,
      bio: `Ailier fort polyvalent, dominant au rebond et efficace en transition.`,
      videoUrl: `https://www.youtube.com/watch?v=dQw4w9WgXcQ`,
      contactEmail: `kone.traore@fasohoops.bf`,
      contactPhone: `+22670112233`,
    },
    {
      id: `plr-2`,
      fullName: `Moussa Diallo`,
      position: `SHOOTING_GUARD`,
      level: `AVANCE`,
      heightCm: 188,
      age: 17,
      city: `Koudougou`,
      clubName: `JS Koudougou`,
      febbaLicensed: !0,
      contactVisible: !1,
      avatarUrl: null,
      pts: 21.3,
      reb: 5.6,
      ast: 6.1,
      weightKg: 76,
      nationality: `Burkinabè`,
      licenseNumber: `BF-2026-0891`,
      bio: `Jeune arrière U18 avec une excellente adresse extérieure et une grande vision de jeu.`,
      videoUrl: null,
    },
    {
      id: `plr-3`,
      fullName: `Salif Kaboré`,
      position: `CENTER`,
      level: `SEMI_PRO`,
      heightCm: 210,
      age: 20,
      city: `Bobo-Dioulasso`,
      clubName: `Étoile Filante`,
      febbaLicensed: !0,
      contactVisible: !0,
      avatarUrl: null,
      pts: 16.8,
      reb: 11.4,
      ast: 1.8,
      weightKg: 104,
      nationality: `Burkinabè`,
      licenseNumber: `BF-2026-0309`,
      bio: `Pivot protecteur de cercle, solide défensivement et mobile sur pick-and-roll.`,
      videoUrl: null,
      contactEmail: `salif.kabore@fasohoops.bf`,
      contactPhone: `+22676554433`,
    },
  ],
  c = [
    n.get(`${r}${i.csrf}`, () =>
      t.json(
        { token: `mock-csrf-token` },
        { headers: { 'Set-Cookie': `XSRF-TOKEN=mock-csrf-token; Path=/; SameSite=Strict` } },
      ),
    ),
    n.post(`${r}${i.login}`, async ({ request: e }) => {
      let n = await e.json(),
        r = o.find((e) => e.email === n.email);
      return !r || n.password.length < 6
        ? t.json(
            {
              status: 401,
              code: `INVALID_CREDENTIALS`,
              detail: `Email ou mot de passe incorrect.`,
            },
            { status: 401 },
          )
        : t.json({ accessToken: `mock-jwt-${r.id}`, user: r });
    }),
    n.post(`${r}${i.refresh}`, () =>
      t.json(
        { status: 401, code: `NO_REFRESH_COOKIE`, detail: `Session expirée.` },
        { status: 401 },
      ),
    ),
    n.post(`${r}${i.logout}`, () => new t(null, { status: 204 })),
    n.get(`${r}${i.me}`, () => t.json(o[0])),
  ],
  l = [
    n.get(`${r}${a.list}`, ({ request: e }) => {
      let n = new URL(e.url),
        r = n.searchParams.get(`q`)?.trim().toLowerCase() ?? ``,
        i = n.searchParams.get(`position`),
        a = n.searchParams.get(`level`),
        o = n.searchParams.get(`city`),
        c = Number(n.searchParams.get(`page`) ?? `0`),
        l = Math.min(Number(n.searchParams.get(`size`) ?? `12`), 20),
        u = s.filter(
          (e) =>
            !(
              (r &&
                !e.fullName.toLowerCase().includes(r) &&
                !e.city.toLowerCase().includes(r) &&
                !(e.clubName?.toLowerCase().includes(r) ?? !1)) ||
              (i && e.position !== i) ||
              (a && e.level !== a) ||
              (o && e.city !== o)
            ),
        ),
        d = c * l,
        f = u.slice(d, d + l);
      return t.json({
        content: f,
        page: c,
        size: l,
        totalElements: u.length,
        totalPages: Math.max(1, Math.ceil(u.length / l)),
      });
    }),
    n.get(`${r}/players/:id`, ({ params: e }) => {
      let n = s.find((t) => t.id === e.id);
      return n
        ? t.json(n)
        : t.json(
            { status: 404, code: `PLAYER_NOT_FOUND`, message: `Joueur introuvable.` },
            { status: 404 },
          );
    }),
  ],
  u = e(...c, ...l);
export { u as worker };
