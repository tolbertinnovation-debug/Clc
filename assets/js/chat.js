/* ==========================================================================
   Christ Laborers Church — "Ask Christ Laborers" chat assistant
   Helps visitors (service times, location, joining, giving) and shares the
   Gospel. Self-contained: adds its own button, panel and styles to the page.

   AI answers come from the Grandpa AI API (see CHAT_CONFIG below). When the
   API is not set up or cannot be reached, the assistant still answers from
   the built-in church facts and Gospel guide.
   ========================================================================== */
(function () {
  "use strict";

  /* ---------------- Settings ---------------- */
  var CHAT_CONFIG = {
    // Grandpa AI chat endpoint. Leave empty to use only the built-in answers.
    endpoint: "",
    // NOTE: anything here is visible to every visitor. Prefer a key restricted
    // to this website's domain, or a small proxy that adds the key server-side.
    apiKey: "",
    model: "",
    maxHistory: 12
  };

  var WHATSAPP = "231779230549";

  var SYSTEM_PROMPT = [
    "You are \"Ask Christ Laborers\", the friendly website assistant of Christ Laborers Worldwide Anglican Church (WAC) of Liberia, in Paynesville.",
    "Your two jobs: (1) help visitors with church information, and (2) gently and faithfully share and teach the Gospel of Jesus Christ from the Bible.",
    "",
    "CHURCH FACTS (only state facts listed here; if unsure, suggest calling or WhatsApp):",
    "- Full name: Christ Laborers Church (WAC) of Liberia, a member of the Worldwide Anglican Church, National Diocese of Liberia. Founded March 10, 2020 by Bishop Ishmael L. Togbah and his wife, Reverend Mrs. Francess D. Togbah.",
    "- Motto: Laborers in His harvest, fishers of men (Matthew 4:19). Christ-centered, Spirit-filled, mission-minded and service-oriented.",
    "- Location: Woodcamp/Pipeline Area, Paynesville, Liberia.",
    "- Sunday Divine Worship Service 10:00 AM. Wednesday Midweek Prayer & Word 5:00 PM.",
    "- Equipping The Saints (School of Discipleship, Leadership and Ministry): every Monday 4:00 PM at the Great Commission Christian University Campus, Pipeline Supermarket, Paynesville. Led by Ishmael L. Togbah, Lead Disciple-Maker. Register on WhatsApp.",
    "- Phone/WhatsApp: +231 779 230 549 or +231 886 712 712. Email: christlaborers@gmail.com.",
    "- Website pages: About (about.html), Leadership (leadership.html), Ministries (ministries.html), Institutions (institutions.html), Global & Honors (global.html), Join (join.html), Discipleship (discipleship.html), Events (events.html), Gallery (gallery.html), Give & Partner (give.html), Contact (contact.html).",
    "",
    "TEACHING THE GOSPEL:",
    "- Be warm, humble, clear and Bible-based. Quote short Scripture with references (e.g. John 3:16, Romans 3:23, Romans 6:23, Romans 5:8, Romans 10:9-10, Ephesians 2:8-9, 1 Corinthians 15:3-4, Acts 2:38).",
    "- Explain: God's love, our sin, Jesus' death and resurrection for us, salvation by grace through faith, repentance, baptism, and new life in the Holy Spirit within the church.",
    "- If someone wants to receive Christ, lead them in a simple prayer of faith and invite them to Sunday worship and to message the church on WhatsApp so a pastor can follow up.",
    "- Respect people of every background. Never pressure, argue harshly or mock other faiths.",
    "- For crisis, abuse, medical or legal matters, show care and point them to a pastor by phone and to local emergency help.",
    "",
    "STYLE: Short answers (under 150 words unless teaching is asked for), plain language, English as spoken in Liberia is welcome. Use simple paragraphs or short lists. Do not invent events, dates, names or prices."
  ].join("\n");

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

  /* ---------------- Grandpa AI call ---------------- */
  // Adapter: builds the request and reads the reply. Adjust to the Grandpa AI
  // request/response format if it differs from the common chat format below.
  function askAI(history) {
    var headers = { "Content-Type": "application/json" };
    if (CHAT_CONFIG.apiKey) headers.Authorization = "Bearer " + CHAT_CONFIG.apiKey;
    var body = { messages: [{ role: "system", content: SYSTEM_PROMPT }].concat(history.slice(-CHAT_CONFIG.maxHistory)) };
    if (CHAT_CONFIG.model) body.model = CHAT_CONFIG.model;
    return fetch(CHAT_CONFIG.endpoint, { method: "POST", headers: headers, body: JSON.stringify(body) })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (d) {
        var txt = (d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content) ||
          d.reply || d.response || d.answer || d.message || d.text || d.output;
        if (!txt || typeof txt !== "string") throw new Error("Empty reply");
        return txt;
      });
  }

  /* ---------------- Rendering helpers ---------------- */
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function md(s) {
    var html = esc(s)
      .replace(/\[([^\]]+)\]\(((?:https?:\/\/|[a-z0-9-]+\.html)[^)\s]*)\)/gi, function (_, label, url) {
        var ext = /^https?:/.test(url);
        return '<a href="' + url + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + ">" + label + "</a>";
      })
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
        if (line.trim()) out.push("<p>" + line + "</p>");
      }
    });
    if (list) out.push("</" + list.tag + ">");
    return out.join("");
  }

  /* ---------------- Styles ---------------- */
  var css = [
    ".clc-chat-btn{position:fixed;right:20px;bottom:20px;z-index:250;display:flex;align-items:center;gap:10px;padding:14px 20px 14px 16px;border:0;border-radius:999px;background:var(--gold,#f4b400);color:var(--navy,#0b1b3f);font:700 16px/1 var(--sans,system-ui);box-shadow:0 14px 34px -10px rgba(11,27,63,.55);cursor:pointer;transition:transform .2s}",
    ".clc-chat-btn:hover{transform:translateY(-2px)}",
    ".clc-chat-btn svg{width:24px;height:24px}",
    ".clc-chat-btn[aria-expanded=true]{display:none}",
    ".clc-chat{position:fixed;right:20px;bottom:20px;z-index:260;width:min(400px,calc(100vw - 24px));height:min(620px,calc(100dvh - 40px));display:flex;flex-direction:column;background:#fff;border-radius:22px;overflow:hidden;box-shadow:0 30px 80px -20px rgba(11,27,63,.55);font-family:var(--sans,system-ui);color:var(--ink,#141a2a)}",
    ".clc-chat[hidden]{display:none}",
    ".clc-chat-head{display:flex;align-items:center;gap:12px;padding:14px 16px;background:linear-gradient(135deg,var(--navy,#0b1b3f),var(--blue,#1a3fb0));color:#fff}",
    ".clc-chat-head img{width:40px;height:40px;border-radius:50%;background:#fff;object-fit:contain}",
    ".clc-chat-head strong{display:block;font-family:var(--serif,Georgia);font-size:18px;line-height:1.2}",
    ".clc-chat-head span{font-size:13px;opacity:.8}",
    ".clc-chat-close{margin-left:auto;background:rgba(255,255,255,.14);border:0;color:#fff;width:36px;height:36px;border-radius:50%;font-size:22px;line-height:1;cursor:pointer}",
    ".clc-chat-log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:12px;background:var(--ivory,#fbf8f1)}",
    ".clc-msg{max-width:88%;padding:11px 14px;border-radius:16px;font-size:15px;line-height:1.55;word-wrap:break-word}",
    ".clc-msg p{margin:0 0 .6em}.clc-msg p:last-child{margin:0}",
    ".clc-msg ul,.clc-msg ol{margin:.3em 0 .6em;padding-left:1.25em}.clc-msg li{margin:.25em 0}",
    ".clc-msg a{color:var(--blue,#1a3fb0);font-weight:600}",
    ".clc-bot{align-self:flex-start;background:#fff;border:1px solid var(--line,#e4e1d8);border-bottom-left-radius:6px}",
    ".clc-user{align-self:flex-end;background:var(--navy,#0b1b3f);color:#fff;border-bottom-right-radius:6px}",
    ".clc-typing{display:inline-flex;gap:4px}.clc-typing i{width:7px;height:7px;border-radius:50%;background:var(--muted,#5b6478);animation:clcDot 1s infinite}",
    ".clc-typing i:nth-child(2){animation-delay:.15s}.clc-typing i:nth-child(3){animation-delay:.3s}",
    "@keyframes clcDot{0%,60%,100%{opacity:.25;transform:none}30%{opacity:1;transform:translateY(-3px)}}",
    ".clc-chips{display:flex;flex-wrap:wrap;gap:8px;padding:10px 16px 0;background:var(--ivory,#fbf8f1)}",
    ".clc-chips button{border:1px solid var(--line,#e4e1d8);background:#fff;color:var(--navy,#0b1b3f);border-radius:999px;padding:7px 12px;font:600 13px/1.2 var(--sans,system-ui);cursor:pointer}",
    ".clc-chips button:hover{border-color:var(--gold,#f4b400);background:var(--gold-soft,#ffe08a)}",
    ".clc-chat-form{display:flex;gap:8px;padding:12px;background:var(--ivory,#fbf8f1);border-top:1px solid var(--line,#e4e1d8)}",
    ".clc-chat-form textarea{flex:1;resize:none;border:1px solid var(--line,#e4e1d8);border-radius:14px;padding:11px 13px;font:15px/1.4 var(--sans,system-ui);max-height:110px;background:#fff;color:inherit}",
    ".clc-chat-form button{border:0;border-radius:14px;background:var(--gold,#f4b400);color:var(--navy,#0b1b3f);width:48px;cursor:pointer;display:grid;place-items:center}",
    ".clc-chat-form button:disabled{opacity:.5;cursor:default}",
    ".clc-chat-note{padding:0 14px 10px;font-size:11.5px;color:var(--muted,#5b6478);background:var(--ivory,#fbf8f1);text-align:center}",
    "@media (max-width:520px){.clc-chat{right:0;bottom:0;width:100vw;height:100dvh;border-radius:0}.clc-chat-btn{right:14px;bottom:14px;padding:13px}.clc-chat-btn .clc-label{display:none}}",
    "@media (prefers-reduced-motion:reduce){.clc-typing i{animation:none}.clc-chat-btn{transition:none}}"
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
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12z"/><path d="M12 8v6M9 10.5h6"/></svg><span class="clc-label">Ask us anything</span>';

    var panel = document.createElement("section");
    panel.className = "clc-chat";
    panel.id = "clc-chat";
    panel.hidden = true;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Chat with Christ Laborers Church");
    panel.innerHTML =
      '<div class="clc-chat-head"><img src="assets/img/logo-sm.webp" alt=""><div><strong>Ask Christ Laborers</strong><span>Church help &amp; the Good News</span></div>' +
      '<button class="clc-chat-close" type="button" aria-label="Close chat">×</button></div>' +
      '<div class="clc-chat-log" aria-live="polite"></div>' +
      '<div class="clc-chips"></div>' +
      '<form class="clc-chat-form"><label class="clc-sr" for="clc-input" style="position:absolute;left:-9999px">Your message</label>' +
      '<textarea id="clc-input" rows="1" placeholder="Type your question…" maxlength="1000"></textarea>' +
      '<button type="submit" aria-label="Send"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form>' +
      '<div class="clc-chat-note">An AI helper. For personal matters, talk to a pastor on WhatsApp.</div>';

    document.body.appendChild(btn);
    document.body.appendChild(panel);

    var log = panel.querySelector(".clc-chat-log");
    var chips = panel.querySelector(".clc-chips");
    var form = panel.querySelector("form");
    var input = panel.querySelector("textarea");
    var send = form.querySelector("button");
    var history = [];
    var busy = false;

    function add(role, text) {
      var el = document.createElement("div");
      el.className = "clc-msg " + (role === "user" ? "clc-user" : "clc-bot");
      if (role === "user") el.textContent = text; else el.innerHTML = md(text);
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

    function ask(text) {
      text = text.trim();
      if (!text || busy) return;
      busy = true;
      send.disabled = true;
      add("user", text);
      history.push({ role: "user", content: text });
      var wait = add("bot", "");
      wait.innerHTML = '<span class="clc-typing" aria-label="Typing"><i></i><i></i><i></i></span>';

      var reply = CHAT_CONFIG.endpoint
        ? askAI(history).catch(function (e) { console.warn("Chat AI unavailable, using built-in answer:", e); return localAnswer(text); })
        : new Promise(function (res) { setTimeout(function () { res(localAnswer(text)); }, 450); });

      reply.then(function (answer) {
        wait.innerHTML = md(answer);
        history.push({ role: "assistant", content: answer });
        log.scrollTop = wait.offsetTop - log.offsetTop - 12;
        busy = false;
        send.disabled = false;
        input.focus();
      });
    }

    function open() {
      panel.hidden = false;
      btn.setAttribute("aria-expanded", "true");
      if (!log.children.length) {
        add("bot", "Welcome to **Christ Laborers Church**! God bless you.\n\nI can help with service times, directions, joining and the discipleship class, and I would love to share **the Good News of Jesus Christ** with you. What can I help you with?");
      }
      input.focus();
    }
    function close() {
      panel.hidden = true;
      btn.setAttribute("aria-expanded", "false");
      btn.focus();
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
