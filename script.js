(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const scenes = ["intro", "court", "testimony", "jury", "ending"];
  const progress = { intro: 8, court: 28, testimony: 56, jury: 82, ending: 100 };
  let score = 0, currentWitness = 0, voting = false, soundOn = false, voiceOn = false, audioCtx;
  let typedTimer, toastTimer;

  const witnesses = [
    { name:"The Forest", icon:"🌲", source:"WITNESS 01 // BIOSPHERE", evidence:"EVIDENCE // THE BREATH OF WORLDS",
      quote:"“I have been breathing for this world since before your oldest stories. My green heart is growing quiet. But where one tree falls, a thousand seeds still wait.”",
      choices:[["ACKNOWLEDGE","“We hear you. We will protect what remains and restore what we have lost.”",3],["DEFLECT","“The cost of change is too high. Let the next generation decide.”",-2]] },
    { name:"The Ocean", icon:"🌊", source:"WITNESS 02 // HYDROSPHERE", evidence:"EVIDENCE // THE BLUE MEMORY",
      quote:"“I carry the rain, the breath, the cradle of life. You have filled my depths with what you wished to forget. Still, I return to every shore.”",
      choices:[["TAKE RESPONSIBILITY","“Our waste is ours to answer for. We will clean, protect, and give you room to recover.”",3],["LOOK AWAY","“The sea is too vast to change. What we do cannot matter.”",-2]] },
    { name:"The Atmosphere", icon:"☁️", source:"WITNESS 03 // SKY & CLIMATE", evidence:"EVIDENCE // A CHANGING SKY",
      quote:"“I am a fragile veil, not an endless shield. The heat you send upward does not disappear. It comes home in storms, in drought, in the seasons out of balance.”",
      choices:[["ACT ON EVIDENCE","“We accept the science. We will change the systems that are changing you.”",3],["QUESTION THE SIGNAL","“The warnings are inconvenient. We will wait until the proof is undeniable.”",-2]] },
    { name:"Wildlife", icon:"🦋", source:"WITNESS 04 // OTHER LIVES", evidence:"EVIDENCE // THE SILENT EXTINCTION",
      quote:"“We did not ask for your roads, your borders, your hunger. Our disappearance is not a footnote. It is a song ending before its time.”",
      choices:[["SHARE THE WORLD","“Your survival matters beyond what you provide us. We will make space for life to return.”",3],["PUT HUMANS FIRST","“Only human needs belong in this courtroom.”",-2]] },
    { name:"Future Generations", icon:"✨", source:"WITNESS 05 // TOMORROW", evidence:"EVIDENCE // A LETTER FROM THE FUTURE",
      quote:"“I am not here yet. I inherit the air you leave, the waters you keep, and the choices you make when no one is watching. Please let me inherit a chance.”",
      choices:[["MAKE A PROMISE","“We will act now, and hold ourselves accountable to the people who come after us.”",3],["LEAVE IT UNANSWERED","“The future is unknowable. We cannot be responsible for it.”",-2]] }
  ];

  function setScene(id) {
    $$(".scene").forEach(s => s.classList.toggle("active", s.id === id));
    $("#progressFill").style.width = progress[id] + "%";
    const i = scenes.indexOf(id);
    $("#progressCount").textContent = String(i + 1).padStart(2,"0") + " / 05";
    if (id !== "intro") playTone(220 + i * 70, .12, "sine");
    if (id === "court") narrate("The Court of the Cosmos is now in session. Judge Time presides. Humanity, you may call your witnesses.");
    if (id === "testimony") showWitness(currentWitness);
  }

  function typeText(el, text, speed = 24) {
    clearInterval(typedTimer); el.textContent = ""; let i = 0;
    typedTimer = setInterval(() => {
      el.textContent += text.charAt(i++);
      if (i >= text.length) clearInterval(typedTimer);
    }, speed);
  }

  function showWitness(index) {
    const w = witnesses[index];
    $("#witnessIcon").textContent = w.icon;
    $("#witnessSource").textContent = w.source;
    $("#witnessTitle").textContent = w.name;
    $("#evidenceTag").textContent = w.evidence;
    $("#witnessCounter").textContent = String(index + 1).padStart(2,"0") + " / 05";
    $$(".witness-tab").forEach((el, i) => el.classList.toggle("selected", i === index));
    typeText($("#witnessQuote"), w.quote, 21);
    $("#choiceGrid").innerHTML = w.choices.map((c, i) =>
      `<button class="choice" data-choice="${i}"><small>${c[0]}</small>${c[1]}</button>`
    ).join("");
  }

  function buildWitnessTabs() {
    $("#witnessList").innerHTML = witnesses.map((w, i) =>
      `<button class="witness-tab${i === 0 ? " selected" : ""}" data-witness="${i}">
        <span class="name">${String(i + 1).padStart(2,"0")} / ${w.name.toUpperCase()}</span><span class="symbol">${w.icon}</span>
      </button>`
    ).join("");
  }
  buildWitnessTabs();

  function narrate(text) {
    if (!voiceOn || !("speechSynthesis" in window)) return;
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = .88; utterance.pitch = .86; utterance.volume = .85;
    speechSynthesis.speak(utterance);
  }

  function playTone(freq = 440, duration = .13, type = "sine") {
    if (!soundOn) return;
    try {
      audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
      osc.type = type; osc.frequency.value = freq;
      gain.gain.setValueAtTime(.055, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(.001, audioCtx.currentTime + duration);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(); osc.stop(audioCtx.currentTime + duration);
    } catch (e) { /* Audio is an optional enhancement. */ }
  }

  function toast(message) {
    const el = $("#toast"); el.textContent = message; el.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("show"), 2300);
  }

  $("#beginBtn").addEventListener("click", () => { playTone(300,.25,"triangle"); setScene("court"); });
  $("#hearWitnesses").addEventListener("click", () => { currentWitness = 0; setScene("testimony"); });
  $("#introVoice").addEventListener("click", () => {
    voiceOn = true; $("#voiceBtn").classList.add("active"); $("#voiceBtn").setAttribute("aria-pressed","true");
    narrate("A living world stands accused. Humanity, the universe is waiting for your defense.");
  });
  $("#soundBtn").addEventListener("click", () => {
    soundOn = !soundOn; $("#soundBtn").classList.toggle("active", soundOn);
    $("#soundBtn").setAttribute("aria-pressed", soundOn);
    $("#soundBtn").textContent = soundOn ? "◖ SOUND ON" : "◖ SOUND OFF";
    if (soundOn) playTone(520,.18,"triangle");
  });
  $("#voiceBtn").addEventListener("click", () => {
    voiceOn = !voiceOn; $("#voiceBtn").classList.toggle("active", voiceOn);
    $("#voiceBtn").setAttribute("aria-pressed", voiceOn);
    if (!voiceOn && "speechSynthesis" in window) speechSynthesis.cancel();
    if (voiceOn) narrate("Narration enabled. The court is listening.");
  });

  $("#witnessList").addEventListener("click", e => {
    const tab = e.target.closest("[data-witness]"); if (!tab) return;
    currentWitness = Number(tab.dataset.witness); showWitness(currentWitness); playTone(380,.08);
  });
  $("#choiceGrid").addEventListener("click", e => {
    const button = e.target.closest("[data-choice]"); if (!button) return;
    const w = witnesses[currentWitness], choice = w.choices[Number(button.dataset.choice)];
    score += choice[2];
    playTone(choice[2] > 0 ? 620 : 170, .22, choice[2] > 0 ? "sine" : "sawtooth");
    narrate(choice[1]);
    button.classList.add("selected");
    toast(choice[2] > 0 ? "The jury notes your commitment." : "The jury remembers your response.");
    if (currentWitness < witnesses.length - 1) {
      setTimeout(() => { currentWitness++; showWitness(currentWitness); }, 850);
    } else {
      setTimeout(() => setScene("jury"), 950);
    }
  });

  $$(".vote-options button").forEach(button => button.addEventListener("click", () => {
    if (voting) return;
    voting = true;
    const plea = button.dataset.verdict;
    const base = plea === "good" ? 4 : plea === "neutral" ? 0 : -5;
    score += base;
    const status = $("#voteStatus"), planets = $$(".jury-planet"), pips = $$(".vote-pip");
    const names = ["Saturn","Neptune","Jupiter","Mars","Mercury"];
    const favorable = score >= 7 ? 5 : score >= 2 ? 3 : score >= -3 ? 2 : 0;
    const result = score >= 7 ? "Restoration is ordered. The jury believes Earth can heal." :
      score >= 2 ? "A conditional reprieve. Earth is granted time—and a final warning." :
      "The verdict is severe. Earth’s future is placed in humanity’s hands, without protection.";
    let n = 0;
    status.textContent = "The planets are casting their votes…";
    const timer = setInterval(() => {
      planets[n].classList.add("voted"); pips[n].classList.add("done");
      status.textContent = names[n] + " has cast a vote.";
      playTone(250 + n * 90, .12, "sine"); n++;
      if (n >= planets.length) {
        clearInterval(timer);
        setTimeout(() => finishTrial(result), 800);
      }
    }, 750);
  }));

  function finishTrial(result) {
    let title, text;
    if (score >= 7) {
      title = "A new dawn."; text = "The jury finds that Earth can recover—and that humanity must lead the repair. Restoration begins now. This is not an acquittal. It is a chance.";
    } else if (score >= 2) {
      title = "Time granted."; text = "The jury grants Earth a conditional reprieve. The planet will endure, but the promise of change must become more than words.";
    } else {
      title = "The last warning."; text = "The jury finds humanity’s defense wanting. Earth is not sentenced by the stars—but the consequences of inaction now belong to those who call it home.";
    }
    $("#endingTitle").textContent = title;
    $("#endingText").textContent = text + " " + result;
    $("#endingScore").textContent = "PLANETARY TRUST INDEX // " + Math.max(0, Math.min(100, 50 + score * 5)) + "%";
    setScene("ending");
    narrate(title + " " + text);
  }

  $("#downloadCert").addEventListener("click", () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1400; canvas.height = 950;
    const ctx = canvas.getContext("2d");
    const bg = ctx.createLinearGradient(0,0,1400,950);
    bg.addColorStop(0,"#101a37"); bg.addColorStop(.55,"#10132a"); bg.addColorStop(1,"#28203a");
    ctx.fillStyle = bg; ctx.fillRect(0,0,1400,950);
    ctx.strokeStyle = "rgba(255,215,148,.75)"; ctx.lineWidth = 3; ctx.strokeRect(35,35,1330,880);
    ctx.strokeStyle = "rgba(255,215,148,.25)"; ctx.lineWidth = 1; ctx.strokeRect(52,52,1296,846);
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffd794"; ctx.font = "600 30px Georgia"; ctx.fillText("✦  INTERSTELLAR TRIBUNAL  ✦",700,190);
    ctx.fillStyle = "#d9e8ff"; ctx.font = "24px Arial"; ctx.fillText("CERTIFICATE OF ADVOCACY",700,260);
    ctx.fillStyle = "#ffffff"; ctx.font = "56px Georgia"; ctx.fillText("Guardian of Earth",700,430);
    ctx.fillStyle = "#c1cce0"; ctx.font = "24px Arial";
    ctx.fillText("In recognition of your appearance on behalf of Terra • Sol III",700,510);
    ctx.fillText("and your defense of the living world.",700,554);
    ctx.strokeStyle = "rgba(255,215,148,.42)"; ctx.beginPath();ctx.moveTo(410,640);ctx.lineTo(990,640);ctx.stroke();
    ctx.fillStyle = "#ffd794";ctx.font = "18px Arial";ctx.fillText("JUDGE TIME  •  THE COSMIC COURT",700,686);
    ctx.fillStyle = "#8192b4";ctx.font = "16px Arial";ctx.fillText(new Date().toLocaleDateString(),700,820);
    const link = document.createElement("a"); link.download = "guardian-of-earth-certificate.png";
    link.href = canvas.toDataURL("image/png"); link.click();
    toast("Your certificate has been downloaded.");
  });

  $("#replayBtn").addEventListener("click", () => {
    score = 0; currentWitness = 0; voting = false;
    $$(".jury-planet").forEach(p => p.classList.remove("voted"));
    $$(".vote-pip").forEach(p => p.classList.remove("done"));
    $("#voteStatus").textContent = "The jury awaits your final plea.";
    setScene("intro");
  });

  // Mouse-driven parallax and gentle camera tilt.
  window.addEventListener("pointermove", e => {
    const x = (e.clientX / innerWidth - .5) * 2;
    const y = (e.clientY / innerHeight - .5) * 2;
    document.querySelector("#app").style.setProperty("--mx", x.toFixed(3));
    document.querySelector("#app").style.setProperty("--my", y.toFixed(3));
  }, { passive:true });

  // Lightweight starfield, meteors, and drifting cosmic dust.
  const canvas = $("#sky"), ctx = canvas.getContext("2d");
  let w, h, stars = [], dust = [], meteors = [];
  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight; canvas.width = w*dpr; canvas.height = h*dpr;
    canvas.style.width = w+"px"; canvas.style.height = h+"px"; ctx.setTransform(dpr,0,0,dpr,0,0);
    stars = Array.from({length:Math.min(260, Math.floor(w*h/5200))}, () => ({
      x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.25+.2,a:Math.random()*.65+.12,p:Math.random()*6
    }));
    dust = Array.from({length:45}, () => ({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.7+.3,v:Math.random()*.22+.04,a:Math.random()*.25+.08}));
  }
  function draw() {
    ctx.clearRect(0,0,w,h);
    const t = performance.now()*.001;
    for (const s of stars) {
      ctx.globalAlpha = s.a*(.72 + Math.sin(t+s.p)*.28);
      ctx.fillStyle = "#d8eaff"; ctx.beginPath(); ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill();
    }
    for (const d of dust) {
      d.y -= d.v; if (d.y < -4) { d.y = h+4; d.x = Math.random()*w; }
      ctx.globalAlpha=d.a;ctx.fillStyle="#91dbff";ctx.beginPath();ctx.arc(d.x,d.y,d.r,0,Math.PI*2);ctx.fill();
    }
    if (Math.random() < .006 && meteors.length < 2) meteors.push({x:Math.random()*w*.9,y:Math.random()*h*.45,v:8+Math.random()*6,life:0});
    meteors = meteors.filter(m => m.life < 24);
    for (const m of meteors) {
      m.x += m.v; m.y += m.v*.42; m.life++;
      const g = ctx.createLinearGradient(m.x-110,m.y-45,m.x,m.y);
      g.addColorStop(0,"transparent");g.addColorStop(1,"rgba(177,231,255,.78)");
      ctx.globalAlpha = Math.max(0,1-m.life/24);ctx.strokeStyle=g;ctx.lineWidth=1.4;
      ctx.beginPath();ctx.moveTo(m.x-110,m.y-45);ctx.lineTo(m.x,m.y);ctx.stroke();
    }
    ctx.globalAlpha=1;requestAnimationFrame(draw);
  }
  addEventListener("resize", resize); resize(); draw();
})();
