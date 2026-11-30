// Isi dengan URL Worker Cloudflare setelah backend dipasang. Jangan taruh API token di file ini.
const API_BASE_URL = "PASTE_URL_CLOUDFLARE_WORKER_DI_SINI";
const $ = (id) => document.getElementById(id);
const comp = () => $('competition').value;

async function api(path) {
  if (API_BASE_URL.startsWith('PASTE_')) throw new Error('URL backend belum diatur. Ikuti petunjuk pada README.md.');
  const response = await fetch(`${API_BASE_URL}${path}`);
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || `Permintaan gagal (${response.status})`);
  return body;
}
function dateLabel(value) { return new Date(value).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'}); }
function scoreLabel(match) {
  const s = match.score?.fullTime;
  return s && s.home !== null && s.away !== null ? `${s.home} – ${s.away}` : 'vs';
}
function safe(value) { return String(value ?? '—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function showNotice(message, error=false) { $('notice').textContent=message; $('notice').style.borderColor=error?'#8a4545':'#73552c'; }

async function loadCompetition() {
  showNotice('Mengambil data kompetisi…');
  $('matches').innerHTML='<div class="empty">Memuat pertandingan…</div>';
  $('standings').innerHTML='<tr><td colspan="5" class="empty">Memuat klasemen…</td></tr>';
  try {
    const [matchesData, tableData] = await Promise.all([
      api(`/competitions/${comp()}/matches?limit=20`),
      api(`/competitions/${comp()}/standings`)
    ]);
    const matches = matchesData.matches || [];
    const finished = matches.filter(m=>m.status==='FINISHED').length;
    $('matchCount').textContent=matches.length;
    $('finishedCount').textContent=finished;
    $('upcomingCount').textContent=matches.filter(m=>['SCHEDULED','TIMED'].includes(m.status)).length;
    $('matches').innerHTML = matches.length ? matches.slice(0,12).map(m=>`<div class="match"><div class="club">${safe(m.homeTeam?.name)}</div><div class="score">${safe(scoreLabel(m))}<small>${safe(m.status==='FINISHED'?'SELESAI':m.status==='IN_PLAY'?'BERLANGSUNG':dateLabel(m.utcDate))}</small></div><div class="club">${safe(m.awayTeam?.name)}</div></div>`).join('') : '<div class="empty">Belum ada data pertandingan.</div>';
    const table = tableData.standings?.find(s=>s.type==='TOTAL')?.table || [];
    $('standings').innerHTML = table.length ? table.map(t=>`<tr><td>${t.position}</td><td>${safe(t.team.name)}</td><td>${t.playedGames}</td><td>${t.goalDifference>0?'+':''}${t.goalDifference}</td><td><b>${t.points}</b></td></tr>`).join('') : '<tr><td colspan="5" class="empty">Klasemen tidak tersedia untuk kompetisi ini.</td></tr>';
    $('updated').textContent=`Diperbarui ${new Date().toLocaleTimeString('id-ID')}`;
    showNotice('Data berhasil dimuat. Periksa tanggal pembaruan dan cakupan kompetisi dari penyedia API.');
  } catch (error) { showNotice(error.message,true); $('matches').innerHTML='<div class="empty">Data belum dapat ditampilkan.</div>'; }
}
async function loadTeamForm() {
  const id = Number($('teamId').value);
  if (!Number.isInteger(id)||id<1) { $('teamForm').textContent='Masukkan ID klub yang valid.'; return; }
  $('teamForm').textContent='Mengambil riwayat pertandingan…';
  try {
    const data = await api(`/teams/${id}/matches?limit=5`);
    const matches = data.matches || [];
    $('teamForm').innerHTML = matches.length ? matches.map(m=>`<div class="form-row"><span>${safe(m.homeTeam.name)} ${safe(scoreLabel(m))} ${safe(m.awayTeam.name)}</span><span class="pill">${safe(m.status==='FINISHED'?'Selesai':m.status)}</span></div>`).join('') : 'Tidak ada riwayat pertandingan pada respons API.';
  } catch(error) { $('teamForm').textContent=error.message; }
}
$('refresh').addEventListener('click',loadCompetition);
$('competition').addEventListener('change',loadCompetition);
$('teamSearch').addEventListener('click',loadTeamForm);
loadCompetition();
