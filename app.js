const seed={
 A:{name:"配管点検",description:"第1製造棟の配管を点検し、漏れ・腐食・接続部のゆるみを確認します。異常があれば写真とメモを残してください。",quantity:10,unit:"か所",duration:4,workers:2,tools:["スパナ","モンキーレンチ","点検ライト","保護具（ヘルメット・手袋）"],safety:["作業許可と立入範囲を確認","周囲の稼働設備を確認","必要な保護具を着用"],checks:["作業前確認","配管10か所を点検","異常箇所を記録","作業後の周囲確認"]},
 B:{name:"機器整備",description:"機械室のポンプ・モーター周辺を目視点検し、異音や振動、固定状態を確認します。",quantity:3,unit:"台",duration:3,workers:2,tools:["点検ライト","六角レンチセット","トルクレンチ","保護具"],safety:["設備停止・隔離状態を確認","回転部への接近に注意","作業責任者へ開始を連絡"],checks:["設備状態の確認","外観・固定部の点検","異常の記録","作業後の確認"]},
 C:{name:"バルブ交換",description:"ポンプ棟の対象バルブを交換する想定です。実作業では承認済みの手順書と隔離手順に従ってください。",quantity:2,unit:"台",duration:5,workers:3,tools:["交換用バルブ","工具セット","ガスケット","保護具"],safety:["作業許可・隔離を確認","残圧・温度など安全条件を確認","責任者立会いを確認"],checks:["作業許可の確認","隔離状態の確認","交換・復旧確認","完了報告"]},
 D:{name:"設備清掃",description:"資材置場付近の設備まわりを清掃し、不要物や障害物がない状態に整えます。",quantity:1,unit:"エリア",duration:2,workers:2,tools:["清掃用具","回収袋","表示コーン","保護具"],safety:["清掃範囲を区画","薬剤使用の有無を確認","通路を確保"],checks:["範囲の確認","清掃・回収","整理整頓","完了写真の記録"]}
};
let data=JSON.parse(localStorage.getItem("genba-mobile-data")||"null")||seed;
let logs=JSON.parse(localStorage.getItem("genba-mobile-logs")||"{}");let current="A";
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function save(){localStorage.setItem("genba-mobile-data",JSON.stringify(data));localStorage.setItem("genba-mobile-logs",JSON.stringify(logs));}
function render(){const d=data[current],l=logs[current]||{checks:[],memo:"",done:false};
$("pointLabel").textContent="WORK ORDER / "+current;$("title").textContent=current+"地点："+d.name;
$("qty").innerHTML=d.quantity+"<span>"+d.unit+"</span>";$("hours").innerHTML=d.duration+"<span>時間</span>";$("people").innerHTML=d.workers+"<span>人</span>";
$("description").textContent=d.description;$("tools").innerHTML=d.tools.map(x=>"<li>"+esc(x)+"</li>").join("");$("safety").innerHTML=d.safety.map(x=>"<li>"+esc(x)+"</li>").join("");
$("checks").innerHTML=d.checks.map((x,i)=>`<label class="check-item"><input type="checkbox" data-i="${i}" ${l.checks.includes(i)?"checked":""}>${esc(x)}</label>`).join("");
$("checks").querySelectorAll("input").forEach(el=>el.onchange=()=>{let v=logs[current]||{checks:[],memo:"",done:false},i=+el.dataset.i;v.checks=el.checked?[...new Set([...v.checks,i])]:v.checks.filter(n=>n!==i);v.done=v.checks.length===d.checks.length;logs[current]=v;save();status();});
$("memo").value=l.memo||"";$("memo").oninput=()=>{let v=logs[current]||{checks:[],memo:"",done:false};v.memo=$("memo").value;logs[current]=v;save();};
document.querySelectorAll("[data-point]").forEach(el=>{el.classList.toggle("selected",el.dataset.point===current);el.classList.toggle("active",el.dataset.point===current);});status();}
function status(){let l=logs[current]||{checks:[],done:false},d=data[current];$("checkCount").textContent=l.checks.length+" / "+d.checks.length;$("status").textContent=l.done?"完了":"未着手";$("status").classList.toggle("done",!!l.done);$("doneBtn").textContent=l.done?"✓ 完了済み（未完了に戻す）":"✓ 作業完了を登録";}
function select(p){current=p;render();showDetail();}
function showMap(){$("mapScreen").style.display="block";$("detailScreen").style.display=matchMedia("(min-width:760px)").matches?"block":"none";$("navMap").classList.add("active");$("navWork").classList.remove("active");}
function showDetail(){$("mapScreen").style.display=matchMedia("(min-width:760px)").matches?"block":"none";$("detailScreen").style.display="block";$("navWork").classList.add("active");$("navMap").classList.remove("active");}
document.querySelectorAll(".pin,.point-tab").forEach(el=>{el.addEventListener("click",()=>select(el.dataset.point));el.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();select(el.dataset.point);}});});
$("navMap").onclick=showMap;$("navWork").onclick=showDetail;$("backBtn").onclick=showMap;
$("doneBtn").onclick=()=>{let v=logs[current]||{checks:[],memo:"",done:false};v.done=!v.done;v.checks=v.done?data[current].checks.map((_,i)=>i):[];logs[current]=v;save();render();};
$("editBtn").onclick=()=>{let d=data[current];$("editName").value=d.name;$("editDescription").value=d.description;$("editQty").value=d.quantity;$("editUnit").value=d.unit;$("editHours").value=d.duration;$("editPeople").value=d.workers;$("editTools").value=d.tools.join("\n");$("editDialog").showModal();};
$("saveEdit").onclick=e=>{e.preventDefault();let d=data[current];d.name=$("editName").value.trim()||d.name;d.description=$("editDescription").value;d.quantity=+$("editQty").value||0;d.unit=$("editUnit").value||"件";d.duration=+$("editHours").value||0;d.workers=+$("editPeople").value||0;d.tools=$("editTools").value.split("\n").map(x=>x.trim()).filter(Boolean);save();$("editDialog").close();render();};
function connection(){let on=navigator.onLine;$("connection").textContent=on?"オンライン":"オフライン";$("dot").style.background=on?"#54ce85":"#e6b94f";}
addEventListener("online",connection);addEventListener("offline",connection);connection();render();
if("serviceWorker"in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
