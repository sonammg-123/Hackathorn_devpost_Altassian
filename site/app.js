const issues=[
{key:"NOVA-142",title:"OAuth callback fails after refresh",status:"In progress",owner:"Priya Shah",priority:"High",risk:"High",due:"Dec 05, 2026",updated:"2 days ago",description:"Make OAuth callback behavior consistent after a token refresh. The team needs a stable response for expired sessions and a repeatable test path.",risks:[["Dependency still open","NOVA-136 is still in progress and is linked as blocking this issue.","high"],["Possible decision change","Recent comments use correction language about the response code. Confirm whether 401 or 403 is the agreed behavior.","medium"]],decisions:["Sam: We agreed to return 401 when the session expires.","Priya: Actually, use 403 for expired sessions instead. Can we confirm this before merging?"],steps:["Confirm the latest 401/403 decision with the team.","Check the owner and expected completion date for NOVA-136.","Update acceptance criteria and retest the callback flow."],done:false},
{key:"NOVA-136",title:"Refresh token handling",status:"In progress",owner:"Arjun Mehta",priority:"High",risk:"High",due:"Dec 04, 2026",updated:"9 days ago",description:"Stabilize the refresh token flow and handle expired refresh tokens consistently.",risks:[["Past due date","Due date was Dec 04, 2026.","high"],["No recent update","Last updated 9 days ago.","medium"]],decisions:["Arjun: Waiting on the identity provider test account before completing the refresh flow."],steps:["Ask for a status update and confirm the test account dependency.","Agree a revised due date.","Notify NOVA-142 when the refresh flow is ready."],done:false},
{key:"NOVA-151",title:"Document API error responses",status:"To Do",owner:"Unassigned",priority:"Medium",risk:"Medium",due:"Not set",updated:"12 days ago",description:"Document API error response codes and examples for the frontend team.",risks:[["No owner assigned","This work item does not currently have an assignee.","medium"],["Stale update","Last updated 12 days ago.","medium"]],decisions:[],steps:["Assign one directly responsible owner.","Confirm the error response examples with the API owner.","Add a short update to the issue."],done:false},
{key:"NOVA-160",title:"Add callback integration tests",status:"In Review",owner:"Meera Nair",priority:"Medium",risk:"Low",due:"Dec 15, 2026",updated:"1 day ago",description:"Add automated integration tests for the callback endpoint and token refresh cases.",risks:[],decisions:["Meera: Tests are ready for review; one edge case still needs a second look."],steps:["Review the last edge case.","Approve the test changes when checks pass."],done:false},
{key:"NOVA-123",title:"Improve login screen copy",status:"Done",owner:"Dev Shah",priority:"Low",risk:"Low",due:"Nov 28, 2026",updated:"3 days ago",description:"Clarify login guidance for users who have expired sessions.",risks:[],decisions:["Dev: Copy approved and merged."],steps:["Capture any reusable learning from the release."],done:true},
{key:"NOVA-167",title:"Add audit event for sign-out",status:"To Do",owner:"Asha Rao",priority:"Low",risk:"Low",due:"Dec 20, 2026",updated:"2 days ago",description:"Record a non-sensitive audit event when a user signs out.",risks:[],decisions:[],steps:["Confirm event naming with the platform owner.","Add acceptance criteria for the audit event."],done:false}
];
const byId=id=>document.getElementById(id);
const safe=value=>String(value??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
let toastTimer;
function notify(message){const toast=byId("toast");toast.textContent=message;toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),2300)}
function riskStyle(risk){return risk==="High"?"high":risk==="Medium"?"medium":"low"}
function changeTab(tab){document.querySelectorAll(".tab").forEach(el=>el.classList.toggle("active",el.dataset.tab===tab));document.querySelectorAll(".view").forEach(el=>el.classList.toggle("active",el.id===tab));byId("view-title").textContent=tab==="overview"?"Overview":tab==="issues"?"Issue intelligence":"Smart handoffs";if(tab==="issues")renderIssues();if(tab==="handoffs")renderHandoffs()}
function inspectIssue(issue){byId("empty-state").hidden=true;const panel=byId("issue-detail");panel.hidden=false;const risks=issue.risks.length?issue.risks.map(([title,body,severity])=>`<div class="detail-risk ${severity}"><b>${safe(title)}</b><p>${safe(body)}</p></div>`).join(""):'<p>No obvious risk signals in this sample issue. This does not guarantee it is risk-free.</p>';const decisions=issue.decisions.length?issue.decisions.map(d=>`<p>“${safe(d)}”</p>`).join(""):'<p>No decision-related comments detected in this sample.</p>';panel.innerHTML=`<span class="detail-key">${safe(issue.key)} · ISSUE CONTEXT</span><h4>${safe(issue.title)}</h4><div class="detail-meta"><span>${safe(issue.status)}</span><span>${safe(issue.owner)}</span><span>${safe(issue.priority)} priority</span></div><div class="detail-block"><h5>DESCRIPTION</h5><p>${safe(issue.description)}</p><p><b>Due:</b> ${safe(issue.due)} · <b>Updated:</b> ${safe(issue.updated)}</p></div><div class="detail-block"><h5>RISK SIGNALS · ${issue.risks.length}</h5>${risks}</div><div class="detail-block"><h5>DECISIONS TO VERIFY</h5>${decisions}</div><div class="detail-block"><h5>SUGGESTED NEXT STEPS</h5>${issue.steps.map(step=>`<div class="next"><i>✓</i><span>${safe(step)}</span></div>`).join("")}</div><div class="detail-actions"><button class="btn primary" id="detail-handoff">Prepare handoff ↗</button><button class="btn light" id="detail-task">Preview follow-up task</button></div>`;byId("detail-handoff").addEventListener("click",()=>{changeTab("handoffs");makeHandoff(issue)});byId("detail-task").addEventListener("click",()=>showModal(issue))}
function renderPriority(){const ranked=[...issues].filter(i=>i.risk!=="Low").sort((a,b)=>({High:0,Medium:1}[a.risk]-({High:0,Medium:1}[b.risk])));byId("priority-list").innerHTML=ranked.slice(0,4).map(i=>`<button class="priority" data-key="${i.key}"><span><strong>${safe(i.key)} · ${safe(i.title)}</strong><small>${safe(i.owner)} · ${safe(i.status)}</small></span><span class="risk ${riskStyle(i.risk)}">${i.risk.toUpperCase()}</span></button>`).join("");byId("priority-list").querySelectorAll("[data-key]").forEach(btn=>btn.addEventListener("click",()=>{changeTab("issues");inspectIssue(issues.find(i=>i.key===btn.dataset.key))}))}
function renderIssues(){const query=(byId("search").value||"").toLowerCase(),filter=byId("filter").value;const visible=issues.filter(i=>(!query||[i.key,i.title,i.owner].join(" ").toLowerCase().includes(query))&&(filter==="all"||(filter==="risk"&&i.risk!=="Low")||(filter==="open"&&!i.done)||(filter==="done"&&i.done)));byId("issue-rows").innerHTML=visible.length?visible.map(i=>`<button class="issue-row" data-key="${i.key}"><span><strong>${safe(i.key)} · ${safe(i.title)}</strong><small>${safe(i.priority)} priority</small></span><span>${safe(i.status)}</span><span class="owner">${safe(i.owner)}</span><span class="risk ${riskStyle(i.risk)}">${i.risk.toUpperCase()}</span></button>`).join(""):'<p style="padding:12px;font-size:9px;color:#758195">No sample issues match that search.</p>';byId("issue-rows").querySelectorAll("[data-key]").forEach(btn=>btn.addEventListener("click",()=>inspectIssue(issues.find(i=>i.key===btn.dataset.key))))}
function renderHandoffs(){byId("handoff-options").innerHTML=issues.filter(i=>!i.done).map(i=>`<button class="handoff-option" data-key="${i.key}"><strong>${safe(i.key)} · ${safe(i.title)}</strong><small>${safe(i.owner)} · ${safe(i.risk)} risk</small></button>`).join("");byId("handoff-options").querySelectorAll("[data-key]").forEach(btn=>btn.addEventListener("click",()=>makeHandoff(issues.find(i=>i.key===btn.dataset.key))))}
function makeHandoff(issue){const lines=[`HANDOFF — ${issue.key}: ${issue.title}`,`Status: ${issue.status} | Owner: ${issue.owner} | Priority: ${issue.priority}`,`Objective: ${issue.description}`,"","RISK SIGNALS:",...(issue.risks.length?issue.risks.map(r=>"- "+r[0]+": "+r[1]):["- No obvious risk signals in this sample issue."]),"","DECISIONS TO VERIFY:",...(issue.decisions.length?issue.decisions.map(d=>"- "+d):["- No decision-related comments detected."]),"","SUGGESTED NEXT STEPS:",...issue.steps.map((s,n)=>(n+1)+". "+s),"","Reminder: signals are prompts for human verification, not proof."].join("\n");byId("handoff-output").hidden=false;byId("handoff-caption").textContent=issue.key+" · Review before sharing";byId("handoff-text").textContent=lines;byId("handoff-output").scrollIntoView({behavior:"smooth",block:"nearest"});notify("Handoff draft prepared")}
async function copyHandoff(){const text=byId("handoff-text").textContent;try{await navigator.clipboard.writeText(text);notify("Handoff copied to clipboard")}catch{const range=document.createRange();range.selectNodeContents(byId("handoff-text"));const selection=getSelection();selection.removeAllRanges();selection.addRange(range);notify("Select and copy the highlighted handoff")}}
function showModal(issue){byId("modal").hidden=false;byId("modal").querySelector("h3").textContent="Follow-up for "+issue.key}
function closeModal(){byId("modal").hidden=true}
document.querySelectorAll(".tab").forEach(btn=>btn.addEventListener("click",()=>changeTab(btn.dataset.tab)));
document.querySelectorAll("[data-goto]").forEach(btn=>btn.addEventListener("click",()=>changeTab(btn.dataset.goto)));
document.querySelectorAll("[data-issue]").forEach(btn=>btn.addEventListener("click",()=>{changeTab("issues");inspectIssue(issues.find(i=>i.key===btn.dataset.issue))}));
byId("search").addEventListener("input",renderIssues);byId("filter").addEventListener("change",renderIssues);
byId("copy").addEventListener("click",copyHandoff);byId("refresh").addEventListener("click",()=>{renderPriority();notify("Sample project snapshot refreshed")});
byId("close-modal").addEventListener("click",closeModal);byId("modal").addEventListener("click",event=>{if(event.target===byId("modal"))closeModal()});
byId("menu").addEventListener("click",()=>{const opened=byId("nav").classList.toggle("open");byId("menu").setAttribute("aria-expanded",String(opened))});
document.querySelectorAll("#nav a").forEach(link=>link.addEventListener("click",()=>byId("nav").classList.remove("open")));
renderPriority();renderIssues();renderHandoffs();


// Open the user's existing JoeyGPT app in an embedded panel. Its own
// Firebase sign-in and chat services remain hosted by JoeyGPT.
const joeyChatLayer = byId("joey-chat-layer");
const joeyChatFrame = byId("joey-chat-frame");
let lastJoeyOpener = null;

function openJoeyChat(event) {
  if (!joeyChatLayer || !joeyChatFrame) return;
  lastJoeyOpener = event?.currentTarget || document.activeElement;
  joeyChatLayer.hidden = false;
  joeyChatLayer.setAttribute("aria-hidden", "false");
  document.body.classList.add("joey-chat-open");
  if (joeyChatFrame.dataset.loaded !== "true") {
    joeyChatFrame.src = "https://joeygpt.netlify.app/";
    joeyChatFrame.dataset.loaded = "true";
  }
  byId("joey-chat-close")?.focus();
}

function closeJoeyChat() {
  if (!joeyChatLayer) return;
  joeyChatLayer.hidden = true;
  joeyChatLayer.setAttribute("aria-hidden", "true");
  document.body.classList.remove("joey-chat-open");
  lastJoeyOpener?.focus?.();
}

document.querySelectorAll("[data-open-joey]").forEach((button) => {
  button.addEventListener("click", openJoeyChat);
});
document.querySelectorAll("[data-close-joey]").forEach((button) => {
  button.addEventListener("click", closeJoeyChat);
});
byId("joey-chat-close")?.addEventListener("click", closeJoeyChat);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && joeyChatLayer && !joeyChatLayer.hidden) closeJoeyChat();
});
