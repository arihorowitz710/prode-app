import "dotenv/config"
import { PrismaClient } from "../lib/generated/prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import bcrypt from "bcryptjs"

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! })
const prisma = new PrismaClient({ adapter })

const fl = (id: number) => `https://media.api-sports.io/football/teams/${id}.png`
const nba = (id: number) => `https://cdn.nba.com/logos/nba/${id}/global/L/logo.svg`
const f1t = (id: number) => `https://media.api-sports.io/formula-1/teams/${id}.png`

async function main() {
  console.log("🌱 Iniciando seed de la base de datos...")

  // ── Usuario owner ────────────────────────────────────────────────────────
  let user = await prisma.user.findUnique({ where: { email: "arihorowitz2@gmail.com" } })
  if (!user) {
    const passwordHash = await bcrypt.hash("changeme123!", 12)
    user = await prisma.user.create({
      data: { email: "arihorowitz2@gmail.com", username: "ariel", passwordHash },
    })
    console.log("✅ Usuario creado: arihorowitz2@gmail.com (contraseña: changeme123!)")
  } else {
    console.log("✅ Usuario encontrado:", user.email)
  }

  const leaguesData = [
    // ── Fútbol ───────────────────────────────────────────────────────────────

    {
      name: "Liga Profesional Argentina",
      sport: "FOOTBALL" as const,
      resultType: "SCORE" as const,
      teams: [
        { name: "River Plate", logoUrl: fl(186) },
        { name: "Boca Juniors", logoUrl: fl(187) },
        { name: "Racing Club", logoUrl: fl(191) },
        { name: "Independiente", logoUrl: fl(188) },
        { name: "San Lorenzo", logoUrl: fl(189) },
        { name: "Huracán", logoUrl: fl(192) },
        { name: "Vélez Sársfield", logoUrl: fl(193) },
        { name: "Estudiantes (LP)", logoUrl: fl(194) },
        { name: "Lanús", logoUrl: fl(196) },
        { name: "Talleres (CBA)", logoUrl: fl(195) },
        { name: "Rosario Central", logoUrl: fl(197) },
        { name: "Newell's Old Boys", logoUrl: fl(198) },
        { name: "Belgrano", logoUrl: fl(199) },
        { name: "Godoy Cruz", logoUrl: fl(200) },
        { name: "Defensa y Justicia", logoUrl: fl(447) },
        { name: "Banfield", logoUrl: fl(442) },
        { name: "Argentinos Juniors", logoUrl: fl(440) },
        { name: "Platense", logoUrl: fl(458) },
        { name: "Tigre", logoUrl: fl(438) },
        { name: "Gimnasia (LP)", logoUrl: fl(444) },
        { name: "Unión (SF)", logoUrl: fl(437) },
        { name: "Colón", logoUrl: fl(441) },
        { name: "Atlético Tucumán", logoUrl: fl(449) },
        { name: "Central Córdoba (SdE)", logoUrl: fl(450) },
        { name: "Barracas Central", logoUrl: fl(1108) },
        { name: "Sarmiento (J)", logoUrl: fl(1109) },
        { name: "Instituto", logoUrl: fl(1110) },
        { name: "Riestra", logoUrl: fl(1111) },
        { name: "San Martín (SJ)", logoUrl: fl(445) },
        { name: "Quilmes", logoUrl: fl(446) },
      ],
    },

    {
      name: "Brasileirão Série A",
      sport: "FOOTBALL" as const,
      resultType: "SCORE" as const,
      teams: [
        { name: "Flamengo", logoUrl: fl(127) },
        { name: "Palmeiras", logoUrl: fl(121) },
        { name: "Atlético Mineiro", logoUrl: fl(119) },
        { name: "Fluminense", logoUrl: fl(129) },
        { name: "Corinthians", logoUrl: fl(131) },
        { name: "São Paulo", logoUrl: fl(126) },
        { name: "Botafogo", logoUrl: fl(128) },
        { name: "Grêmio", logoUrl: fl(130) },
        { name: "Internacional", logoUrl: fl(118) },
        { name: "Santos", logoUrl: fl(123) },
        { name: "Cruzeiro", logoUrl: fl(120) },
        { name: "Bahia", logoUrl: fl(117) },
        { name: "Vasco da Gama", logoUrl: fl(124) },
        { name: "Red Bull Bragantino", logoUrl: fl(136) },
        { name: "Athletico Paranaense", logoUrl: fl(116) },
        { name: "Fortaleza", logoUrl: fl(114) },
        { name: "Ceará", logoUrl: fl(115) },
        { name: "Sport (Recife)", logoUrl: fl(132) },
        { name: "Mirassol", logoUrl: fl(1362) },
        { name: "Novorizontino", logoUrl: fl(1363) },
      ],
    },

    {
      name: "Liga MX",
      sport: "FOOTBALL" as const,
      resultType: "SCORE" as const,
      teams: [
        { name: "Club América", logoUrl: fl(2284) },
        { name: "Chivas Guadalajara", logoUrl: fl(2283) },
        { name: "Cruz Azul", logoUrl: fl(2285) },
        { name: "Pumas UNAM", logoUrl: fl(2286) },
        { name: "Tigres UANL", logoUrl: fl(2287) },
        { name: "Monterrey", logoUrl: fl(2288) },
        { name: "Santos Laguna", logoUrl: fl(2289) },
        { name: "Atlas", logoUrl: fl(2290) },
        { name: "León", logoUrl: fl(2291) },
        { name: "Toluca", logoUrl: fl(2292) },
        { name: "Necaxa", logoUrl: fl(2293) },
        { name: "Puebla", logoUrl: fl(2294) },
        { name: "San Luis", logoUrl: fl(2295) },
        { name: "Pachuca", logoUrl: fl(2296) },
        { name: "Juárez", logoUrl: fl(2297) },
        { name: "Tijuana", logoUrl: fl(2298) },
        { name: "Querétaro", logoUrl: fl(2299) },
        { name: "Mazatlán", logoUrl: fl(2300) },
      ],
    },

    {
      name: "MLS",
      sport: "FOOTBALL" as const,
      resultType: "SCORE" as const,
      teams: [
        { name: "Inter Miami CF", logoUrl: fl(10729) },
        { name: "LA Galaxy", logoUrl: fl(1615) },
        { name: "Los Angeles FC", logoUrl: fl(10174) },
        { name: "Seattle Sounders", logoUrl: fl(3614) },
        { name: "Portland Timbers", logoUrl: fl(3615) },
        { name: "New York Red Bulls", logoUrl: fl(1600) },
        { name: "New York City FC", logoUrl: fl(10163) },
        { name: "Philadelphia Union", logoUrl: fl(3616) },
        { name: "Atlanta United", logoUrl: fl(10173) },
        { name: "Orlando City", logoUrl: fl(3748) },
        { name: "Columbus Crew", logoUrl: fl(1612) },
        { name: "DC United", logoUrl: fl(1613) },
        { name: "Chicago Fire", logoUrl: fl(1601) },
        { name: "New England Revolution", logoUrl: fl(1603) },
        { name: "FC Dallas", logoUrl: fl(1610) },
        { name: "Sporting Kansas City", logoUrl: fl(1602) },
        { name: "Houston Dynamo", logoUrl: fl(1608) },
        { name: "Real Salt Lake", logoUrl: fl(1604) },
        { name: "Colorado Rapids", logoUrl: fl(1611) },
        { name: "San Jose Earthquakes", logoUrl: fl(1605) },
        { name: "Minnesota United", logoUrl: fl(10171) },
        { name: "CF Montréal", logoUrl: fl(1614) },
        { name: "Vancouver Whitecaps", logoUrl: fl(3613) },
        { name: "Toronto FC", logoUrl: fl(3617) },
        { name: "FC Cincinnati", logoUrl: fl(10172) },
        { name: "Nashville SC", logoUrl: fl(10714) },
        { name: "Austin FC", logoUrl: fl(14279) },
        { name: "St. Louis City SC", logoUrl: fl(14283) },
        { name: "Charlotte FC", logoUrl: fl(14282) },
        { name: "San Diego FC", logoUrl: fl(14284) },
      ],
    },

    {
      name: "Premier League",
      sport: "FOOTBALL" as const,
      resultType: "SCORE" as const,
      teams: [
        { name: "Arsenal", logoUrl: fl(42) },
        { name: "Aston Villa", logoUrl: fl(66) },
        { name: "Bournemouth", logoUrl: fl(35) },
        { name: "Brentford", logoUrl: fl(55) },
        { name: "Brighton", logoUrl: fl(51) },
        { name: "Chelsea", logoUrl: fl(49) },
        { name: "Crystal Palace", logoUrl: fl(52) },
        { name: "Everton", logoUrl: fl(45) },
        { name: "Fulham", logoUrl: fl(36) },
        { name: "Ipswich Town", logoUrl: fl(57) },
        { name: "Leicester City", logoUrl: fl(46) },
        { name: "Liverpool", logoUrl: fl(40) },
        { name: "Manchester City", logoUrl: fl(50) },
        { name: "Manchester United", logoUrl: fl(33) },
        { name: "Newcastle United", logoUrl: fl(34) },
        { name: "Nottingham Forest", logoUrl: fl(65) },
        { name: "Southampton", logoUrl: fl(41) },
        { name: "Tottenham", logoUrl: fl(47) },
        { name: "West Ham", logoUrl: fl(48) },
        { name: "Wolverhampton", logoUrl: fl(39) },
      ],
    },

    {
      name: "La Liga",
      sport: "FOOTBALL" as const,
      resultType: "SCORE" as const,
      teams: [
        { name: "Real Madrid", logoUrl: fl(541) },
        { name: "Barcelona", logoUrl: fl(529) },
        { name: "Atletico Madrid", logoUrl: fl(530) },
        { name: "Sevilla", logoUrl: fl(536) },
        { name: "Real Betis", logoUrl: fl(543) },
        { name: "Villarreal", logoUrl: fl(533) },
        { name: "Athletic Club", logoUrl: fl(531) },
        { name: "Real Sociedad", logoUrl: fl(548) },
        { name: "Valencia", logoUrl: fl(532) },
        { name: "Osasuna", logoUrl: fl(727) },
        { name: "Celta Vigo", logoUrl: fl(558) },
        { name: "Getafe", logoUrl: fl(546) },
        { name: "Rayo Vallecano", logoUrl: fl(728) },
        { name: "Alavés", logoUrl: fl(542) },
        { name: "Mallorca", logoUrl: fl(723) },
        { name: "Las Palmas", logoUrl: fl(724) },
        { name: "Espanyol", logoUrl: fl(538) },
        { name: "Leganés", logoUrl: fl(726) },
        { name: "Girona", logoUrl: fl(547) },
        { name: "Valladolid", logoUrl: fl(720) },
      ],
    },

    {
      name: "Serie A",
      sport: "FOOTBALL" as const,
      resultType: "SCORE" as const,
      teams: [
        { name: "Juventus", logoUrl: fl(496) },
        { name: "Inter Milan", logoUrl: fl(505) },
        { name: "AC Milan", logoUrl: fl(489) },
        { name: "Napoli", logoUrl: fl(492) },
        { name: "Roma", logoUrl: fl(497) },
        { name: "Lazio", logoUrl: fl(487) },
        { name: "Atalanta", logoUrl: fl(499) },
        { name: "Fiorentina", logoUrl: fl(502) },
        { name: "Bologna", logoUrl: fl(500) },
        { name: "Torino", logoUrl: fl(503) },
        { name: "Udinese", logoUrl: fl(494) },
        { name: "Genoa", logoUrl: fl(495) },
        { name: "Cagliari", logoUrl: fl(488) },
        { name: "Hellas Verona", logoUrl: fl(504) },
        { name: "Lecce", logoUrl: fl(867) },
        { name: "Empoli", logoUrl: fl(511) },
        { name: "Monza", logoUrl: fl(1579) },
        { name: "Como", logoUrl: fl(513) },
        { name: "Venezia", logoUrl: fl(517) },
        { name: "Parma", logoUrl: fl(506) },
      ],
    },

    {
      name: "Bundesliga",
      sport: "FOOTBALL" as const,
      resultType: "SCORE" as const,
      teams: [
        { name: "Bayern Munich", logoUrl: fl(157) },
        { name: "Borussia Dortmund", logoUrl: fl(165) },
        { name: "Bayer Leverkusen", logoUrl: fl(168) },
        { name: "RB Leipzig", logoUrl: fl(173) },
        { name: "Union Berlin", logoUrl: fl(182) },
        { name: "Eintracht Frankfurt", logoUrl: fl(169) },
        { name: "Freiburg", logoUrl: fl(160) },
        { name: "Wolfsburg", logoUrl: fl(161) },
        { name: "Mainz", logoUrl: fl(164) },
        { name: "Hoffenheim", logoUrl: fl(167) },
        { name: "Augsburg", logoUrl: fl(170) },
        { name: "Werder Bremen", logoUrl: fl(162) },
        { name: "VfB Stuttgart", logoUrl: fl(172) },
        { name: "Borussia Mönchengladbach", logoUrl: fl(163) },
        { name: "FC Köln", logoUrl: fl(192) },
        { name: "VfL Bochum", logoUrl: fl(186) },
        { name: "Heidenheim", logoUrl: fl(176) },
        { name: "St. Pauli", logoUrl: fl(179) },
      ],
    },

    {
      name: "Ligue 1",
      sport: "FOOTBALL" as const,
      resultType: "SCORE" as const,
      teams: [
        { name: "Paris Saint-Germain", logoUrl: fl(85) },
        { name: "Marseille", logoUrl: fl(81) },
        { name: "Lyon", logoUrl: fl(80) },
        { name: "Monaco", logoUrl: fl(91) },
        { name: "Lille", logoUrl: fl(79) },
        { name: "Rennes", logoUrl: fl(94) },
        { name: "Nice", logoUrl: fl(84) },
        { name: "Lens", logoUrl: fl(116) },
        { name: "Strasbourg", logoUrl: fl(95) },
        { name: "Montpellier", logoUrl: fl(82) },
        { name: "Brest", logoUrl: fl(130) },
        { name: "Nantes", logoUrl: fl(83) },
        { name: "Reims", logoUrl: fl(93) },
        { name: "Toulouse", logoUrl: fl(96) },
        { name: "Saint-Étienne", logoUrl: fl(97) },
        { name: "Le Havre", logoUrl: fl(1100) },
        { name: "Auxerre", logoUrl: fl(102) },
        { name: "Angers", logoUrl: fl(87) },
      ],
    },

    // ── Selecciones nacionales ───────────────────────────────────────────────

    {
      name: "Copa América",
      sport: "FOOTBALL" as const,
      resultType: "SCORE" as const,
      teams: [
        // CONMEBOL
        { name: "Argentina", logoUrl: "https://flagcdn.com/w160/ar.png" },
        { name: "Brasil", logoUrl: "https://flagcdn.com/w160/br.png" },
        { name: "Uruguay", logoUrl: "https://flagcdn.com/w160/uy.png" },
        { name: "Colombia", logoUrl: "https://flagcdn.com/w160/co.png" },
        { name: "Chile", logoUrl: "https://flagcdn.com/w160/cl.png" },
        { name: "Ecuador", logoUrl: "https://flagcdn.com/w160/ec.png" },
        { name: "Bolivia", logoUrl: "https://flagcdn.com/w160/bo.png" },
        { name: "Paraguay", logoUrl: "https://flagcdn.com/w160/py.png" },
        { name: "Perú", logoUrl: "https://flagcdn.com/w160/pe.png" },
        { name: "Venezuela", logoUrl: "https://flagcdn.com/w160/ve.png" },
        // CONCACAF invitados
        { name: "USA", logoUrl: "https://flagcdn.com/w160/us.png" },
        { name: "México", logoUrl: "https://flagcdn.com/w160/mx.png" },
        { name: "Canadá", logoUrl: "https://flagcdn.com/w160/ca.png" },
        { name: "Jamaica", logoUrl: "https://flagcdn.com/w160/jm.png" },
        { name: "Panamá", logoUrl: "https://flagcdn.com/w160/pa.png" },
        { name: "Costa Rica", logoUrl: "https://flagcdn.com/w160/cr.png" },
      ],
    },

    {
      name: "UEFA Euro 2024",
      sport: "FOOTBALL" as const,
      resultType: "SCORE" as const,
      teams: [
        { name: "Alemania", logoUrl: "https://flagcdn.com/w160/de.png" },
        { name: "España", logoUrl: "https://flagcdn.com/w160/es.png" },
        { name: "Francia", logoUrl: "https://flagcdn.com/w160/fr.png" },
        { name: "Inglaterra", logoUrl: "https://flagcdn.com/w160/gb-eng.png" },
        { name: "Portugal", logoUrl: "https://flagcdn.com/w160/pt.png" },
        { name: "Holanda", logoUrl: "https://flagcdn.com/w160/nl.png" },
        { name: "Bélgica", logoUrl: "https://flagcdn.com/w160/be.png" },
        { name: "Austria", logoUrl: "https://flagcdn.com/w160/at.png" },
        { name: "Suiza", logoUrl: "https://flagcdn.com/w160/ch.png" },
        { name: "Dinamarca", logoUrl: "https://flagcdn.com/w160/dk.png" },
        { name: "Croacia", logoUrl: "https://flagcdn.com/w160/hr.png" },
        { name: "Turquía", logoUrl: "https://flagcdn.com/w160/tr.png" },
        { name: "Italia", logoUrl: "https://flagcdn.com/w160/it.png" },
        { name: "Rep. Checa", logoUrl: "https://flagcdn.com/w160/cz.png" },
        { name: "Eslovaquia", logoUrl: "https://flagcdn.com/w160/sk.png" },
        { name: "Hungría", logoUrl: "https://flagcdn.com/w160/hu.png" },
        { name: "Serbia", logoUrl: "https://flagcdn.com/w160/rs.png" },
        { name: "Escocia", logoUrl: "https://flagcdn.com/w160/gb-sct.png" },
        { name: "Polonia", logoUrl: "https://flagcdn.com/w160/pl.png" },
        { name: "Eslovenia", logoUrl: "https://flagcdn.com/w160/si.png" },
        { name: "Rumanía", logoUrl: "https://flagcdn.com/w160/ro.png" },
        { name: "Georgia", logoUrl: "https://flagcdn.com/w160/ge.png" },
        { name: "Ucrania", logoUrl: "https://flagcdn.com/w160/ua.png" },
        { name: "Albania", logoUrl: "https://flagcdn.com/w160/al.png" },
      ],
    },

    {
      name: "Mundial 2026",
      sport: "FOOTBALL" as const,
      resultType: "SCORE" as const,
      teams: [
        // CONMEBOL (6)
        { name: "Argentina", logoUrl: "https://flagcdn.com/w160/ar.png" },
        { name: "Brasil", logoUrl: "https://flagcdn.com/w160/br.png" },
        { name: "Colombia", logoUrl: "https://flagcdn.com/w160/co.png" },
        { name: "Uruguay", logoUrl: "https://flagcdn.com/w160/uy.png" },
        { name: "Ecuador", logoUrl: "https://flagcdn.com/w160/ec.png" },
        { name: "Venezuela", logoUrl: "https://flagcdn.com/w160/ve.png" },
        // UEFA (16)
        { name: "España", logoUrl: "https://flagcdn.com/w160/es.png" },
        { name: "Inglaterra", logoUrl: "https://flagcdn.com/w160/gb-eng.png" },
        { name: "Francia", logoUrl: "https://flagcdn.com/w160/fr.png" },
        { name: "Alemania", logoUrl: "https://flagcdn.com/w160/de.png" },
        { name: "Portugal", logoUrl: "https://flagcdn.com/w160/pt.png" },
        { name: "Holanda", logoUrl: "https://flagcdn.com/w160/nl.png" },
        { name: "Italia", logoUrl: "https://flagcdn.com/w160/it.png" },
        { name: "Bélgica", logoUrl: "https://flagcdn.com/w160/be.png" },
        { name: "Suiza", logoUrl: "https://flagcdn.com/w160/ch.png" },
        { name: "Croacia", logoUrl: "https://flagcdn.com/w160/hr.png" },
        { name: "Dinamarca", logoUrl: "https://flagcdn.com/w160/dk.png" },
        { name: "Austria", logoUrl: "https://flagcdn.com/w160/at.png" },
        { name: "Turquía", logoUrl: "https://flagcdn.com/w160/tr.png" },
        { name: "Polonia", logoUrl: "https://flagcdn.com/w160/pl.png" },
        { name: "Serbia", logoUrl: "https://flagcdn.com/w160/rs.png" },
        { name: "Escocia", logoUrl: "https://flagcdn.com/w160/gb-sct.png" },
        // CONCACAF (6) — sedes incluidas
        { name: "USA", logoUrl: "https://flagcdn.com/w160/us.png" },
        { name: "México", logoUrl: "https://flagcdn.com/w160/mx.png" },
        { name: "Canadá", logoUrl: "https://flagcdn.com/w160/ca.png" },
        { name: "Honduras", logoUrl: "https://flagcdn.com/w160/hn.png" },
        { name: "Panamá", logoUrl: "https://flagcdn.com/w160/pa.png" },
        { name: "Costa Rica", logoUrl: "https://flagcdn.com/w160/cr.png" },
        // CAF (9)
        { name: "Marruecos", logoUrl: "https://flagcdn.com/w160/ma.png" },
        { name: "Senegal", logoUrl: "https://flagcdn.com/w160/sn.png" },
        { name: "Nigeria", logoUrl: "https://flagcdn.com/w160/ng.png" },
        { name: "Ghana", logoUrl: "https://flagcdn.com/w160/gh.png" },
        { name: "Costa de Marfil", logoUrl: "https://flagcdn.com/w160/ci.png" },
        { name: "Egipto", logoUrl: "https://flagcdn.com/w160/eg.png" },
        { name: "Camerún", logoUrl: "https://flagcdn.com/w160/cm.png" },
        { name: "Mali", logoUrl: "https://flagcdn.com/w160/ml.png" },
        { name: "Túnez", logoUrl: "https://flagcdn.com/w160/tn.png" },
        // AFC (8)
        { name: "Japón", logoUrl: "https://flagcdn.com/w160/jp.png" },
        { name: "Corea del Sur", logoUrl: "https://flagcdn.com/w160/kr.png" },
        { name: "Australia", logoUrl: "https://flagcdn.com/w160/au.png" },
        { name: "Irán", logoUrl: "https://flagcdn.com/w160/ir.png" },
        { name: "Arabia Saudita", logoUrl: "https://flagcdn.com/w160/sa.png" },
        { name: "Qatar", logoUrl: "https://flagcdn.com/w160/qa.png" },
        { name: "Uzbekistán", logoUrl: "https://flagcdn.com/w160/uz.png" },
        { name: "Iraq", logoUrl: "https://flagcdn.com/w160/iq.png" },
        // OFC (1)
        { name: "Nueva Zelanda", logoUrl: "https://flagcdn.com/w160/nz.png" },
        // Repechaje / clasificados pendientes
        { name: "Perú", logoUrl: "https://flagcdn.com/w160/pe.png" },
        { name: "País de Gales", logoUrl: "https://flagcdn.com/w160/gb-wls.png" },
        { name: "Indonesia", logoUrl: "https://flagcdn.com/w160/id.png" },
      ],
    },

    // ── Basketball ───────────────────────────────────────────────────────────

    {
      name: "NBA",
      sport: "BASKETBALL" as const,
      resultType: "SCORE" as const,
      teams: [
        { name: "Atlanta Hawks", logoUrl: nba(1610612737) },
        { name: "Boston Celtics", logoUrl: nba(1610612738) },
        { name: "Brooklyn Nets", logoUrl: nba(1610612751) },
        { name: "Charlotte Hornets", logoUrl: nba(1610612766) },
        { name: "Chicago Bulls", logoUrl: nba(1610612741) },
        { name: "Cleveland Cavaliers", logoUrl: nba(1610612739) },
        { name: "Dallas Mavericks", logoUrl: nba(1610612742) },
        { name: "Denver Nuggets", logoUrl: nba(1610612743) },
        { name: "Detroit Pistons", logoUrl: nba(1610612765) },
        { name: "Golden State Warriors", logoUrl: nba(1610612744) },
        { name: "Houston Rockets", logoUrl: nba(1610612745) },
        { name: "Indiana Pacers", logoUrl: nba(1610612754) },
        { name: "LA Clippers", logoUrl: nba(1610612746) },
        { name: "Los Angeles Lakers", logoUrl: nba(1610612747) },
        { name: "Memphis Grizzlies", logoUrl: nba(1610612763) },
        { name: "Miami Heat", logoUrl: nba(1610612748) },
        { name: "Milwaukee Bucks", logoUrl: nba(1610612749) },
        { name: "Minnesota Timberwolves", logoUrl: nba(1610612750) },
        { name: "New Orleans Pelicans", logoUrl: nba(1610612740) },
        { name: "New York Knicks", logoUrl: nba(1610612752) },
        { name: "Oklahoma City Thunder", logoUrl: nba(1610612760) },
        { name: "Orlando Magic", logoUrl: nba(1610612753) },
        { name: "Philadelphia 76ers", logoUrl: nba(1610612755) },
        { name: "Phoenix Suns", logoUrl: nba(1610612756) },
        { name: "Portland Trail Blazers", logoUrl: nba(1610612757) },
        { name: "Sacramento Kings", logoUrl: nba(1610612758) },
        { name: "San Antonio Spurs", logoUrl: nba(1610612759) },
        { name: "Toronto Raptors", logoUrl: nba(1610612761) },
        { name: "Utah Jazz", logoUrl: nba(1610612762) },
        { name: "Washington Wizards", logoUrl: nba(1610612764) },
      ],
    },

    // ── Fórmula 1 ────────────────────────────────────────────────────────────

    {
      name: "Fórmula 1 2025",
      sport: "F1" as const,
      resultType: "RANKING" as const,
      teams: [
        { name: "Max Verstappen (Red Bull)", logoUrl: f1t(1) },
        { name: "Liam Lawson (Red Bull)", logoUrl: f1t(1) },
        { name: "Lewis Hamilton (Ferrari)", logoUrl: f1t(6) },
        { name: "Charles Leclerc (Ferrari)", logoUrl: f1t(6) },
        { name: "George Russell (Mercedes)", logoUrl: f1t(3) },
        { name: "Kimi Antonelli (Mercedes)", logoUrl: f1t(3) },
        { name: "Lando Norris (McLaren)", logoUrl: f1t(4) },
        { name: "Oscar Piastri (McLaren)", logoUrl: f1t(4) },
        { name: "Fernando Alonso (Aston Martin)", logoUrl: f1t(7) },
        { name: "Lance Stroll (Aston Martin)", logoUrl: f1t(7) },
        { name: "Carlos Sainz (Williams)", logoUrl: f1t(5) },
        { name: "Alexander Albon (Williams)", logoUrl: f1t(5) },
        { name: "Pierre Gasly (Alpine)", logoUrl: f1t(9) },
        { name: "Jack Doohan (Alpine)", logoUrl: f1t(9) },
        { name: "Nico Hülkenberg (Sauber)", logoUrl: f1t(10) },
        { name: "Gabriel Bortoleto (Sauber)", logoUrl: f1t(10) },
        { name: "Yuki Tsunoda (Racing Bulls)", logoUrl: f1t(2) },
        { name: "Isack Hadjar (Racing Bulls)", logoUrl: f1t(2) },
        { name: "Esteban Ocon (Haas)", logoUrl: f1t(8) },
        { name: "Oliver Bearman (Haas)", logoUrl: f1t(8) },
      ],
    },
  ]

  // ── Crear ligas ──────────────────────────────────────────────────────────
  for (const leagueData of leaguesData) {
    const { teams, ...leagueFields } = leagueData

    // Upsert league
    const existing = await prisma.league.findFirst({
      where: { name: leagueFields.name, createdBy: user.id },
    })

    let league
    if (existing) {
      league = await prisma.league.update({
        where: { id: existing.id },
        data: { ...leagueFields, updatedAt: new Date() },
      })
      // Delete old teams to recreate
      await prisma.team.deleteMany({ where: { leagueId: league.id } })
    } else {
      league = await prisma.league.create({
        data: { ...leagueFields, createdBy: user.id, isPublic: true },
      })
    }

    // Create teams
    await prisma.team.createMany({
      data: teams.map((t, i) => ({ ...t, leagueId: league.id, order: i })),
    })

    console.log(`✅ ${league.name}: ${teams.length} equipos`)
  }

  console.log("\n🎉 Seed completado!")
}

main()
  .catch((e) => {
    console.error("❌ Error en seed:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
