'use strict';
const $=s=>document.querySelector(s);
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
function poisson(lambda,k){let p=Math.exp(-lambda),term=1;for(let i=1;i<=k;i++){term*=lambda/i;p=Math.exp(-lambda)*term;}return p;}
function readTeam(prefix){const name=$('#'+prefix+'Name').value.trim();const gf=Number($('#'+prefix+'For').value),ga=Number($('#'+prefix+'Against').value),form=Number($('#'+prefix+'Form').value);if(!name)throw new Error('Nama kedua tim harus diisi.');if(!Number.isFinite(gf)||!Number.isFinite(ga)||gf<0||ga<0||gf>6||ga>6)throw new Error('Rata-rata gol harus diisi antara 0 sampai 6.');return{name,gf,ga,form};}
function distribution(lambda,max=10){return Array.from({length:max+1},(_,k)=>poisson(lambda,k));}
function analyze(){
  const error=$('#error');error.textContent='';
  try{
    const home=readTeam('home'),away=readTeam('away');
    const leagueAvg=1.35;
    const homeXg=clamp(((home.gf+away.ga)/2)*1.08*home.form,.05,5.5);
    const awayXg=clamp(((away.gf+home.ga)/2)*.92*away.form,.05,5.5);
    const hp=distribution(homeXg),ap=distribution(awayXg);
    let win=0,draw=0,lose=0,btts=0,over25=0,best=-1,bestScore=[0,0];
    for(let h=0;h<hp.length;h++)for(let a=0;a<ap.length;a++){
      const p=hp[h]*ap[a];if(h>a)win+=p;else if(h===a)draw+=p;else lose+=p;
      if(h>0&&a>0)btts+=p;if(h+a>2)over25+=p;if(p>best){best=p;bestScore=[h,a];}
    }
    const total=win+draw+lose;win/=total;draw/=total;lose/=total;
    const pct=n=>Math.round(n*100);
    $('#fixture').textContent=home.name+' vs '+away.name;
    $('#homeGoals').textContent=homeXg.toFixed(2);$('#awayGoals').textContent=awayXg.toFixed(2);
    $('#homeGoalName').textContent=home.name;$('#awayGoalName').textContent=away.name;
    $('#homeWinName').textContent=home.name+' menang';$('#awayWinName').textContent=away.name+' menang';
    $('#homeWin').textContent=pct(win)+'%';$('#draw').textContent=pct(draw)+'%';$('#awayWin').textContent=pct(lose)+'%';
    $('#homeBar').style.width=(win*100)+'%';$('#drawBar').style.width=(draw*100)+'%';$('#awayBar').style.width=(lose*100)+'%';
    $('#likelyScore').textContent=bestScore[0]+' – '+bestScore[1];$('#totalGoals').textContent=(homeXg+awayXg).toFixed(2);
    $('#btts').textContent=pct(btts)+'%';$('#over25').textContent=pct(over25)+'%';
    let title,text;
    const top=Math.max(win,draw,lose);
    if(top===draw){title='Hasil seri paling berpeluang';text='Dalam perhitungan model ini, hasil seri memiliki peluang tertinggi. Selisih kekuatan kedua tim berdasarkan input terlihat relatif berimbang.';}
    else if(top===win){title=home.name+' lebih diunggulkan model';text='Tim kandang memiliki peluang menang tertinggi berdasarkan statistik yang dimasukkan. Ini bukan jaminan hasil akhir.';}
    else{title=away.name+' lebih diunggulkan model';text='Tim tandang memiliki peluang menang tertinggi berdasarkan statistik yang dimasukkan. Ini bukan jaminan hasil akhir.';}
    $('#verdictTitle').textContent=title;$('#verdictText').textContent=text+' Peluang menang/seri/kalah: '+pct(win)+'% / '+pct(draw)+'% / '+pct(lose)+'%. Skor paling mungkin: '+bestScore[0]+'–'+bestScore[1]+'.';
    $('#results').hidden=false;$('#results').scrollIntoView({behavior:'smooth',block:'start'});
  }catch(e){error.textContent=e.message;$('#results').hidden=true;}
}
$('#analyze').addEventListener('click',analyze);
['homeName','awayName','homeFor','awayFor','homeAgainst','awayAgainst'].forEach(id=>$('#'+id).addEventListener('keydown',e=>{if(e.key==='Enter')analyze();}));
analyze();
