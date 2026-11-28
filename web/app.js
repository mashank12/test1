(() => {
  "use strict";

  const STORAGE_KEY = "enyaq_companion_web_v2";
  const CMD_DELAY = 280;
  const TICK_MS = 2000;

  // ── SVG Icons ──────────────────────────────────────────
  const I = {
    lock:    `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
    unlock:  `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg>`,
    fan:     `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>`,
    plug:    `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a6 6 0 0 1-12 0V8Z"/></svg>`,
    trunk:   `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17H3v-5l3-4h9l4 4v5h-2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/><path d="M15 8l4-3"/></svg>`,
    hood:    `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17H3v-4l4-5h9l4 4v5h-2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/><path d="M7 8l-3-3"/></svg>`,
    flash:   `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 7c0-5.333-8-5.333-8 0"/><path d="m5 3 1 7H2l7 11V14h4L5 3z"/></svg>`,
    flame:   `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>`,
    wheel:   `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><path d="M12 14.5V21M9.6 11.2 3.5 9M14.4 11.2 20.5 9"/></svg>`,
    wind:    `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2"/><path d="M9.6 4.6A2 2 0 1 1 11 8H2"/><path d="M12.6 19.4A2 2 0 1 0 14 16H2"/></svg>`,
    bolt:    `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 4 14h7l-1 8 10-12h-7l0-8z"/></svg>`,
    shield:  `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
    road:    `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17 7 7h10l4 10"/><path d="M12 7v10M8 17l1-5M15 17l-1-5"/></svg>`,
    chevron: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`,
    back:    `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>`,
    pin:     `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`,
    check:   `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`,
    play:    `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="5,3 19,12 5,21"/></svg>`,
    stop:    `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="18" height="18" rx="2"/></svg>`,
  };

  // ── Default snapshot ────────────────────────────────────
  function createDefault() {
    const now = Date.now();
    const ago = (h, m) => {
      const e = new Date(now - h * 3600000);
      return { endedAt: e.toISOString(), startedAt: new Date(e - m * 60000).toISOString() };
    };
    return {
      state: {
        vehicleName: "My Enyaq", modelName: "Škoda Enyaq 85",
        licensePlate: "EL 4829A", vinSuffix: "894210",
        odometerKm: 14628.4, isOnline: true,
        lastUpdated: new Date(now).toISOString(),
        batteryCapacityKWh: 77.0, batteryLevelPercent: 68,
        maxRangeKm: 545.0, chargeLimitPercent: 80,
        chargingState: "pluggedInIdle", chargingPowerKW: 11.0,
        isChargePortOpen: true, scheduledChargeEnabled: true,
        scheduledChargeStartTime: "23:00",
        isLocked: true, isHoodOpen: false, isTrunkOpen: false, isSentryModeEnabled: true,
        isClimateOn: false, targetTemperatureC: 21.5,
        interiorTemperatureC: 16.0, exteriorTemperatureC: 9.5,
        driverSeatHeatLevel: 0, passengerSeatHeatLevel: 0,
        isSteeringWheelHeatOn: false, isDefrostOn: false,
        latitude: 50.0755, longitude: 14.4378,
        parkedAddress: "Václavské náměstí 42, Prague",
      },
      trips: [
        { id:"t1", ...ago(4,34),   startLocation:"Karlín Office Hub",    endLocation:"Václavské náměstí 42", distanceKm:24.6, energyUsedKWh:3.9,  regeneratedKWh:0.9, averageSpeedKmh:43.4, maxSpeedKmh:82,  ambientTempC:10 },
        { id:"t2", ...ago(19,22),  startLocation:"Home Garage",          endLocation:"Karlín Office Hub",    distanceKm:15.2, energyUsedKWh:2.3,  regeneratedKWh:0.6, averageSpeedKmh:41.5, maxSpeedKmh:70,  ambientTempC:8.5 },
        { id:"t3", ...ago(46,78),  startLocation:"Prague Center",        endLocation:"Mladá Boleslav",       distanceKm:68.4, energyUsedKWh:12.6, regeneratedKWh:1.8, averageSpeedKmh:89.2, maxSpeedKmh:132, ambientTempC:7 },
        { id:"t4", ...ago(72,28),  startLocation:"Letná Park",           endLocation:"Home Garage",          distanceKm:18.9, energyUsedKWh:2.8,  regeneratedKWh:0.8, averageSpeedKmh:40.5, maxSpeedKmh:65,  ambientTempC:11 },
        { id:"t5", ...ago(102,52), startLocation:"Prague West",          endLocation:"Karlštejn",            distanceKm:41.7, energyUsedKWh:6.4,  regeneratedKWh:1.5, averageSpeedKmh:58.1, maxSpeedKmh:96,  ambientTempC:12.5 },
        { id:"t6", ...ago(134,16), startLocation:"Home Garage",          endLocation:"Supermarket Chodov",   distanceKm:9.8,  energyUsedKWh:1.6,  regeneratedKWh:0.4, averageSpeedKmh:36.8, maxSpeedKmh:55,  ambientTempC:9 },
      ]
    };
  }

  function clamp(s) {
    s.batteryLevelPercent  = Math.min(100, Math.max(0,  Math.round(s.batteryLevelPercent)));
    s.chargeLimitPercent   = Math.min(100, Math.max(50, Math.round(s.chargeLimitPercent)));
    s.targetTemperatureC   = Math.min(28,  Math.max(16, Math.round(s.targetTemperatureC * 2) / 2));
    s.driverSeatHeatLevel  = Math.min(3,   Math.max(0,  Math.round(s.driverSeatHeatLevel)));
    s.passengerSeatHeatLevel = Math.min(3, Math.max(0,  Math.round(s.passengerSeatHeatLevel)));
    return s;
  }

  function load() {
    try {
      const r = localStorage.getItem(STORAGE_KEY);
      if (!r) throw 0;
      const p = JSON.parse(r);
      if (!p?.state?.batteryLevelPercent) throw 0;
      p.state = clamp(p.state);
      return p;
    } catch {
      // Can't call reset() here — snap isn't initialized yet (TDZ)
      const d = createDefault();
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(d)); } catch {}
      return d;
    }
  }

  function save(snap) {
    snap.state = clamp(snap.state);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(snap)); } catch {}
  }

  function reset(rerender = true) {
    snap = createDefault();
    save(snap);
    if (rerender) { selectedTripId = null; toast("Demo data restored", "check"); render(); }
    return snap;
  }

  // ── State ───────────────────────────────────────────────
  let snap = load();
  let activeTab = "vehicle";
  let selectedTripId = null;
  let pending = new Set();
  let isFlashing = false;
  let flashTimer = null;
  let toastTimer = null;

  // ── DOM refs ────────────────────────────────────────────
  const $viewport    = document.getElementById("viewport");
  const $navTitle    = document.getElementById("navTitle");
  const $navBack     = document.getElementById("navBackSlot");
  const $navRight    = document.getElementById("navRightSlot");
  const $toastWrap   = document.getElementById("toastContainer");
  const $resetModal  = document.getElementById("resetModal");
  const $sbTime      = document.getElementById("statusBarTime");

  // ── Computed ─────────────────────────────────────────────
  const rangeKm   = (s = snap.state) => Math.round(s.batteryLevelPercent / 100 * s.maxRangeKm);
  const limitKm   = (s = snap.state) => Math.round(s.chargeLimitPercent  / 100 * s.maxRangeKm);
  const minsLeft  = (s = snap.state) => {
    if (s.chargingState !== "charging" || s.batteryLevelPercent >= s.chargeLimitPercent || !s.chargingPowerKW) return null;
    return Math.max(1, Math.round(s.batteryCapacityKWh * (s.chargeLimitPercent - s.batteryLevelPercent) / 100 / s.chargingPowerKW * 60));
  };
  const csLabel   = cs => ({ disconnected:"Disconnected", pluggedInIdle:"Plugged In", charging:"Charging", complete:"Charge Complete" }[cs] ?? cs);
  const tripDur   = t  => Math.max(1, Math.round((new Date(t.endedAt) - new Date(t.startedAt)) / 60000));
  const tripCons  = t  => t.distanceKm > 0 ? (t.energyUsedKWh / t.distanceKm) * 100 : 0;
  const tripRating= t  => { const c = tripCons(t); return c < 15.5 ? "Excellent" : c < 18.5 ? "Good" : "Dynamic"; };
  const relTime   = iso => { const s = Math.max(0,Math.round((Date.now()-new Date(iso))/1000)); return s<10?"Just now":s<60?`${s}s ago`:s<3600?`${Math.round(s/60)}m ago`:"Earlier"; };
  const fmtDate   = iso => new Date(iso).toLocaleString("en-US",{month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"});
  const seatTxt   = l  => ["Off","Level 1 — Low","Level 2 — Med","Level 3 — High"][l] || "Off";
  const barColor  = (s = snap.state) => s.chargingState === "charging" ? "#29B6F6" : s.batteryLevelPercent <= 20 ? "#E91E63" : "#1DB954";
  const esc       = s  => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  const tsSummary = trips => ({
    dist:  trips.reduce((a,t) => a + t.distanceKm, 0),
    energy:trips.reduce((a,t) => a + t.energyUsedKWh, 0),
    regen: trips.reduce((a,t) => a + t.regeneratedKWh, 0),
    get avg(){ return this.dist > 0 ? (this.energy/this.dist)*100 : 0; }
  });

  // ── Clock ────────────────────────────────────────────────
  const updateClock = () => { $sbTime.textContent = new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}); };
  updateClock(); setInterval(updateClock, 30000);

  // ── Toast ─────────────────────────────────────────────────
  function toast(msg, style = "check") {
    clearTimeout(toastTimer);
    const icon = style === "check" ? I.check : style === "bolt" ? I.bolt : I.fan;
    const cls  = style === "bolt" ? "toast-cyan" : style === "warn" ? "toast-amber" : "toast-green";
    $toastWrap.innerHTML = `
      <div class="toast ${cls}">
        <span class="toast-icon">${icon}</span>
        <span>${esc(msg)}</span>
        <button class="toast-close" type="button" aria-label="Dismiss">×</button>
      </div>`;
    $toastWrap.querySelector(".toast-close").onclick = () => { clearTimeout(toastTimer); $toastWrap.innerHTML = ""; };
    toastTimer = setTimeout(() => { $toastWrap.innerHTML = ""; }, 2800);
  }

  // ── Horn beep ────────────────────────────────────────────
  function beep() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.18].forEach(o => {
        const osc = ctx.createOscillator(), g = ctx.createGain();
        osc.type = "triangle"; osc.frequency.value = 440;
        g.gain.setValueAtTime(0.06, ctx.currentTime + o);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + o + 0.12);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(ctx.currentTime + o); osc.stop(ctx.currentTime + o + 0.13);
      });
    } catch {}
  }

  // ── Command executor ─────────────────────────────────────
  function cmd(key, fn) {
    if (pending.has(key)) return;
    pending.add(key); render();
    setTimeout(() => { pending.delete(key); fn(); snap.state.lastUpdated = new Date().toISOString(); save(snap); render(); }, CMD_DELAY);
  }

  function persist() { snap.state.lastUpdated = new Date().toISOString(); save(snap); render(); }

  // ── Tick simulation ──────────────────────────────────────
  setInterval(() => {
    let dirty = false;
    const s = snap.state;
    if (s.chargingState === "charging") {
      if (s.batteryLevelPercent < s.chargeLimitPercent) {
        s.batteryLevelPercent = Math.min(s.chargeLimitPercent, s.batteryLevelPercent + 1);
        dirty = true;
        if (s.batteryLevelPercent >= s.chargeLimitPercent) { s.chargingState = "complete"; toast(`Charge complete — ${s.chargeLimitPercent}%`, "bolt"); }
      } else { s.chargingState = "complete"; dirty = true; }
    }
    if (s.isClimateOn) {
      const d = s.targetTemperatureC - s.interiorTemperatureC;
      if (Math.abs(d) >= 0.25) {
        const n = s.interiorTemperatureC + (d > 0 ? 0.5 : -0.5);
        s.interiorTemperatureC = Math.round(((d>0&&n>=s.targetTemperatureC)||(d<0&&n<=s.targetTemperatureC) ? s.targetTemperatureC : n) * 10) / 10;
        dirty = true;
      }
    } else {
      const d = s.exteriorTemperatureC - s.interiorTemperatureC;
      if (Math.abs(d) >= 0.2) { s.interiorTemperatureC = Math.round((s.interiorTemperatureC + (d>0?0.1:-0.1))*10)/10; dirty = true; }
    }
    if (dirty) { s.lastUpdated = new Date().toISOString(); save(snap); const ae = document.activeElement; if (!ae || (ae.type!=="range"&&ae.type!=="time")) render(); }
  }, TICK_MS);

  // ── Actions ───────────────────────────────────────────────
  const A = {
    lock()    { cmd("lock",    () => { snap.state.isLocked = !snap.state.isLocked; toast(snap.state.isLocked?"Vehicle locked":"Vehicle unlocked"); }); },
    climate() { cmd("climate", () => { snap.state.isClimateOn = !snap.state.isClimateOn; if (!snap.state.isClimateOn) snap.state.isDefrostOn=false; toast(snap.state.isClimateOn?`Climate on — ${snap.state.targetTemperatureC.toFixed(1)} °C`:"Climate off"); }); },
    port()    { cmd("port",    () => { const s=snap.state; if(s.chargingState==="charging"){toast("Stop charging first","warn");return;} s.isChargePortOpen=!s.isChargePortOpen; if(!s.isChargePortOpen) s.chargingState="disconnected"; toast(s.isChargePortOpen?"Charge port opened":"Charge port closed"); }); },
    trunk()   { cmd("trunk",   () => { snap.state.isTrunkOpen=!snap.state.isTrunkOpen; toast(snap.state.isTrunkOpen?"Trunk opened":"Trunk closed"); }); },
    hood()    { cmd("hood",    () => { snap.state.isHoodOpen=!snap.state.isHoodOpen;   toast(snap.state.isHoodOpen?"Hood unlatched":"Hood closed"); }); },
    flash()   { cmd("flash",   () => { isFlashing=true; beep(); clearTimeout(flashTimer); flashTimer=setTimeout(()=>{isFlashing=false;render();},1600); toast("Headlights flashed & horn sounded"); }); },
    sentry()  { cmd("sentry",  () => { snap.state.isSentryModeEnabled=!snap.state.isSentryModeEnabled; toast(snap.state.isSentryModeEnabled?"Sentry Mode armed":"Sentry Mode disarmed"); }); },
    defrost() { cmd("defrost", () => { const s=snap.state; s.isDefrostOn=!s.isDefrostOn; if(s.isDefrostOn){s.isClimateOn=true;s.targetTemperatureC=Math.max(s.targetTemperatureC,24);toast("Defrost activated");}else toast("Defrost off"); }); },
    charging(){ cmd("charging",() => {
      const s=snap.state;
      if(s.chargingState==="disconnected"){toast("Connect cable first","warn");}
      else if(s.chargingState==="pluggedInIdle"){ s.chargingState=s.batteryLevelPercent>=s.chargeLimitPercent?"complete":"charging"; toast(s.chargingState==="charging"?`Charging at ${Math.round(s.chargingPowerKW)} kW`:"Already at limit","bolt"); }
      else if(s.chargingState==="charging"){ s.chargingState="pluggedInIdle"; toast("Charging stopped"); }
      else{ if(s.batteryLevelPercent<s.chargeLimitPercent){s.chargingState="charging";toast("Charging resumed","bolt");}else toast("Limit already reached","bolt"); }
    }); },
    setLimit(v){ const s=snap.state; s.chargeLimitPercent=Math.min(100,Math.max(50,Math.round(v))); if(s.chargingState==="charging"&&s.batteryLevelPercent>=s.chargeLimitPercent)s.chargingState="complete"; else if(s.chargingState==="complete"&&s.batteryLevelPercent<s.chargeLimitPercent)s.chargingState="pluggedInIdle"; },
    setPower(kw){ snap.state.chargingPowerKW=kw; persist(); },
    setCable(v){ const s=snap.state; if(v){s.isChargePortOpen=true;s.chargingState=s.batteryLevelPercent>=s.chargeLimitPercent?"complete":"pluggedInIdle";toast("Cable connected");}else{s.chargingState="disconnected";toast("Cable disconnected");} persist(); },
    setSchedule(v){ snap.state.scheduledChargeEnabled=v; persist(); },
    setTime(v){ snap.state.scheduledChargeStartTime=v||"23:00"; persist(); },
    tempUp()  { const v=Math.min(28,Math.round((snap.state.targetTemperatureC+0.5)*2)/2); if(v!==snap.state.targetTemperatureC){snap.state.targetTemperatureC=v; persist();} },
    tempDown(){ const v=Math.max(16,Math.round((snap.state.targetTemperatureC-0.5)*2)/2); if(v!==snap.state.targetTemperatureC){snap.state.targetTemperatureC=v; persist();} },
    seatD()  { const s=snap.state; s.driverSeatHeatLevel=(s.driverSeatHeatLevel+1)%4; if(s.driverSeatHeatLevel>0)s.isClimateOn=true; persist(); },
    seatP()  { const s=snap.state; s.passengerSeatHeatLevel=(s.passengerSeatHeatLevel+1)%4; if(s.passengerSeatHeatLevel>0)s.isClimateOn=true; persist(); },
    steering(){ const s=snap.state; s.isSteeringWheelHeatOn=!s.isSteeringWheelHeatOn; if(s.isSteeringWheelHeatOn)s.isClimateOn=true; persist(); },
    simTrip(){ cmd("sim", () => {
      const routes=[["Václavské náměstí 42","Prague Airport",19.4,44,95],["Prague Center","Průhonice Park",17.8,39,88],["Home Garage","Dejvice Hub",12.6,34,68],["Karlín Office","Beroun",38.5,76,124],["Vinohrady","Říčany",24.2,51,102]];
      const r=routes[Math.floor(Math.random()*routes.length)];
      const dist=r[2], kw=Math.round((dist*(14.8+Math.random()*3.4)/100)*10)/10, reg=Math.round(kw*(0.16+Math.random()*0.1)*10)/10;
      const dur=Math.max(12,Math.round((dist/r[3])*60)), end=new Date(), start=new Date(end-dur*60000);
      snap.trips.unshift({id:`t${Date.now()}`,startedAt:start.toISOString(),endedAt:end.toISOString(),startLocation:r[0],endLocation:r[1],distanceKm:dist,energyUsedKWh:kw,regeneratedKWh:reg,averageSpeedKmh:r[3],maxSpeedKmh:r[4],ambientTempC:snap.state.exteriorTemperatureC});
      const s=snap.state; s.odometerKm=Math.round((s.odometerKm+dist)*10)/10;
      const drain=Math.max(1,Math.round((Math.max(0.5,kw-reg)/s.batteryCapacityKWh)*100));
      s.batteryLevelPercent=Math.max(8,s.batteryLevelPercent-drain);
      if(s.chargingState==="complete"&&s.batteryLevelPercent<s.chargeLimitPercent){s.chargingState="disconnected";s.isChargePortOpen=false;}
      toast(`Logged ${dist.toFixed(1)} km — ${r[1]}`,"bolt");
    }); },
  };

  // ── Render helpers ────────────────────────────────────────
  function spRow({id, icon, title, sub, activeClass, trail, loading}) {
    return `<button class="sp-row ${activeClass||""}" data-action="${esc(id)}" type="button" ${loading?"disabled":""}>
      <span class="sp-row-icon">${loading?'<span class="spinner"></span>':icon}</span>
      <span class="sp-row-body">
        <span class="sp-row-title">${esc(title)}</span>
        <span class="sp-row-sub">${esc(sub)}</span>
      </span>
      <span class="sp-row-trail">${trail||""}</span>
    </button>`;
  }

  // ── VEHICLE TAB ───────────────────────────────────────────
  function renderVehicle() {
    const s = snap.state;
    const bc = barColor(s), rk = rangeKm(s), lk = limitKm(s);
    const mn = minsLeft(s);
    const statusText = s.chargingState === "charging" && mn ? `${mn} min to ${s.chargeLimitPercent}%` : csLabel(s.chargingState);
    const climSub = s.isClimateOn ? `${s.targetTemperatureC.toFixed(1)} °C target` : `Cabin ${s.interiorTemperatureC.toFixed(1)} °C`;

    return `
      <!-- Hero Photo -->
      <div class="car-hero ${isFlashing?"is-flashing":""}">
        <img class="car-hero-photo" src="assets/enyaq.jpg" alt="Škoda Enyaq 85" draggable="false"/>
        <div class="car-hero-overlay"></div>
        <div class="hero-badges">
          ${s.isTrunkOpen?'<span class="badge badge-amber">Trunk Open</span>':""}
          ${s.isHoodOpen?'<span class="badge badge-amber">Hood Open</span>':""}
          ${s.isChargePortOpen?`<span class="badge badge-cyan">${s.chargingState==="charging"?"Charging":"Port Open"}</span>`:""}
        </div>
        <div class="car-hero-info">
          <div class="car-hero-name">${esc(s.modelName)}</div>
          <div class="car-hero-sub">
            <span class="online-dot"></span>
            <span>Online</span>
            <span class="badge badge-muted" style="padding:2px 8px;">${esc(s.licensePlate)}</span>
            <span>${relTime(s.lastUpdated)}</span>
          </div>
        </div>
      </div>

      <!-- Battery strip -->
      <div class="battery-strip">
        <div class="battery-numbers">
          <div>
            <div class="battery-pct">${s.batteryLevelPercent}<span>%</span></div>
          </div>
          <div style="text-align:right">
            <div class="battery-range">${rk} km range</div>
            <div style="font-size:11px;font-weight:700;color:${bc};margin-top:3px;">${statusText}</div>
          </div>
        </div>
        <div class="battery-track">
          <div class="battery-fill" style="width:${Math.max(4,s.batteryLevelPercent)}%;background:${bc};"></div>
          <div class="battery-tick" style="left:calc(${s.chargeLimitPercent}% - 1px);"></div>
        </div>
        <div class="battery-status-row">
          <span>Limit ${s.chargeLimitPercent}% · ${lk} km</span>
          <span>${s.odometerKm.toLocaleString("en-US",{maximumFractionDigits:0})} km total</span>
        </div>
      </div>

      <!-- Quick controls -->
      <div class="sh">Quick Controls</div>
      ${spRow({id:"toggleLock",icon:s.isLocked?I.lock:I.unlock,title:s.isLocked?"Unlock":"Lock",sub:s.isLocked?"Doors locked":"Doors unlocked",activeClass:s.isLocked?"":"is-active-amber",trail:s.isLocked?"":'<span class="badge badge-amber">Open</span>',loading:pending.has("lock")})}
      <div class="div-line"></div>
      ${spRow({id:"toggleClimate",icon:I.fan,title:"Climate Control",sub:climSub,activeClass:s.isClimateOn?"is-active-amber":"",trail:s.isClimateOn?'<span class="badge badge-amber">On</span>':'',loading:pending.has("climate")})}
      <div class="div-line"></div>
      ${spRow({id:"togglePort",icon:I.plug,title:"Charge Port",sub:s.isChargePortOpen?"Open":"Closed",activeClass:s.isChargePortOpen?"is-active-cyan":"",trail:s.isChargePortOpen?'<span class="badge badge-cyan">Open</span>':'',loading:pending.has("port")})}
      <div class="div-line"></div>
      ${spRow({id:"toggleTrunk",icon:I.trunk,title:"Trunk",sub:s.isTrunkOpen?"Open":"Closed",activeClass:s.isTrunkOpen?"is-active-green":"",trail:s.isTrunkOpen?'<span class="badge badge-green">Open</span>':'',loading:pending.has("trunk")})}
      <div class="div-line"></div>
      ${spRow({id:"toggleHood",icon:I.hood,title:"Hood",sub:s.isHoodOpen?"Unlatched":"Closed",activeClass:s.isHoodOpen?"is-active-green":"",trail:s.isHoodOpen?'<span class="badge badge-green">Open</span>':'',loading:pending.has("hood")})}
      <div class="div-line"></div>
      ${spRow({id:"flashHorn",icon:I.flash,title:"Flash & Horn",sub:isFlashing?"Flashing...":"Locate your vehicle",activeClass:isFlashing?"is-active-white":"",loading:pending.has("flash")})}

      <!-- Location -->
      <div class="sh">Parked Location</div>
      <div class="map-box">
        <svg viewBox="0 0 345 160" preserveAspectRatio="xMidYMid slice">
          <rect width="345" height="160" fill="#0d1621"/>
          <path d="-10 110 Q80 90,130 135 T270 128 T355 108" fill="none" stroke="#162A44" stroke-width="22"/>
          <g stroke="#1E293B" stroke-width="1.5"><line x1="0" y1="34" x2="345" y2="52"/><line x1="0" y1="82" x2="345" y2="70"/><line x1="60" y1="0" x2="84" y2="160"/><line x1="172" y1="0" x2="168" y2="160"/><line x1="268" y1="0" x2="246" y2="160"/></g>
          <line x1="115" y1="18" x2="228" y2="128" stroke="#334155" stroke-width="8" stroke-linecap="round"/>
          <rect x="22" y="12" width="36" height="22" rx="5" fill="#132621"/><rect x="274" y="20" width="52" height="32" rx="6" fill="#132621"/>
          <circle class="map-pulse" cx="172" cy="76" r="8" fill="rgba(29,185,84,0.22)"/>
          <circle cx="172" cy="76" r="8" fill="#1DB954" stroke="#000" stroke-width="2.5"/>
          <rect x="186" y="62" width="80" height="20" rx="6" fill="rgba(24,24,24,0.95)" stroke="rgba(255,255,255,0.1)"/>
          <text x="226" y="76" text-anchor="middle" fill="#fff" font-size="9.5" font-weight="700">My Enyaq</text>
        </svg>
      </div>
      <div style="display:flex;align-items:center;gap:8px;padding:10px 16px 20px;font-size:12px;color:var(--sp-t3);">
        ${I.pin}<span>${esc(s.parkedAddress)}</span>
      </div>
    `;
  }

  // ── CHARGING TAB ──────────────────────────────────────────
  function renderCharging() {
    const s = snap.state;
    const R = 86, C = 2*Math.PI*R;
    const fill = C * (1 - s.batteryLevelPercent/100);
    const lAngle = (s.chargeLimitPercent/100)*2*Math.PI;
    const mx = 100 + Math.cos(lAngle)*R, my = 100 + Math.sin(lAngle)*R;
    const bc = barColor(s), mn = minsLeft(s);
    const ctaLabel = s.chargingState==="disconnected"?"Cable Disconnected":s.chargingState==="charging"?"Stop Charging":s.chargingState==="complete"&&s.batteryLevelPercent>=s.chargeLimitPercent?"Target Reached":"Start Charging";
    const ctaCls   = s.chargingState==="charging"?"sp-cta-rose":s.chargingState==="disconnected"?"sp-cta-muted":"sp-cta-green";
    const ctaIcon  = s.chargingState==="charging"?I.stop:I.play;
    const timeText = mn?`${mn<60?mn+"m":`${Math.floor(mn/60)}h ${mn%60}m`} left`:s.chargingState==="complete"?"Done":"—";
    const climSub2 = s.chargingState==="charging"&&mn?`${mn<60?mn+"m":`${Math.floor(mn/60)}h ${mn%60}m`} left`:"—";

    return `
      <!-- Ring Gauge -->
      <div class="ring-wrap">
        <div class="ring-gauge">
          <svg viewBox="0 0 200 200">
            <circle cx="100" cy="100" r="${R}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="16"/>
            <circle cx="100" cy="100" r="${R}" fill="none" stroke="${bc}" stroke-width="16"
              stroke-linecap="round"
              stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${fill.toFixed(1)}"
              style="transition:stroke-dashoffset .45s ease,stroke .3s;"/>
            <circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="5" fill="#fff" stroke="#000" stroke-width="2"/>
          </svg>
          <div class="ring-center">
            <span class="ring-label" style="color:${bc};">${csLabel(s.chargingState)}</span>
            <span class="ring-pct">${s.batteryLevelPercent}<sup>%</sup></span>
            <span class="ring-range">${rangeKm(s)} km</span>
            ${s.chargingState==="charging"?`<span class="ring-kw">${Math.round(s.chargingPowerKW)} kW</span>`:""}
          </div>
        </div>
        <button class="sp-cta ${ctaCls}" id="chargingCta" type="button" ${pending.has("charging")?"disabled":""}>
          ${pending.has("charging")?'<span class="spinner"></span>':ctaIcon} ${ctaLabel}
        </button>
      </div>

      <!-- Metrics -->
      <div class="metrics-grid">
        <div class="metric-box"><div class="metric-label">Speed</div><div class="metric-val">${Math.round(s.chargingPowerKW)} kW</div></div>
        <div class="metric-box"><div class="metric-label">Time Left</div><div class="metric-val" style="color:#1DB954;">${timeText}</div></div>
        <div class="metric-box"><div class="metric-label">Battery</div><div class="metric-val">${Math.round(s.batteryCapacityKWh)} kWh</div></div>
      </div>

      <!-- Charge limit -->
      <div class="sh">Charge Limit</div>
      <div style="padding:0 16px 12px;display:flex;flex-direction:column;gap:12px;">
        <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:700;">
          <span>Target</span>
          <span id="limitReadout" style="color:var(--sp-green);">${s.chargeLimitPercent}% · ${limitKm(s)} km</span>
        </div>
        <input class="sp-slider" id="limitSlider" type="range" min="50" max="100" step="5" value="${s.chargeLimitPercent}"/>
      </div>
      <div class="chip-row" style="padding-bottom:16px;">
        ${[[80,"Daily 80%"],[90,"Extended 90%"],[100,"Trip 100%"]].map(([v,l])=>`<button class="chip ${s.chargeLimitPercent===v?"sel-green":""}" data-limit="${v}" type="button">${l}</button>`).join("")}
      </div>

      <!-- Cable + Speed -->
      <div class="sh">Simulation</div>
      <div style="padding:0 16px;display:flex;flex-direction:column;gap:14px;padding-bottom:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:14px;font-weight:600;">Cable Connected</span>
          <label class="sp-switch"><input type="checkbox" class="cyan" id="cableToggle" ${s.chargingState!=="disconnected"?"checked":""}/><span class="sp-switch-track"></span></label>
        </div>
        <div class="chip-row" style="padding:0;">
          ${[[11,"AC 11 kW"],[50,"DC 50 kW"],[135,"DC 135 kW"]].map(([kw,l])=>`<button class="chip ${s.chargingPowerKW===kw?"sel-cyan":""}" data-power="${kw}" type="button">${l}</button>`).join("")}
        </div>
      </div>

      <!-- Schedule -->
      <div class="sh">Off-Peak Schedule</div>
      <div style="padding:0 16px 20px;display:flex;flex-direction:column;gap:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div><div style="font-size:14px;font-weight:600;">Auto-schedule</div><div style="font-size:12px;color:var(--sp-t3);margin-top:3px;">Charge at off-peak rate</div></div>
          <label class="sp-switch"><input type="checkbox" id="scheduleToggle" ${s.scheduledChargeEnabled?"checked":""}/><span class="sp-switch-track"></span></label>
        </div>
        ${s.scheduledChargeEnabled?`<div style="display:flex;justify-content:space-between;align-items:center;"><span style="font-size:14px;">Start Time</span><input type="time" class="sp-time" id="scheduleTime" value="${esc(s.scheduledChargeStartTime)}"/></div>`:""}
      </div>
    `;
  }

  // ── CLIMATE TAB ───────────────────────────────────────────
  function renderClimate() {
    const s = snap.state;
    const diff = s.targetTemperatureC - s.interiorTemperatureC;
    const statusLbl = s.isClimateOn ? (Math.abs(diff)<0.3 ? "Maintaining target" : diff>0 ? "Heating cabin..." : "Cooling cabin...") : "System Off";
    const tempColor = s.isClimateOn ? "#FFC107" : "var(--sp-t1)";

    return `
      <!-- Temp overview -->
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:2px;background:var(--sp-line);">
        <div class="metric-box">
          <div class="metric-label">Cabin</div>
          <div class="metric-val" style="color:${tempColor};">${s.interiorTemperatureC.toFixed(1)} °C</div>
          <div style="font-size:11px;color:${s.isClimateOn?"var(--sp-amber)":"var(--sp-t3)"};margin-top:3px;font-weight:600;">${statusLbl}</div>
        </div>
        <div class="metric-box">
          <div class="metric-label">Exterior</div>
          <div class="metric-val">${s.exteriorTemperatureC.toFixed(1)} °C</div>
          <div style="font-size:11px;color:var(--sp-t3);margin-top:3px;font-weight:600;">Prague Ambient</div>
        </div>
      </div>

      <!-- Target -->
      <div class="sh">Target Temperature</div>
      <div style="padding:0 16px;">
        <div class="temp-block">
          <button class="temp-step-btn" id="tempDown" type="button">−</button>
          <div class="temp-readout" style="color:${tempColor};">${s.targetTemperatureC.toFixed(1)}<span style="font-size:28px;font-weight:700;">°</span></div>
          <button class="temp-step-btn" id="tempUp" type="button">+</button>
        </div>
        <button class="sp-cta ${s.isClimateOn?"sp-cta-rose":"sp-cta-green"}" id="climateCta" type="button" ${pending.has("climate")?"disabled":""} style="margin:0;width:100%;margin-bottom:20px;">
          ${pending.has("climate")?'<span class="spinner"></span>':I.fan}
          ${s.isClimateOn?"Turn Off Climate":"Start Climate"}
        </button>
      </div>

      <!-- Comfort -->
      <div class="sh">Comfort & Defrost</div>
      ${spRow({id:"seatD",icon:I.flame,title:"Driver Seat Heater",sub:seatTxt(s.driverSeatHeatLevel),activeClass:s.driverSeatHeatLevel>0?"is-active-amber":"",trail:s.driverSeatHeatLevel>0?`<span class="badge badge-amber">L${s.driverSeatHeatLevel}</span>`:""})}
      <div class="div-line"></div>
      ${spRow({id:"seatP",icon:I.flame,title:"Passenger Seat Heater",sub:seatTxt(s.passengerSeatHeatLevel),activeClass:s.passengerSeatHeatLevel>0?"is-active-amber":"",trail:s.passengerSeatHeatLevel>0?`<span class="badge badge-amber">L${s.passengerSeatHeatLevel}</span>`:""})}
      <div class="div-line"></div>
      ${spRow({id:"steeringHeat",icon:I.wheel,title:"Steering Wheel Heat",sub:s.isSteeringWheelHeatOn?"On":"Off",activeClass:s.isSteeringWheelHeatOn?"is-active-amber":"",trail:s.isSteeringWheelHeatOn?'<span class="badge badge-amber">On</span>':""})}
      <div class="div-line"></div>
      ${spRow({id:"toggleDefrost",icon:I.wind,title:"Windshield Defrost",sub:s.isDefrostOn?"Active":"Off",activeClass:s.isDefrostOn?"is-active-cyan":"",trail:s.isDefrostOn?'<span class="badge badge-cyan">On</span>':"",loading:pending.has("defrost")})}
      <div class="spacer-md"></div>
    `;
  }

  // ── TRIPS TAB ─────────────────────────────────────────────
  function renderTrips() {
    if (selectedTripId) {
      const t = snap.trips.find(x => x.id === selectedTripId);
      if (t) return renderTripDetail(t);
      selectedTripId = null;
    }

    const s = snap.state;
    const sum = tsSummary(snap.trips);

    return `
      <!-- Stats -->
      <div class="stats-row">
        <div class="stat-cell"><div class="stat-val">${sum.dist.toFixed(0)}</div><div class="stat-unit">km</div><div class="stat-lbl">Distance</div></div>
        <div class="stat-cell"><div class="stat-val" style="color:var(--sp-green);">${sum.avg.toFixed(1)}</div><div class="stat-unit">kWh/100</div><div class="stat-lbl">Consumption</div></div>
        <div class="stat-cell"><div class="stat-val" style="color:var(--sp-cyan);">${sum.regen.toFixed(1)}</div><div class="stat-unit">kWh</div><div class="stat-lbl">Recuperated</div></div>
      </div>

      <!-- Trip list -->
      <div class="sh">Recent Trips</div>
      ${snap.trips.map(t => `
        <button class="trip-row" data-trip="${esc(t.id)}" type="button">
          <div class="trip-thumb">${tripRating(t).slice(0,2).toUpperCase()}</div>
          <div style="flex:1;min-width:0;">
            <div class="trip-title">${esc(t.startLocation)} → ${esc(t.endLocation)}</div>
            <div class="trip-sub">${fmtDate(t.endedAt)} · ${t.distanceKm.toFixed(1)} km · ${tripCons(t).toFixed(1)} kWh/100</div>
          </div>
          <span style="color:var(--sp-t3)">${I.chevron}</span>
        </button>
        <div class="div-line"></div>
      `).join("")}

      <!-- Profile -->
      <div class="sh">Vehicle Profile</div>
      <div class="prof-row"><span class="prof-row-label">Model</span><span class="prof-row-val">${esc(s.modelName)}</span></div>
      <div class="prof-row"><span class="prof-row-label">VIN Ending</span><span class="prof-row-val">••••${esc(s.vinSuffix)}</span></div>
      <div class="prof-row"><span class="prof-row-label">Battery</span><span class="prof-row-val">${Math.round(s.batteryCapacityKWh)} kWh</span></div>
      <div class="prof-row"><span class="prof-row-label">Odometer</span><span class="prof-row-val">${s.odometerKm.toFixed(1)} km</span></div>
      <div class="danger-row">
        <button class="sp-danger" id="openResetBtn" type="button">Reset Demo Data</button>
      </div>
    `;
  }

  function renderTripDetail(t) {
    const dur = tripDur(t);
    const cons = tripCons(t);
    const recupPct = t.energyUsedKWh > 0 ? Math.min(100,Math.round((t.regeneratedKWh/t.energyUsedKWh)*100)) : 0;
    return `
      <div style="padding:14px 16px 0;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:12px;font-weight:700;color:var(--sp-t3);">${fmtDate(t.startedAt)}</span>
          <span class="badge badge-green">${tripRating(t)}</span>
        </div>
        <div style="margin:14px 0;display:flex;flex-direction:column;gap:8px;">
          <div style="display:flex;align-items:center;gap:10px;font-size:15px;font-weight:700;"><span style="width:10px;height:10px;border-radius:50%;background:var(--sp-green);display:inline-block;"></span>${esc(t.startLocation)}</div>
          <div style="display:flex;align-items:center;gap:10px;font-size:15px;font-weight:700;"><span style="width:10px;height:10px;border-radius:50%;background:var(--sp-cyan);display:inline-block;"></span>${esc(t.endLocation)}</div>
        </div>
      </div>
      <div class="metrics-grid">
        <div class="metric-box"><div class="metric-label">Distance</div><div class="metric-val">${t.distanceKm.toFixed(1)} km</div></div>
        <div class="metric-box"><div class="metric-label">Duration</div><div class="metric-val">${dur} min</div></div>
        <div class="metric-box"><div class="metric-label">kWh/100</div><div class="metric-val">${cons.toFixed(1)}</div></div>
      </div>
      <div class="detail-sh">Energy</div>
      <div class="metrics-grid">
        <div class="metric-box"><div class="metric-label">Consumed</div><div class="metric-val">${t.energyUsedKWh.toFixed(1)} kWh</div></div>
        <div class="metric-box"><div class="metric-label">Recuperated</div><div class="metric-val" style="color:var(--sp-cyan);">+${t.regeneratedKWh.toFixed(1)}</div></div>
        <div class="metric-box"><div class="metric-label">Recovery</div><div class="metric-val" style="color:var(--sp-cyan);">${recupPct}%</div></div>
      </div>
      <div class="detail-sh">Driving Conditions</div>
      <div class="metrics-grid">
        <div class="metric-box"><div class="metric-label">Avg Speed</div><div class="metric-val">${Math.round(t.averageSpeedKmh)} km/h</div></div>
        <div class="metric-box"><div class="metric-label">Max Speed</div><div class="metric-val">${Math.round(t.maxSpeedKmh)} km/h</div></div>
        <div class="metric-box"><div class="metric-label">Ambient</div><div class="metric-val">${t.ambientTempC.toFixed(1)} °C</div></div>
      </div>
      <div class="spacer-md"></div>
    `;
  }

  // ── Nav ───────────────────────────────────────────────────
  function renderNav() {
    $navBack.innerHTML = "";
    $navRight.innerHTML = "";

    if (activeTab === "vehicle") {
      $navTitle.textContent = snap.state.vehicleName;
      const on = snap.state.isSentryModeEnabled;
      $navRight.innerHTML = `<button class="nav-pill ${on?"sentry-on":""}" id="sentryBtn" type="button" ${pending.has("sentry")?"disabled":""}>${I.shield} ${on?"Sentry On":"Sentry Off"}</button>`;
      document.getElementById("sentryBtn").onclick = A.sentry;
    } else if (activeTab === "charging") {
      $navTitle.textContent = "Charging";
    } else if (activeTab === "climate") {
      $navTitle.textContent = "Climate";
    } else if (activeTab === "trips") {
      if (selectedTripId) {
        $navTitle.textContent = "Trip Details";
        $navBack.innerHTML = `<button class="nav-pill back" id="backBtn" type="button">${I.back} Trips</button>`;
        document.getElementById("backBtn").onclick = () => { selectedTripId = null; render(); };
      } else {
        $navTitle.textContent = "Trips";
        $navRight.innerHTML = `<button class="nav-pill${pending.has("sim")?" ":""}back" id="simBtn" type="button" ${pending.has("sim")?"disabled":""}>${pending.has("sim")?'<span class="spinner"></span>':"+ Trip"}</button>`;
        document.getElementById("simBtn").onclick = A.simTrip;
      }
    }
  }

  // ── Main render ───────────────────────────────────────────
  function render() {
    renderNav();
    document.querySelectorAll(".tab-item").forEach(b => b.classList.toggle("is-active", b.dataset.tab === activeTab));

    const prevScroll = $viewport.scrollTop;
    if      (activeTab === "vehicle")  $viewport.innerHTML = renderVehicle();
    else if (activeTab === "charging") $viewport.innerHTML = renderCharging();
    else if (activeTab === "climate")  $viewport.innerHTML = renderClimate();
    else if (activeTab === "trips")    $viewport.innerHTML = renderTrips();

    wireEvents();
    $viewport.scrollTop = prevScroll;
  }

  function wireEvents() {
    // Generic action buttons
    $viewport.querySelectorAll("[data-action]").forEach(btn => {
      btn.addEventListener("click", () => {
        const k = btn.dataset.action;
        if      (k==="toggleLock")    A.lock();
        else if (k==="toggleClimate") A.climate();
        else if (k==="togglePort")    A.port();
        else if (k==="toggleTrunk")   A.trunk();
        else if (k==="toggleHood")    A.hood();
        else if (k==="flashHorn")     A.flash();
        else if (k==="seatD")         A.seatD();
        else if (k==="seatP")         A.seatP();
        else if (k==="steeringHeat")  A.steering();
        else if (k==="toggleDefrost") A.defrost();
      });
    });

    // Charging tab
    document.getElementById("chargingCta")?.addEventListener("click", A.charging);

    const slider = document.getElementById("limitSlider");
    if (slider) {
      slider.addEventListener("input", e => {
        A.setLimit(+e.target.value);
        const ro = document.getElementById("limitReadout");
        if (ro) ro.textContent = `${snap.state.chargeLimitPercent}% · ${limitKm()} km`;
      });
      slider.addEventListener("change", () => { save(snap); render(); });
    }

    $viewport.querySelectorAll("[data-limit]").forEach(b => b.addEventListener("click", () => { A.setLimit(+b.dataset.limit); render(); }));
    $viewport.querySelectorAll("[data-power]").forEach(b => b.addEventListener("click", () => A.setPower(+b.dataset.power)));

    document.getElementById("cableToggle")?.addEventListener("change", e => A.setCable(e.target.checked));
    document.getElementById("scheduleToggle")?.addEventListener("change", e => A.setSchedule(e.target.checked));
    document.getElementById("scheduleTime")?.addEventListener("change", e => A.setTime(e.target.value));

    // Climate tab
    document.getElementById("tempDown")?.addEventListener("click", A.tempDown);
    document.getElementById("tempUp")?.addEventListener("click", A.tempUp);
    document.getElementById("climateCta")?.addEventListener("click", A.climate);

    // Trips tab
    $viewport.querySelectorAll("[data-trip]").forEach(b => b.addEventListener("click", () => { selectedTripId = b.dataset.trip; render(); }));
    document.getElementById("openResetBtn")?.addEventListener("click", () => { $resetModal.hidden = false; });
  }

  // ── Tabs ──────────────────────────────────────────────────
  document.querySelectorAll(".tab-item").forEach(btn => {
    btn.addEventListener("click", () => {
      const t = btn.dataset.tab;
      if (t !== "trips") selectedTripId = null;
      activeTab = t;
      $viewport.scrollTop = 0;
      render();
    });
  });

  // ── Reset modal ───────────────────────────────────────────
  document.getElementById("cancelResetBtn").onclick  = () => { $resetModal.hidden = true; };
  document.getElementById("confirmResetBtn").onclick = () => { $resetModal.hidden = true; reset(); };

  // ── Boot ──────────────────────────────────────────────────
  render();
})();
