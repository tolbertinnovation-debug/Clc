/* ==========================================================================
   Christ Laborers Church — "Ask Christ Laborers" chat assistant
   Helps visitors (service times, location, joining, giving) and shares the
   Gospel. Self-contained: adds its own button, panel and styles to the page.

   AI answers come from Grandpa AI through the small server in chat-server/
   (see CHAT_CONFIG below). When it is not set up or cannot be reached, the
   assistant still answers from the built-in church facts and Gospel guide.
   ========================================================================== */
(function () {
  "use strict";

  /* ---------------- Settings ---------------- */
  var CHAT_CONFIG = {
    // Address of the chat server in chat-server/ (deployed on Vercel), e.g.
    // "https://clc-chat.vercel.app/api/ask". It holds the Grandpa AI key, so
    // no key is ever in this file. Leave empty to use only the built-in answers.
    endpoint: "https://clc-chat-server.vercel.app/api/ask",
    maxHistory: 12,
    // Give up on the AI after this long and use the built-in answer instead.
    timeoutMs: 40000
  };
  // Grandpa AI's own voice: read answers aloud and understand spoken questions.
  // Same server, next to /api/ask. Leave empty to use the device's own voice.
  CHAT_CONFIG.speakEndpoint = CHAT_CONFIG.endpoint.replace(/\/ask$/, "/speak");
  CHAT_CONFIG.listenEndpoint = CHAT_CONFIG.endpoint.replace(/\/ask$/, "/listen");

  var WHATSAPP = "231779230549";
  var ICON = "assets/img/chat-jesus-96.webp", ICON_2X = "assets/img/chat-jesus-192.webp";

  /* ---------------- Built-in answers (work with no API) ---------------- */
  var GOSPEL =
    "**The Good News of Jesus Christ**\n\n" +
    "1. **God loves you.** \"For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.\" (John 3:16)\n\n" +
    "2. **We have all sinned.** \"For all have sinned, and come short of the glory of God.\" (Romans 3:23) Sin separates us from God, and \"the wages of sin is death.\" (Romans 6:23)\n\n" +
    "3. **Jesus paid the price.** \"God commendeth his love toward us, in that, while we were yet sinners, Christ died for us.\" (Romans 5:8) He was buried and rose again on the third day. (1 Corinthians 15:3-4)\n\n" +
    "4. **Receive Him by faith.** \"If thou shalt confess with thy mouth the Lord Jesus, and shalt believe in thine heart that God hath raised him from the dead, thou shalt be saved.\" (Romans 10:9) Salvation is a gift of grace, not earned by works. (Ephesians 2:8-9)\n\n" +
    "Would you like to pray to receive Jesus today? Tap **\"I want to receive Jesus\"** below.";

  var PRAYER =
    "Praise God! You can pray this from your heart:\n\n" +
    "*\"Lord Jesus, I believe You are the Son of God, that You died for my sins and rose again. I am sorry for my sins and I turn from them. I receive You now as my Lord and Saviour. Fill me with Your Holy Spirit and help me follow You all my days. Amen.\"*\n\n" +
    "If you prayed this, heaven rejoices with you (Luke 15:10)! Next steps:\n" +
    "- Tell a pastor: [message us on WhatsApp](https://wa.me/" + WHATSAPP + "?text=Hello%2C%20I%20just%20gave%20my%20life%20to%20Jesus%20and%20would%20like%20to%20talk%20to%20a%20pastor.)\n" +
    "- Join us Sunday at 10:00 AM, Woodcamp/Pipeline Area, Paynesville\n" +
    "- Grow in the Equipping The Saints class, every Monday at 4:00 PM ([details](discipleship.html))";

  var FAQ = [
    { k: ["time", "service", "sunday", "worship", "when", "wednesday", "schedule", "mass"],
      a: "Our gatherings:\n- **Sunday** Divine Worship Service, 10:00 AM\n- **Monday** Equipping The Saints discipleship, 4:00 PM\n- **Wednesday** Midweek Prayer & Word, 5:00 PM\n\nEveryone is welcome! See [Events](events.html) for the yearly calendar." },
    { k: ["where", "location", "address", "direction", "map", "find you", "located"],
      a: "We worship at the **Woodcamp/Pipeline Area, Paynesville, Liberia**. The Monday discipleship class meets at the Great Commission Christian University Campus, Pipeline Supermarket. See the map on our [Contact page](contact.html), or call +231 779 230 549 for directions." },
    { k: ["disciple", "class", "equipping", "monday", "school", "learn", "bible study", "train"],
      a: "**Equipping The Saints** is our School of Discipleship, Leadership and Ministry, every **Monday at 4:00 PM** at the Great Commission Christian University Campus, Pipeline Supermarket, Paynesville. It is open to every believer who wants to grow. [Learn more](discipleship.html) or [register on WhatsApp](https://wa.me/" + WHATSAPP + "?text=Hello%2C%20I%20would%20like%20to%20join%20the%20Equipping%20The%20Saints%20discipleship%20class.)." },
    { k: ["give", "donat", "tithe", "offering", "partner", "support", "money"],
      a: "Thank you for your heart to give! See the ways to give and partner on our [Give & Partner page](give.html), or [message us on WhatsApp](https://wa.me/" + WHATSAPP + "?text=Hello%2C%20I%20would%20like%20to%20partner%20with%20Christ%20Laborers%20Church.)." },
    { k: ["join", "member", "become", "belong"],
      a: "We would love to have you! Start by visiting on Sunday at 10:00 AM, then follow the membership steps on our [Join page](join.html)." },
    { k: ["contact", "phone", "call", "email", "whatsapp", "number", "reach"],
      a: "Call or WhatsApp **+231 779 230 549** or **+231 886 712 712**, or email **christlaborers@gmail.com**. More on our [Contact page](contact.html)." },
    { k: ["pray for", "prayer request", "need prayer", "pray with", "sick", "help me"],
      a: "We would be honoured to pray with you. Send your prayer request to our pastors [on WhatsApp](https://wa.me/" + WHATSAPP + "?text=Hello%2C%20I%20have%20a%20prayer%20request%3A%20) or through the prayer form on the [Give page](give.html). \"Cast all your care upon him; for he careth for you.\" (1 Peter 5:7)" },
    { k: ["bishop", "founder", "pastor", "leader", "togbah", "who started", "founded"],
      a: "Christ Laborers was founded on **March 10, 2020** by **Bishop Ishmael L. Togbah** and his wife, **Reverend Mrs. Francess D. Togbah**. Meet the bishops and clergy on our [Leadership page](leadership.html)." },
    { k: ["anglican", "denomination", "believe", "doctrine", "about the church", "wac"],
      a: "We are a Christ-centered, Spirit-filled, mission-minded and service-oriented church, a member of the **Worldwide Anglican Church**, National Diocese of Liberia. Read our history and beliefs on the [About page](about.html)." },
    { k: ["ministr", "youth", "women", "men's", "children", "choir", "serve", "volunteer"],
      a: "We have 25 ministries and departments where you can grow and serve. Explore them on our [Ministries page](ministries.html)." },
    { k: ["receive jesus", "accept jesus", "be saved", "give my life", "born again", "pray the prayer"],
      a: PRAYER },
    { k: ["gospel", "salvation", "saved", "jesus", "heaven", "sin", "eternal life", "god", "christ", "cross"],
      a: GOSPEL }
  ];

  function localAnswer(text) {
    var t = text.toLowerCase();
    for (var i = 0; i < FAQ.length; i++) {
      for (var j = 0; j < FAQ[i].k.length; j++) {
        if (t.indexOf(FAQ[i].k[j]) !== -1) return FAQ[i].a;
      }
    }
    return "Thank you for your message! I can help with **service times**, **location**, **discipleship class**, **joining**, **giving** and **prayer**, and I would love to share **the Good News of Jesus**. For anything else, a pastor is happy to help [on WhatsApp](https://wa.me/" + WHATSAPP + ") or at +231 779 230 549.";
  }

  /* ---------------- AI answers (through the chat server) ---------------- */
  function askAI(history) {
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = ctrl && setTimeout(function () { ctrl.abort(); }, CHAT_CONFIG.timeoutMs);
    return fetch(CHAT_CONFIG.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history.slice(-CHAT_CONFIG.maxHistory) }),
      signal: ctrl ? ctrl.signal : undefined
    })
      .finally(function () { clearTimeout(timer); })
      .then(function (r) { return r.json().then(function (d) { if (!r.ok || !d.answer) throw new Error(d.error || "HTTP " + r.status); return d.answer; }); });
  }

  /* ---------------- Rendering helpers ---------------- */
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function md(s) {
    var html = esc(s)
      .replace(/\[([^\]]+)\]\(((?:https?:\/\/|[a-z0-9-]+\.html)[^)\s]*)\)/gi, function (_, label, url) {
        var ext = /^https?:/.test(url);
        return '<a href="' + url + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + ">" + label + "</a>";
      })
      .replace(/`([^`\n]+)`/g, "<strong>$1</strong>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
    var out = [], list = null;
    html.split("\n").forEach(function (line) {
      var m = line.match(/^\s*(?:[-•]|\d+\.)\s+(.*)$/);
      var ordered = /^\s*\d+\./.test(line);
      if (m) {
        var tag = ordered ? "ol" : "ul";
        if (!list || list.tag !== tag) { if (list) out.push("</" + list.tag + ">"); list = { tag: tag }; out.push("<" + tag + ">"); }
        out.push("<li>" + m[1] + "</li>");
      } else {
        if (list) { out.push("</" + list.tag + ">"); list = null; }
        var h = line.match(/^\s*#{1,6}\s+(.*)$/);
        if (h) out.push('<p class="clc-h"><strong>' + h[1] + "</strong></p>");
        else if (line.trim()) out.push("<p>" + line + "</p>");
      }
    });
    if (list) out.push("</" + list.tag + ">");
    return out.join("");
  }

  /* ---------------- Audio: read answers aloud, speak questions ---------------- */
  var synth = window.speechSynthesis;
  var Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  var speakingBtn = null;
  var CAN_RECORD = !!(CHAT_CONFIG.listenEndpoint && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);

  // Is Grandpa's voice online? A quick, free check when the chat opens (no
  // credit is used). If it is not, the phone's own voice is used straight away,
  // so Listen answers at once, also on iPhones, which only speak right after a tap.
  var grandpaVoice = { speak: !!CHAT_CONFIG.speakEndpoint, listen: CAN_RECORD };
  var VOICE_KEY = "clcGrandpaVoice";
  function checkGrandpaVoice() {
    if (!CHAT_CONFIG.speakEndpoint) return;
    try {
      var saved = JSON.parse(sessionStorage.getItem(VOICE_KEY) || "null");
      if (saved && Date.now() - saved.t < 5 * 60 * 1000) { apply(saved); return; }
    } catch (e) {}
    function probe(url) {
      // The server answers a GET with "use POST" (405); a missing address gives 404.
      return fetch(url, { method: "GET", cache: "no-store" })
        .then(function (r) { return r.status !== 404; })
        .catch(function () { return false; });
    }
    function apply(v) {
      grandpaVoice.speak = v.speak;
      grandpaVoice.listen = CAN_RECORD && v.listen;
    }
    Promise.all([probe(CHAT_CONFIG.speakEndpoint), probe(CHAT_CONFIG.listenEndpoint)]).then(function (res) {
      var v = { speak: res[0], listen: res[1], t: Date.now() };
      apply(v);
      try { sessionStorage.setItem(VOICE_KEY, JSON.stringify(v)); } catch (e) {}
    });
  }

  function plainText(markdown) {
    return markdown
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/[*_`#>]/g, "")
      .replace(/\s*\n+\s*/g, ". ")
      .replace(/\.\s*\./g, ".")
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "")
      .replace(/\+231 ?(\d{3}) ?(\d{3}) ?(\d{3})/g, "plus 2 3 1, $1, $2, $3")
      .trim();
  }
  // A warm, older-sounding male voice where the device has one ("Grandpa"):
  // male voices first, then the clearest English voice, spoken a little
  // slower and deeper. Voice names differ by phone and browser.
  var MALE = /\b(male|man|guy|david|mark|george|james|daniel|arthur|aaron|alex|fred|oliver|thomas|ryan|eric|brian|christopher|andrew|roger|steffan|william|liam|abeo|chilemba|ezinne?)\b|-x-(iol|iom|tpd|gbd|rjs)-|en-ng-x-tfb/i;
  var FEMALE = /\b(female|woman|zira|susan|hazel|samantha|karen|moira|tessa|victoria|fiona|serena|kate|libby|sonia|aria|jenny|emma|ava|michelle)\b/i;
  var GOOD = /google|natural|neural|online|premium|enhanced/i;
  function pickVoice() {
    var voices = synth.getVoices().filter(function (v) { return /^en/i.test(v.lang || ""); });
    if (!voices.length) return null;
    function score(v) {
      var lang = (v.lang || "").replace("_", "-");
      var n = v.name + " " + (v.voiceURI || "");
      var sc = 0;
      if (MALE.test(n)) sc += 100;
      if (FEMALE.test(n)) sc -= 100;
      if (GOOD.test(n)) sc += 20;
      if (/^en-NG/i.test(lang)) sc += 15; else if (/^en-GB/i.test(lang)) sc += 10; else if (/^en-US/i.test(lang)) sc += 8;
      if (v.localService) sc += 2;
      return sc;
    }
    return voices.slice().sort(function (a, b) { return score(b) - score(a); })[0];
  }

  // Long text is spoken in short pieces: some phones stop reading after ~15 seconds otherwise.
  function chunks(text) {
    var parts = text.match(/[^.!?;:]+[.!?;:]*/g) || [text], out = [], cur = "";
    parts.forEach(function (p) {
      if ((cur + p).length > 180 && cur) { out.push(cur); cur = ""; }
      cur += p;
    });
    if (cur.trim()) out.push(cur);
    return out;
  }
  function setListenState(btn, state) {   // state: false, "loading" or true
    if (!btn) return;
    btn.classList.toggle("clc-on", state === true);
    btn.classList.toggle("clc-loading", state === "loading");
    btn.setAttribute("aria-pressed", state ? "true" : "false");
    btn.querySelector("span").textContent = state === "loading" ? "Loading…" : state ? "Stop" : "Listen";
  }

  // One shared player. Phones only let a page play sound right after a tap,
  // so it is "unlocked" with a silent sound during the tap, before the voice arrives.
  var player = window.Audio ? new Audio() : null;
  var SILENT = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
  function unlockAudio() {
    if (!player || player.dataset.unlocked) return;
    player.dataset.unlocked = "1";
    try { player.src = SILENT; var pr = player.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {}
  }
  var speakToken = 0;

  function stopSpeaking() {
    speakToken++;
    if (synth) synth.cancel();
    if (player) { player.pause(); player.onended = player.onerror = null; }
    setListenState(speakingBtn, false);
    speakingBtn = null;
  }
  function done(btn) { if (speakingBtn === btn) { setListenState(btn, false); speakingBtn = null; } }

  function speak(markdown, btn) {
    stopSpeaking();
    var text = plainText(markdown);
    if (!text) return;
    speakingBtn = btn || null;
    if (!CHAT_CONFIG.speakEndpoint || !player || !grandpaVoice.speak) return deviceSpeak(text, btn);
    var token = speakToken;
    var cached = btn && btn.dataset.audio;
    setListenState(btn, cached ? true : "loading");
    var got = cached ? Promise.resolve(cached) : fetch(CHAT_CONFIG.speakEndpoint, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: text })
    }).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.blob(); })
      .then(function (blob) { var url = URL.createObjectURL(blob); if (btn) btn.dataset.audio = url; return url; });
    got.then(function (url) {
      if (token !== speakToken) return;          // stopped or replaced meanwhile
      setListenState(btn, true);
      player.onended = function () { done(btn); };
      player.onerror = function () { done(btn); };
      player.src = url;
      return player.play();
    }).catch(function (e) {
      if (token !== speakToken) return;
      console.warn("Grandpa voice unavailable, using the device voice:", e);
      grandpaVoice.speak = false;
      deviceSpeak(text, btn);
    });
  }

  function deviceSpeak(text, btn) {
    if (!synth) { done(btn); return; }
    var pieces = chunks(text);
    if (!pieces.length) return;
    var voice = pickVoice();
    setListenState(btn, true);
    pieces.forEach(function (piece, i) {
      var u = new SpeechSynthesisUtterance(piece);
      if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = "en-US";
      u.rate = 0.88;   // unhurried, like an elder telling a story
      u.pitch = 0.8;   // a little deeper
      if (i === pieces.length - 1) u.onend = u.onerror = function () { done(btn); };
      synth.speak(u);
    });
  }
  if (synth && synth.getVoices && !synth.getVoices().length && "onvoiceschanged" in synth) synth.onvoiceschanged = function () {};

  var SPEAKER_ICON = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>';
  var MIC_ICON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5M8 22h8"/></svg>';

  /* ---------------- Styles ---------------- */
  var css = [
    ".clc-chat-btn{position:fixed;right:20px;bottom:20px;z-index:250;display:flex;align-items:center;gap:10px;padding:6px 20px 6px 6px;border:0;border-radius:999px;background:var(--gold,#f4b400);color:var(--navy,#0b1b3f);font:700 16px/1 var(--sans,system-ui);box-shadow:0 14px 34px -10px rgba(11,27,63,.55);cursor:pointer;transition:transform .2s}",
    ".clc-chat-btn:hover{transform:translateY(-2px)}",
    ".clc-chat-btn img{width:52px;height:52px;border-radius:50%;box-shadow:0 0 0 2px #fff}",
    ".clc-chat-btn[aria-expanded=true]{display:none}",
    ".clc-chat{position:fixed;right:20px;bottom:20px;z-index:260;width:min(400px,calc(100vw - 24px));height:min(620px,calc(100dvh - 40px));display:flex;flex-direction:column;background:#fff;border-radius:22px;overflow:hidden;box-shadow:0 30px 80px -20px rgba(11,27,63,.55);font-family:var(--sans,system-ui);color:var(--ink,#141a2a)}",
    ".clc-chat[hidden]{display:none}",
    ".clc-chat-head{display:flex;align-items:center;gap:12px;padding:14px 16px;background:linear-gradient(135deg,var(--navy,#0b1b3f),var(--blue,#1a3fb0));color:#fff}",
    ".clc-chat-head img{width:46px;height:46px;border-radius:50%;box-shadow:0 0 0 2px var(--gold,#f4b400)}",
    ".clc-chat-head strong{display:block;font-family:var(--serif,Georgia);font-size:18px;line-height:1.2}",
    ".clc-chat-head span{font-size:13px;opacity:.8}",
    ".clc-chat-close{margin-left:auto;background:rgba(255,255,255,.14);border:0;color:#fff;width:36px;height:36px;border-radius:50%;font-size:22px;line-height:1;cursor:pointer}",
    ".clc-chat-log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:12px;background:var(--ivory,#fbf8f1)}",
    ".clc-msg{max-width:88%;padding:11px 14px;border-radius:16px;font-size:15px;line-height:1.55;word-wrap:break-word}",
    ".clc-msg p{margin:0 0 .6em}.clc-msg p:last-child{margin:0}",
    ".clc-msg ul,.clc-msg ol{margin:.3em 0 .6em;padding-left:1.25em}.clc-msg li{margin:.25em 0}",
    ".clc-msg .clc-h{margin-top:.9em;font-family:var(--serif,Georgia);font-size:16.5px;color:var(--navy,#0b1b3f)}",
    ".clc-msg a{color:var(--blue,#1a3fb0);font-weight:600}",
    ".clc-bot{align-self:flex-start;background:#fff;border:1px solid var(--line,#e4e1d8);border-bottom-left-radius:6px}",
    ".clc-user{align-self:flex-end;background:var(--navy,#0b1b3f);color:#fff;border-bottom-right-radius:6px}",
    ".clc-wait{display:flex;flex-direction:column;gap:9px;min-width:210px}",
    ".clc-wait-top{display:flex;align-items:center;gap:10px}",
    ".clc-typing{display:inline-flex;gap:5px;padding:7px 10px;border-radius:999px;background:var(--blue-soft,#e8eefc)}",
    ".clc-typing i{width:8px;height:8px;border-radius:50%;background:var(--blue,#1a3fb0);animation:clcDot 1.2s infinite ease-in-out}",
    ".clc-typing i:nth-child(2){animation-delay:.15s;background:var(--gold,#f4b400)}.clc-typing i:nth-child(3){animation-delay:.3s;background:var(--red,#c8102e)}",
    "@keyframes clcDot{0%,60%,100%{opacity:.35;transform:none}30%{opacity:1;transform:translateY(-4px)}}",
    ".clc-wait-text{font-size:14px;color:var(--muted,#5b6478);font-weight:600;transition:opacity .25s}",
    ".clc-wait-text.clc-fade{opacity:0}",
    ".clc-lines{display:flex;flex-direction:column;gap:7px}",
    ".clc-lines span{height:9px;border-radius:6px;background:linear-gradient(90deg,#eef0f5 0%,#f8f9fc 40%,#eef0f5 80%);background-size:300% 100%;animation:clcShimmer 1.4s infinite linear}",
    ".clc-lines span:nth-child(1){width:92%}.clc-lines span:nth-child(2){width:78%}.clc-lines span:nth-child(3){width:56%}",
    "@keyframes clcShimmer{from{background-position:100% 0}to{background-position:-50% 0}}",
    ".clc-msg.clc-in{animation:clcIn .35s ease both}",
    "@keyframes clcIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}",
    ".clc-chat-head .clc-status{display:inline-flex;align-items:center;gap:6px}",
    ".clc-chat-head .clc-status::before{content:\"\";width:8px;height:8px;border-radius:50%;background:#4ade80;box-shadow:0 0 0 3px rgba(74,222,128,.25)}",
    ".clc-chat.clc-busy .clc-chat-head .clc-status::before{background:var(--gold,#f4b400);box-shadow:0 0 0 3px rgba(244,180,0,.3);animation:clcPulse 1s infinite}",
    "@keyframes clcPulse{50%{opacity:.4}}",
    ".clc-chat-form button .clc-spin{display:none;width:20px;height:20px;border:2.5px solid rgba(11,27,63,.25);border-top-color:var(--navy,#0b1b3f);border-radius:50%;animation:clcSpin .8s linear infinite}",
    ".clc-chat.clc-busy .clc-chat-form .clc-send svg{display:none}.clc-chat.clc-busy .clc-chat-form .clc-send .clc-spin{display:block}",
    "@keyframes clcSpin{to{transform:rotate(360deg)}}",
    ".clc-chips{display:flex;flex-wrap:wrap;gap:8px;padding:10px 16px 0;background:var(--ivory,#fbf8f1)}",
    ".clc-chips button{border:1px solid var(--line,#e4e1d8);background:#fff;color:var(--navy,#0b1b3f);border-radius:999px;padding:7px 12px;font:600 13px/1.2 var(--sans,system-ui);cursor:pointer}",
    ".clc-chips button:hover{border-color:var(--gold,#f4b400);background:var(--gold-soft,#ffe08a)}",
    ".clc-chat-form{display:flex;gap:8px;padding:12px;background:var(--ivory,#fbf8f1);border-top:1px solid var(--line,#e4e1d8)}",
    ".clc-chat-form textarea{flex:1;resize:none;border:1px solid var(--line,#e4e1d8);border-radius:14px;padding:11px 13px;font:15px/1.4 var(--sans,system-ui);max-height:110px;background:#fff;color:inherit}",
    ".clc-chat-form button{border:0;border-radius:14px;background:var(--gold,#f4b400);color:var(--navy,#0b1b3f);width:48px;cursor:pointer;display:grid;place-items:center}",
    ".clc-chat-form button:disabled{opacity:.5;cursor:default}",
    ".clc-chat-form .clc-mic{background:#fff;border:1px solid var(--line,#e4e1d8);color:var(--navy,#0b1b3f)}",
    ".clc-chat-form .clc-mic.clc-on{background:var(--red,#c8102e);border-color:var(--red,#c8102e);color:#fff;animation:clcMic 1.2s infinite}",
    "@keyframes clcMic{0%{box-shadow:0 0 0 0 rgba(200,16,46,.45)}100%{box-shadow:0 0 0 12px rgba(200,16,46,0)}}",
    ".clc-listen{display:inline-flex;align-items:center;gap:6px;margin-top:8px;padding:5px 11px;border:1px solid var(--line,#e4e1d8);border-radius:999px;background:var(--ivory,#fbf8f1);color:var(--navy,#0b1b3f);font:700 12.5px/1 var(--sans,system-ui);cursor:pointer}",
    ".clc-listen:hover{border-color:var(--gold,#f4b400)}",
    ".clc-listen.clc-on{background:var(--navy,#0b1b3f);border-color:var(--navy,#0b1b3f);color:#fff}",
    ".clc-listen.clc-on svg,.clc-listen.clc-loading svg{animation:clcPulse 1s infinite}",
    ".clc-listen.clc-loading{opacity:.75;cursor:progress}",
    ".clc-chat-form .clc-mic.clc-wait{opacity:.6;cursor:progress}",
    ".clc-rec{display:none;position:absolute;left:24px;top:50%;transform:translateY(-50%);font:700 13px/1 var(--sans,system-ui);color:var(--red,#c8102e);pointer-events:none}",
    ".clc-chat-form{position:relative}",
    ".clc-chat-note{padding:0 14px 10px;font-size:11.5px;color:var(--muted,#5b6478);background:var(--ivory,#fbf8f1);text-align:center}",
    "@media (max-width:520px){.clc-chat.clc-started .clc-chips{display:none}.clc-chat{right:0;bottom:0;width:100vw;height:100dvh;border-radius:0}.clc-chat-btn{right:14px;bottom:14px;padding:4px}.clc-chat-btn img{width:60px;height:60px}.clc-chat-btn .clc-label{display:none}}",
    ".clc-bubble{position:fixed;right:20px;bottom:98px;z-index:250;max-width:260px;padding:13px 38px 13px 15px;background:#fff;color:var(--ink,#141a2a);border-radius:18px 18px 6px 18px;box-shadow:0 18px 40px -14px rgba(11,27,63,.5);font:500 15px/1.45 var(--sans,system-ui);cursor:pointer;animation:clcPop .35s var(--ease,ease) both}",
    ".clc-bubble[hidden]{display:none}",
    ".clc-bubble strong{display:block;color:var(--navy,#0b1b3f);font-weight:800;margin-bottom:2px}",
    ".clc-bubble::after{content:\"\";position:absolute;right:26px;bottom:-7px;width:14px;height:14px;background:#fff;transform:rotate(45deg);border-radius:0 0 4px 0}",
    ".clc-bubble-x{position:absolute;top:6px;right:6px;width:28px;height:28px;border:0;border-radius:50%;background:var(--ivory,#fbf8f1);color:var(--muted,#5b6478);font-size:18px;line-height:1;cursor:pointer}",
    "@keyframes clcPop{from{opacity:0;transform:translateY(10px) scale(.96)}to{opacity:1;transform:none}}",
    "@media (max-width:520px){.clc-bubble{right:14px;bottom:96px;max-width:min(260px,calc(100vw - 28px))}}",
    "@media (prefers-reduced-motion:reduce){.clc-typing i,.clc-lines span,.clc-msg.clc-in,.clc-chat-head .clc-status::before,.clc-chat-form button .clc-spin,.clc-chat-form .clc-mic.clc-on,.clc-listen.clc-on svg{animation:none}.clc-chat-btn{transition:none}.clc-bubble{animation:none}}"
  ].join("");

  /* ---------------- Build the widget ---------------- */
  function init() {
    var style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);

    var btn = document.createElement("button");
    btn.className = "clc-chat-btn";
    btn.type = "button";
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-controls", "clc-chat");
    btn.setAttribute("aria-label", "Ask us anything: open chat");
    btn.innerHTML = '<img src="' + ICON + '" srcset="' + ICON + ' 1x, ' + ICON_2X + ' 2x" width="52" height="52" alt=""><span class="clc-label">Ask us anything</span>';

    var panel = document.createElement("section");
    panel.className = "clc-chat";
    panel.id = "clc-chat";
    panel.hidden = true;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Chat with Christ Laborers Church");
    panel.innerHTML =
      '<div class="clc-chat-head"><img src="' + ICON + '" srcset="' + ICON + ' 1x, ' + ICON_2X + ' 2x" width="46" height="46" alt=""><div><strong>Ask Christ Laborers</strong><span class="clc-status">Online · Church help &amp; the Good News</span></div>' +
      '<button class="clc-chat-close" type="button" aria-label="Close chat">×</button></div>' +
      '<div class="clc-chat-log" aria-live="polite"></div>' +
      '<div class="clc-chips"></div>' +
      '<form class="clc-chat-form"><label class="clc-sr" for="clc-input" style="position:absolute;left:-9999px">Your message</label>' +
      '<textarea id="clc-input" rows="1" placeholder="Type your question…" maxlength="1000"></textarea>' +
      ((CAN_RECORD || Recognition) ? '<button class="clc-mic" type="button" aria-label="Speak your question" aria-pressed="false">' + MIC_ICON + '</button>' : '') +
      '<button class="clc-send" type="submit" aria-label="Send"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg><span class="clc-spin" aria-hidden="true"></span></button></form>' +
      '<div class="clc-chat-note">Answers and voice by Grandpa AI. For personal matters, talk to a pastor on WhatsApp.</div>';

    var bubble = document.createElement("div");
    bubble.className = "clc-bubble";
    bubble.hidden = true;
    bubble.innerHTML = '<strong>God bless you! 👋</strong>Have a question about Jesus or our church? Tap here and ask me.' +
      '<button class="clc-bubble-x" type="button" aria-label="Hide message">×</button>';

    document.body.appendChild(btn);
    document.body.appendChild(bubble);
    document.body.appendChild(panel);

    var log = panel.querySelector(".clc-chat-log");
    var chips = panel.querySelector(".clc-chips");
    var form = panel.querySelector("form");
    var input = panel.querySelector("textarea");
    var send = form.querySelector(".clc-send");
    var history = [];
    var busy = false;

    function addListen(el, text) {
      if (!synth && !(CHAT_CONFIG.speakEndpoint && player)) return;
      var b = document.createElement("button");
      b.type = "button";
      b.className = "clc-listen";
      b.setAttribute("aria-pressed", "false");
      b.innerHTML = SPEAKER_ICON + "<span>Listen</span>";
      b.addEventListener("click", function () { unlockAudio(); if (speakingBtn === b) stopSpeaking(); else speak(text, b); });
      el.appendChild(b);
      return b;
    }

    function add(role, text) {
      var el = document.createElement("div");
      el.className = "clc-msg " + (role === "user" ? "clc-user" : "clc-bot");
      if (role === "user") el.textContent = text; else { el.innerHTML = md(text); if (text) addListen(el, text); }
      log.appendChild(el);
      log.scrollTop = log.scrollHeight;
      return el;
    }

    var SUGGEST = ["Service times", "Where are you located?", "What is the Gospel?", "I want to receive Jesus", "Join discipleship class", "Prayer request"];
    SUGGEST.forEach(function (s) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = s;
      b.addEventListener("click", function () { ask(s); });
      chips.appendChild(b);
    });

    function ask(text, byVoice) {
      text = text.trim();
      if (!text || busy) return;
      busy = true;
      stopSpeaking();
      send.disabled = true;
      panel.classList.add("clc-started");
      add("user", text);
      history.push({ role: "user", content: text });
      var status = panel.querySelector(".clc-status");
      panel.classList.add("clc-busy");
      log.setAttribute("aria-busy", "true");
      status.textContent = "Typing…";
      var wait = add("bot", "");
      wait.innerHTML = '<div class="clc-wait" role="status"><div class="clc-wait-top"><span class="clc-typing" aria-hidden="true"><i></i><i></i><i></i></span>' +
        '<span class="clc-wait-text">Thinking about your question…</span></div>' +
        '<div class="clc-lines" aria-hidden="true"><span></span><span></span><span></span></div></div>';
      var waitText = wait.querySelector(".clc-wait-text");
      var steps = [[3500, "Preparing your answer…"], [10000, "Still working on it, thank you for waiting…"], [22000, "Almost there…"]];
      var stepTimers = steps.map(function (st) {
        return setTimeout(function () {
          waitText.classList.add("clc-fade");
          setTimeout(function () { waitText.textContent = st[1]; waitText.classList.remove("clc-fade"); }, 250);
        }, st[0]);
      });

      var reply = CHAT_CONFIG.endpoint
        ? askAI(history).catch(function (e) { console.warn("Chat AI unavailable, using built-in answer:", e); return localAnswer(text); })
        : new Promise(function (res) { setTimeout(function () { res(localAnswer(text)); }, 450); });

      reply.then(function (answer) {
        stepTimers.forEach(clearTimeout);
        panel.classList.remove("clc-busy");
        log.removeAttribute("aria-busy");
        status.textContent = "Online · Church help & the Good News";
        wait.innerHTML = md(answer);
        var listenBtn = addListen(wait, answer);
        if (byVoice && !panel.hidden) speak(answer, listenBtn);
        wait.classList.add("clc-in");
        history.push({ role: "assistant", content: answer });
        log.scrollTop = wait.offsetTop - log.offsetTop - 12;
        busy = false;
        send.disabled = false;
        input.focus();
      });
    }

    var BUBBLE_KEY = "clcChatBubbleSeen";
    function seen() { try { return sessionStorage.getItem(BUBBLE_KEY); } catch (e) { return false; } }
    function hideBubble() {
      bubble.hidden = true;
      try { sessionStorage.setItem(BUBBLE_KEY, "1"); } catch (e) {}
    }
    if (!seen()) setTimeout(function () { if (panel.hidden) bubble.hidden = false; }, 2500);
    bubble.addEventListener("click", function (e) {
      if (e.target.closest(".clc-bubble-x")) { hideBubble(); return; }
      open();
    });

    function open() {
      hideBubble();
      checkGrandpaVoice();
      panel.hidden = false;
      btn.setAttribute("aria-expanded", "true");
      if (!log.children.length) {
        add("bot", "Welcome to **Christ Laborers Church**! God bless you.\n\nI can help with service times, directions, joining and the discipleship class, and I would love to share **the Good News of Jesus Christ** with you. What can I help you with?");
      }
      input.focus();
    }
    function close() {
      stopSpeaking();
      if (rec) try { rec.abort(); } catch (e) {}
      if (recorder) cancelRecording();
      panel.hidden = true;
      btn.setAttribute("aria-expanded", "false");
      btn.focus();
    }

    var rec = null, recorder = null, recCancel = false, recTimer = null, recTick = null;
    var mic = panel.querySelector(".clc-mic");
    var recLabel = document.createElement("span");
    recLabel.className = "clc-rec";
    recLabel.setAttribute("aria-live", "polite");
    form.appendChild(recLabel);

    function micState(on, label) {
      mic.classList.toggle("clc-on", on);
      mic.setAttribute("aria-pressed", on ? "true" : "false");
      mic.setAttribute("aria-label", label);
    }
    function showRec(txt) {
      recLabel.textContent = txt || "";
      recLabel.style.display = txt ? "block" : "none";
      input.style.color = txt ? "transparent" : "";
      input.placeholder = txt ? "" : "Type your question…";
    }
    function cancelRecording() { recCancel = true; try { recorder.stop(); } catch (e) {} }
    function pickType() {
      var t = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus", "audio/ogg"];
      for (var i = 0; i < t.length; i++) if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t[i])) return t[i];
      return "";
    }
    function sendRecording(blob) {
      var type = (blob.type || "audio/webm").split(";")[0];
      mic.classList.add("clc-wait");
      mic.disabled = true;
      input.placeholder = "Understanding your question…";
      fetch(CHAT_CONFIG.listenEndpoint, { method: "POST", headers: { "Content-Type": type }, body: blob })
        .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.error || "HTTP " + r.status); return d.text || ""; }); })
        .then(function (text) {
          input.placeholder = "Type your question…";
          if (text.trim()) ask(text, true);
          else input.placeholder = "I didn't hear anything. Tap the mic and try again.";
        })
        .catch(function (e) {
          console.warn("Grandpa listening unavailable:", e);
          if (Recognition) {
            grandpaVoice.listen = false;   // use the device's own recognition from now on
            input.placeholder = "Sorry, I couldn't hear that. Tap the mic and try again.";
          } else input.placeholder = "Sorry, I couldn't hear that. Please type your question.";
        })
        .then(function () { mic.classList.remove("clc-wait"); mic.disabled = false; });
    }
    function startRecording() {
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        var type = pickType(), parts = [], started = Date.now();
        recorder = type ? new MediaRecorder(stream, { mimeType: type }) : new MediaRecorder(stream);
        recCancel = false;
        recorder.ondataavailable = function (e) { if (e.data && e.data.size) parts.push(e.data); };
        recorder.onstop = function () {
          stream.getTracks().forEach(function (t) { t.stop(); });
          clearTimeout(recTimer); clearInterval(recTick);
          var cancelled = recCancel, tooShort = Date.now() - started < 700;
          recorder = null;
          micState(false, "Speak your question");
          showRec("");
          if (cancelled) return;
          if (tooShort) { input.placeholder = "Hold on, tap the mic, speak, then tap it again to send."; return; }
          sendRecording(new Blob(parts, { type: parts[0] && parts[0].type || type || "audio/webm" }));
        };
        recorder.start();
        micState(true, "Stop and send your question");
        var secs = 0;
        showRec("● Recording 0:00 · tap the mic to send");
        recTick = setInterval(function () { secs++; showRec("● Recording 0:" + (secs < 10 ? "0" : "") + secs + " · tap the mic to send"); }, 1000);
        recTimer = setTimeout(function () { if (recorder) recorder.stop(); }, 45000);   // keeps recordings small
      }).catch(function () {
        input.placeholder = "Microphone not allowed. Please type instead.";
      });
    }

    // Grandpa listens when possible; the device's own recognition is the backup.

    if (mic && CAN_RECORD) {
      mic.addEventListener("click", function () {
        if (!grandpaVoice.listen) {
          if (!Recognition) input.placeholder = "Voice questions aren't available right now. Please type.";
          return;
        }
        unlockAudio();
        if (recorder) { recorder.stop(); return; }
        if (busy) return;
        stopSpeaking();
        input.value = "";
        startRecording();
      });
    }
    if (mic && Recognition) {
      var heard = "";
      mic.addEventListener("click", function () {
        if (grandpaVoice.listen) return;
        unlockAudio();
        if (rec) { rec.stop(); return; }
        if (busy) return;
        stopSpeaking();
        rec = new Recognition();
        rec.lang = /^en/i.test(navigator.language || "") ? navigator.language : "en-US";
        rec.interimResults = true;
        rec.maxAlternatives = 1;
        heard = "";
        rec.onresult = function (e) {
          var txt = "";
          for (var i = 0; i < e.results.length; i++) txt += e.results[i][0].transcript;
          heard = txt;
          input.value = txt;
        };
        rec.onerror = function (e) {
          if (e.error === "not-allowed" || e.error === "service-not-allowed") input.placeholder = "Microphone not allowed. Please type instead.";
          else if (e.error === "no-speech") input.placeholder = "I didn't hear anything. Tap the mic and try again.";
        };
        rec.onend = function () {
          rec = null;
          mic.classList.remove("clc-on");
          mic.setAttribute("aria-pressed", "false");
          mic.setAttribute("aria-label", "Speak your question");
          if (input.placeholder === "Listening… speak now") input.placeholder = "Type your question…";
          if (heard.trim()) { input.value = ""; ask(heard, true); }
        };
        try {
          rec.start();
          mic.classList.add("clc-on");
          mic.setAttribute("aria-pressed", "true");
          mic.setAttribute("aria-label", "Stop listening");
          input.value = "";
          input.placeholder = "Listening… speak now";
        } catch (err) { rec = null; }
      });
    }

    btn.addEventListener("click", open);
    panel.querySelector(".clc-chat-close").addEventListener("click", close);
    panel.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    form.addEventListener("submit", function (e) { e.preventDefault(); var v = input.value; input.value = ""; ask(v); });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event("submit")); }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
