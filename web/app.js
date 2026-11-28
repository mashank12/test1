(() => {
  "use strict";

  const STORAGE_KEY = "enyaq_companion_web_v1";
  const COMMAND_LATENCY_MS = 280;
  const TICK_INTERVAL_MS = 2000;

  // MARK: - Icons (Lucide-inspired crisp inline SVGs)
  const ICONS = {
    lock: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    unlock: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg>',
    fan: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 12c0-3 2.5-5.5 5-5.5 2 0 3.5 1.5 3.5 3.5S19 13 17 13H7c-2 0-3.5-1.5-3.5-3.5S5 6 7 6c2.5 0 5 2.5 5 6Z"/><path d="M12 12c0 3-2.5 5.5-5 5.5-2 0-3.5-1.5-3.5-3.5S5 11 7 11h10c2 0 3.5 1.5 3.5 3.5S19 18 17 18c-2.5 0-5-2.5-5-6Z"/></svg>',
    plug: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a6 6 0 0 1-12 0V8Z"/></svg>',
    trunk: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17H3v-5l3-4h9l4 4v5h-2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/><path d="M15 8l4-3"/></svg>',
    hood: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17H3v-4l4-5h9l4 4v5h-2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/><path d="M7 8l-3-3"/></svg>',
    flash: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v3"/><path d="M5.6 5.6l2.1 2.1"/><path d="M18.4 5.6l-2.1 2.1"/><path d="M8 14a4 4 0 0 1 8 0c0 2-1.5 3-1.5 4.5h-5C9.5 17 8 16 8 14Z"/><path d="M10 21h4"/></svg>',
    shield: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    flame: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>',
    wheel: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><path d="M12 14.5V21"/><path d="M9.6 11.2 3.5 9"/><path d="M14.4 11.2 20.5 9"/></svg>',
    wind: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2"/><path d="M9.6 4.6A2 2 0 1 1 11 8H2"/><path d="M12.6 19.4A2 2 0 1 0 14 16H2"/></svg>',
    bolt: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 4 14h7l-1 8 10-12h-7l0-8z"/></svg>',
    pin: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>'
  };

  // MARK: - Default Škoda Enyaq 85 Fixtures
  function createDefaultSnapshot() {
    const now = Date.now();
    const hoursAgo = (h, durMin) => {
      const end = new Date(now - h * 3600 * 1000);
      const start = new Date(end.getTime() - durMin * 60 * 1000);
      return { startedAt: start.toISOString(), endedAt: end.toISOString() };
    };

    return {
      state: {
        vehicleName: "My Enyaq",
        modelName: "Škoda Enyaq 85",
        licensePlate: "EL 4829A",
        vinSuffix: "894210",
        odometerKm: 14628.4,
        isOnline: true,
        lastUpdated: new Date(now).toISOString(),
        batteryCapacityKWh: 77.0,
        batteryLevelPercent: 68,
        maxRangeKm: 545.0,
        chargeLimitPercent: 80,
        chargingState: "pluggedInIdle", // disconnected | pluggedInIdle | charging | complete
        chargingPowerKW: 11.0,
        isChargePortOpen: true,
        scheduledChargeEnabled: true,
        scheduledChargeStartTime: "23:00",
        isLocked: true,
        isHoodOpen: false,
        isTrunkOpen: false,
        isSentryModeEnabled: true,
        isClimateOn: false,
        targetTemperatureC: 21.5,
        interiorTemperatureC: 16.0,
        exteriorTemperatureC: 9.5,
        driverSeatHeatLevel: 0,
        passengerSeatHeatLevel: 0,
        isSteeringWheelHeatOn: false,
        isDefrostOn: false,
        latitude: 50.0755,
        longitude: 14.4378,
        parkedAddress: "Václavské náměstí 42, Prague"
      },
      trips: [
        {
          id: "trip-1",
          ...hoursAgo(4, 34),
          startLocation: "Karlín Office Hub",
          endLocation: "Václavské náměstí 42",
          distanceKm: 24.6,
          energyUsedKWh: 3.9,
          regeneratedKWh: 0.9,
          averageSpeedKmh: 43.4,
          maxSpeedKmh: 82.0,
          ambientTempC: 10.0
        },
        {
          id: "trip-2",
          ...hoursAgo(19, 22),
          startLocation: "Home Garage",
          endLocation: "Karlín Office Hub",
          distanceKm: 15.2,
          energyUsedKWh: 2.3,
          regeneratedKWh: 0.6,
          averageSpeedKmh: 41.5,
          maxSpeedKmh: 70.0,
          ambientTempC: 8.5
        },
        {
          id: "trip-3",
          ...hoursAgo(46, 78),
          startLocation: "Prague Center",
          endLocation: "Mladá Boleslav",
          distanceKm: 68.4,
          energyUsedKWh: 12.6,
          regeneratedKWh: 1.8,
          averageSpeedKmh: 89.2,
          maxSpeedKmh: 132.0,
          ambientTempC: 7.0
        },
        {
          id: "trip-4",
          ...hoursAgo(72, 28),
          startLocation: "Letná Park",
          endLocation: "Home Garage",
          distanceKm: 18.9,
          energyUsedKWh: 2.8,
          regeneratedKWh: 0.8,
          averageSpeedKmh: 40.5,
          maxSpeedKmh: 65.0,
          ambientTempC: 11.0
        },
        {
          id: "trip-5",
          ...hoursAgo(102, 52),
          startLocation: "Prague West",
          endLocation: "Karlštejn",
          distanceKm: 41.7,
          energyUsedKWh: 6.4,
          regeneratedKWh: 1.5,
          averageSpeedKmh: 58.1,
          maxSpeedKmh: 96.0,
          ambientTempC: 12.5
        },
        {
          id: "trip-6",
          ...hoursAgo(134, 16),
          startLocation: "Home Garage",
          endLocation: "Supermarket Chodov",
          distanceKm: 9.8,
          energyUsedKWh: 1.6,
          regeneratedKWh: 0.4,
          averageSpeedKmh: 36.8,
          maxSpeedKmh: 55.0,
          ambientTempC: 9.0
        }
      ]
    };
  }

  function clampState(s) {
    s.batteryLevelPercent = Math.min(100, Math.max(0, Math.round(s.batteryLevelPercent)));
    s.chargeLimitPercent = Math.min(100, Math.max(50, Math.round(s.chargeLimitPercent)));
    s.targetTemperatureC = Math.min(28.0, Math.max(16.0, Math.round(s.targetTemperatureC * 2) / 2));
    s.driverSeatHeatLevel = Math.min(3, Math.max(0, Math.round(s.driverSeatHeatLevel)));
    s.passengerSeatHeatLevel = Math.min(3, Math.max(0, Math.round(s.passengerSeatHeatLevel)));
    return s;
  }

  function loadSnapshot() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const fresh = createDefaultSnapshot();
        saveSnapshot(fresh);
        return fresh;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.state || !Array.isArray(parsed.trips)) {
        throw new Error("Invalid snapshot");
      }
      parsed.state = clampState(parsed.state);
      return parsed;
    } catch {
      const fresh = createDefaultSnapshot();
      saveSnapshot(fresh);
      return fresh;
    }
  }

  function saveSnapshot(snap) {
    try {
      snap.state = clampState(snap.state);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(snap));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }

  // MARK: - App State
  let snapshot = loadSnapshot();
  let activeTab = "vehicle";
  let selectedTripId = null;
  let pendingActions = new Set();
  let isFlashingHeadlights = false;
  let flashTimer = null;
  let toastTimer = null;
  let activeToast = null;

  // DOM Refs
  const viewport = document.getElementById("viewport");
  const navTitle = document.getElementById("navTitle");
  const navBackSlot = document.getElementById("navBackSlot");
  const navRightSlot = document.getElementById("navRightSlot");
  const toastContainer = document.getElementById("toastContainer");
  const resetModal = document.getElementById("resetModal");
  const statusBarTime = document.getElementById("statusBarTime");

  // MARK: - Computed Metrics
  function estimatedRangeKm(s = snapshot.state) {
    return Math.round((s.batteryLevelPercent / 100) * s.maxRangeKm);
  }

  function targetRangeKm(s = snapshot.state) {
    return Math.round((s.chargeLimitPercent / 100) * s.maxRangeKm);
  }

  function estimatedMinutesToTarget(s = snapshot.state) {
    if (s.chargingState !== "charging" || s.batteryLevelPercent >= s.chargeLimitPercent || s.chargingPowerKW <= 0) {
      return null;
    }
    const kwhNeeded = s.batteryCapacityKWh * ((s.chargeLimitPercent - s.batteryLevelPercent) / 100);
    return Math.max(1, Math.round((kwhNeeded / s.chargingPowerKW) * 60));
  }

  function chargingLabel(cs) {
    switch (cs) {
      case "disconnected": return "Disconnected";
      case "pluggedInIdle": return "Plugged In";
      case "charging": return "Charging";
      case "complete": return "Charge Complete";
      default: return "Unknown";
    }
  }

  function formatDurationMin(startIso, endIso) {
    const mins = Math.round((new Date(endIso) - new Date(startIso)) / 60000);
    return Math.max(1, mins);
  }

  function computeTripSummary(trips) {
    const totalDistanceKm = trips.reduce((sum, t) => sum + t.distanceKm, 0);
    const totalEnergyUsedKWh = trips.reduce((sum, t) => sum + t.energyUsedKWh, 0);
    const totalRecuperatedKWh = trips.reduce((sum, t) => sum + t.regeneratedKWh, 0);
    const avgConsumption = totalDistanceKm > 0 ? (totalEnergyUsedKWh / totalDistanceKm) * 100 : 0;
    return {
      totalDistanceKm,
      totalEnergyUsedKWh,
      totalRecuperatedKWh,
      avgConsumption,
      tripCount: trips.length
    };
  }

  function formatRelativeTime(iso) {
    const sec = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
    if (sec < 10) return "Updated just now";
    if (sec < 60) return `${sec}s ago`;
    const mins = Math.round(sec / 60);
    return `${mins}m ago`;
  }

  function formatTripDate(iso) {
    return new Date(iso).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  // MARK: - Toast & Audio Feedback
  function showToast(message, style = "info") {
    activeToast = { message, style };
    renderToast();
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      activeToast = null;
      renderToast();
    }, 2800);
  }

  function renderToast() {
    if (!activeToast) {
      toastContainer.innerHTML = "";
      return;
    }
    toastContainer.innerHTML = `
      <div class="toast-banner ${activeToast.style}">
        <span>${escapeHtml(activeToast.message)}</span>
        <button class="toast-close" type="button" aria-label="Dismiss">&times;</button>
      </div>
    `;
    toastContainer.querySelector(".toast-close").addEventListener("click", () => {
      clearTimeout(toastTimer);
      activeToast = null;
      renderToast();
    });
  }

  function playHornBeep() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      [0, 0.18].forEach((offset) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.value = 440;
        gain.gain.setValueAtTime(0.06, ctx.currentTime + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + offset + 0.12);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + offset);
        osc.stop(ctx.currentTime + offset + 0.13);
      });
    } catch {
      // Ignore if audio context unavailable
    }
  }

  // MARK: - Command Execution & Simulation Loop
  function performCommand(actionKey, fn) {
    if (pendingActions.has(actionKey)) return;
    pendingActions.add(actionKey);
    render();
    setTimeout(() => {
      pendingActions.delete(actionKey);
      fn();
      snapshot.state.lastUpdated = new Date().toISOString();
      saveSnapshot(snapshot);
      render();
    }, COMMAND_LATENCY_MS);
  }

  function persistAndRender() {
    snapshot.state.lastUpdated = new Date().toISOString();
    saveSnapshot(snapshot);
    render();
  }

  setInterval(() => {
    let mutated = false;
    const s = snapshot.state;

    if (s.chargingState === "charging") {
      if (s.batteryLevelPercent < s.chargeLimitPercent) {
        s.batteryLevelPercent = Math.min(s.chargeLimitPercent, s.batteryLevelPercent + 1);
        s.lastUpdated = new Date().toISOString();
        mutated = true;
        if (s.batteryLevelPercent >= s.chargeLimitPercent) {
          s.chargingState = "complete";
          showToast(`Charging complete (${s.chargeLimitPercent}%)`, "success");
        }
      } else {
        s.chargingState = "complete";
        mutated = true;
      }
    }

    if (s.isClimateOn) {
      const diff = s.targetTemperatureC - s.interiorTemperatureC;
      if (Math.abs(diff) >= 0.25) {
        const step = diff > 0 ? 0.5 : -0.5;
        const next = s.interiorTemperatureC + step;
        s.interiorTemperatureC =
          (diff > 0 && next >= s.targetTemperatureC) || (diff < 0 && next <= s.targetTemperatureC)
            ? s.targetTemperatureC
            : Math.round(next * 10) / 10;
        s.lastUpdated = new Date().toISOString();
        mutated = true;
      }
    } else {
      const ambientDiff = s.exteriorTemperatureC - s.interiorTemperatureC;
      if (Math.abs(ambientDiff) >= 0.2) {
        const drift = ambientDiff > 0 ? 0.1 : -0.1;
        s.interiorTemperatureC = Math.round((s.interiorTemperatureC + drift) * 10) / 10;
        mutated = true;
      }
    }

    if (mutated) {
      saveSnapshot(snapshot);
      const activeEl = document.activeElement;
      if (!activeEl || (activeEl.type !== "range" && activeEl.type !== "time")) {
        render();
      }
    }
  }, TICK_INTERVAL_MS);

  // Update notch clock
  function updateClock() {
    const now = new Date();
    statusBarTime.textContent = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  updateClock();
  setInterval(updateClock, 30000);

  // MARK: - Actions
  const actions = {
    toggleLock() {
      performCommand("lock", () => {
        snapshot.state.isLocked = !snapshot.state.isLocked;
        showToast(snapshot.state.isLocked ? "Vehicle locked" : "Vehicle unlocked");
      });
    },
    toggleClimate() {
      performCommand("climate", () => {
        snapshot.state.isClimateOn = !snapshot.state.isClimateOn;
        if (!snapshot.state.isClimateOn) snapshot.state.isDefrostOn = false;
        showToast(
          snapshot.state.isClimateOn
            ? `Climate control started (${snapshot.state.targetTemperatureC.toFixed(1)} °C)`
            : "Climate control turned off"
        );
      });
    },
    toggleChargePort() {
      performCommand("chargePort", () => {
        if (snapshot.state.chargingState === "charging") {
          showToast("Stop charging before closing port", "warning");
          return;
        }
        snapshot.state.isChargePortOpen = !snapshot.state.isChargePortOpen;
        if (!snapshot.state.isChargePortOpen) snapshot.state.chargingState = "disconnected";
        showToast(snapshot.state.isChargePortOpen ? "Charge port opened" : "Charge port closed");
      });
    },
    toggleTrunk() {
      performCommand("trunk", () => {
        snapshot.state.isTrunkOpen = !snapshot.state.isTrunkOpen;
        showToast(snapshot.state.isTrunkOpen ? "Trunk opened" : "Trunk closed");
      });
    },
    toggleHood() {
      performCommand("hood", () => {
        snapshot.state.isHoodOpen = !snapshot.state.isHoodOpen;
        showToast(snapshot.state.isHoodOpen ? "Hood unlatched" : "Hood closed");
      });
    },
    flashHorn() {
      performCommand("flashHorn", () => {
        isFlashingHeadlights = true;
        playHornBeep();
        clearTimeout(flashTimer);
        flashTimer = setTimeout(() => {
          isFlashingHeadlights = false;
          render();
        }, 1600);
        showToast("Headlights flashed & horn sounded");
      });
    },
    toggleSentry() {
      performCommand("sentry", () => {
        snapshot.state.isSentryModeEnabled = !snapshot.state.isSentryModeEnabled;
        showToast(snapshot.state.isSentryModeEnabled ? "Sentry Mode armed" : "Sentry Mode disarmed");
      });
    },
    toggleCharging() {
      performCommand("charging", () => {
        const s = snapshot.state;
        if (s.chargingState === "disconnected") {
          showToast("Connect charging cable first", "warning");
        } else if (s.chargingState === "pluggedInIdle") {
          if (s.batteryLevelPercent >= s.chargeLimitPercent) {
            s.chargingState = "complete";
            showToast(`Battery is already at ${s.chargeLimitPercent}% limit`, "success");
          } else {
            s.chargingState = "charging";
            showToast(`Charging started at ${Math.round(s.chargingPowerKW)} kW`, "success");
          }
        } else if (s.chargingState === "charging") {
          s.chargingState = "pluggedInIdle";
          showToast("Charging stopped");
        } else if (s.chargingState === "complete") {
          if (s.batteryLevelPercent < s.chargeLimitPercent) {
            s.chargingState = "charging";
            showToast("Charging resumed", "success");
          } else {
            showToast(`Charge limit (${s.chargeLimitPercent}%) reached`, "success");
          }
        }
      });
    },
    setCableConnected(connected) {
      const s = snapshot.state;
      if (connected) {
        s.isChargePortOpen = true;
        s.chargingState = s.batteryLevelPercent >= s.chargeLimitPercent ? "complete" : "pluggedInIdle";
        showToast("Charging cable connected");
      } else {
        s.chargingState = "disconnected";
        showToast("Charging cable disconnected");
      }
      persistAndRender();
    },
    setChargeLimit(limit, skipRender = false) {
      const clamped = Math.min(100, Math.max(50, Math.round(limit)));
      const s = snapshot.state;
      s.chargeLimitPercent = clamped;
      if (s.chargingState === "charging" && s.batteryLevelPercent >= clamped) {
        s.chargingState = "complete";
      } else if (s.chargingState === "complete" && s.batteryLevelPercent < clamped) {
        s.chargingState = "pluggedInIdle";
      }
      if (skipRender) {
        s.lastUpdated = new Date().toISOString();
        saveSnapshot(snapshot);
      } else {
        persistAndRender();
      }
    },
    setChargingPower(kw) {
      snapshot.state.chargingPowerKW = kw;
      persistAndRender();
    },
    adjustTargetTemp(delta) {
      const s = snapshot.state;
      const next = Math.min(28.0, Math.max(16.0, Math.round((s.targetTemperatureC + delta) * 2) / 2));
      if (next === s.targetTemperatureC) return;
      s.targetTemperatureC = next;
      persistAndRender();
    },
    cycleSeat(side) {
      const s = snapshot.state;
      if (side === "driver") {
        s.driverSeatHeatLevel = (s.driverSeatHeatLevel + 1) % 4;
        if (s.driverSeatHeatLevel > 0) s.isClimateOn = true;
      } else {
        s.passengerSeatHeatLevel = (s.passengerSeatHeatLevel + 1) % 4;
        if (s.passengerSeatHeatLevel > 0) s.isClimateOn = true;
      }
      persistAndRender();
    },
    toggleSteeringWheel() {
      const s = snapshot.state;
      s.isSteeringWheelHeatOn = !s.isSteeringWheelHeatOn;
      if (s.isSteeringWheelHeatOn) s.isClimateOn = true;
      persistAndRender();
    },
    toggleDefrost() {
      performCommand("defrost", () => {
        const s = snapshot.state;
        s.isDefrostOn = !s.isDefrostOn;
        if (s.isDefrostOn) {
          s.isClimateOn = true;
          s.targetTemperatureC = Math.max(s.targetTemperatureC, 24.0);
          showToast("Windshield defrost activated");
        } else {
          showToast("Windshield defrost off");
        }
      });
    },
    simulateTrip() {
      performCommand("simulateTrip", () => {
        const routes = [
          ["Václavské náměstí 42", "Prague Airport (PRG)", 19.4, 44.0, 95.0],
          ["Prague Center", "Průhonice Park", 17.8, 39.0, 88.0],
          ["Home Garage", "Dejvice Tech Hub", 12.6, 34.0, 68.0],
          ["Karlín Office Hub", "Beroun", 38.5, 76.0, 124.0],
          ["Vinohrady", "Říčany", 24.2, 51.0, 102.0]
        ];
        const r = routes[Math.floor(Math.random() * routes.length)];
        const dist = r[2];
        const factor = (14.8 + Math.random() * 3.4) / 100;
        const energyUsed = Math.round(dist * factor * 10) / 10;
        const regen = Math.round(energyUsed * (0.16 + Math.random() * 0.1) * 10) / 10;
        const durMin = Math.max(12, Math.round((dist / r[3]) * 60));
        const end = new Date();
        const start = new Date(end.getTime() - durMin * 60000);

        const newTrip = {
          id: `trip-${Date.now()}`,
          startedAt: start.toISOString(),
          endedAt: end.toISOString(),
          startLocation: r[0],
          endLocation: r[1],
          distanceKm: dist,
          energyUsedKWh: energyUsed,
          regeneratedKWh: regen,
          averageSpeedKmh: r[3],
          maxSpeedKmh: r[4],
          ambientTempC: snapshot.state.exteriorTemperatureC
        };

        snapshot.trips.unshift(newTrip);
        const s = snapshot.state;
        s.odometerKm = Math.round((s.odometerKm + dist) * 10) / 10;
        const netEnergy = Math.max(0.5, energyUsed - regen);
        const drain = Math.max(1, Math.round((netEnergy / s.batteryCapacityKWh) * 100));
        s.batteryLevelPercent = Math.max(8, s.batteryLevelPercent - drain);
        if (s.chargingState === "complete" && s.batteryLevelPercent < s.chargeLimitPercent) {
          s.chargingState = "disconnected";
          s.isChargePortOpen = false;
        }
        showToast(`Logged ${dist.toFixed(1)} km trip to ${r[1]}`, "success");
      });
    },
    resetDemoData() {
      snapshot = createDefaultSnapshot();
      selectedTripId = null;
      saveSnapshot(snapshot);
      showToast("Demo data restored");
      render();
    }
  };

  // MARK: - View Templates
  function renderQuickButton({ id, title, subtitle, icon, activeClass, loading }) {
    return `
      <button class="action-btn ${activeClass || ""}" data-action="${id}" type="button" ${loading ? "disabled" : ""}>
        <div class="action-btn-top">
          <span class="action-icon-circle">${loading ? '<span class="spinner"></span>' : icon}</span>
          <span class="action-dot"></span>
        </div>
        <div>
          <div class="action-title">${escapeHtml(title)}</div>
          <div class="action-sub">${escapeHtml(subtitle)}</div>
        </div>
      </button>
    `;
  }

  function renderEnyaqIllustration(s) {
    return `
      <svg class="enyaq-svg" viewBox="0 0 320 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Škoda Enyaq SUV silhouette">
        <defs>
          <linearGradient id="bodyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#F8FAFC"/>
            <stop offset="60%" stop-color="#94A3B8"/>
            <stop offset="100%" stop-color="#475569"/>
          </linearGradient>
        </defs>
        <!-- Ground shadow -->
        <ellipse cx="160" cy="105" rx="128" ry="8" fill="rgba(0,0,0,0.45)"/>
        <!-- SUV Body -->
        <path d="M36 82 L32 62 C33 53 40 48 54 45 L92 40 L128 22 C142 16 176 15 208 20 C230 24 252 38 268 47 L286 53 C294 56 297 64 296 78 L284 84 H260 A24 24 0 0 0 212 84 H110 A24 24 0 0 0 62 84 H36 Z" fill="url(#bodyGrad)"/>
        <!-- Cabin Windows -->
        <path d="M100 42 L132 25 C146 20 176 20 204 24 C222 27 238 38 248 45 L100 42 Z" fill="#0F172A" opacity="0.88"/>
        <line x1="164" y1="21" x2="164" y2="43" stroke="#334155" stroke-width="3"/>
        <!-- Headlight & Taillight -->
        <path d="M276 54 L293 58 L287 64 L272 60 Z" fill="${isFlashingHeadlights ? "#FFFFFF" : "#38BDF8"}"/>
        <path d="M35 55 L48 53 L47 61 L34 62 Z" fill="#F43F5E"/>
        <!-- Charge port indicator -->
        ${s.isChargePortOpen ? '<circle cx="242" cy="56" r="4.5" fill="#22D3EE"/>' : ""}
        <!-- Trunk / Hood accent indicators -->
        ${s.isTrunkOpen ? '<path d="M40 48 L22 26" stroke="#F59E0B" stroke-width="3.5" stroke-linecap="round"/>' : ""}
        ${s.isHoodOpen ? '<path d="M266 47 L292 31" stroke="#F59E0B" stroke-width="3.5" stroke-linecap="round"/>' : ""}
        <!-- Wheels -->
        <circle cx="86" cy="84" r="19" fill="#0B0F14" stroke="#64748B" stroke-width="3"/>
        <circle cx="86" cy="84" r="9" fill="#CBD5E1"/>
        <circle cx="236" cy="84" r="19" fill="#0B0F14" stroke="#64748B" stroke-width="3"/>
        <circle cx="236" cy="84" r="9" fill="#CBD5E1"/>
      </svg>
    `;
  }

  function renderVehicleTab() {
    const s = snapshot.state;
    const rangeKm = estimatedRangeKm(s);
    const mins = estimatedMinutesToTarget(s);
    const barColor =
      s.chargingState === "charging"
        ? "var(--charging-cyan)"
        : s.batteryLevelPercent <= 20
        ? "var(--alert-rose)"
        : "var(--electric-green)";

    const statusText = s.chargingState === "charging" && mins !== null ? `${mins} min left` : chargingLabel(s.chargingState);

    return `
      <section class="ev-card compact vehicle-header">
        <div>
          <h2 class="vehicle-model">${escapeHtml(s.modelName)}</h2>
          <div class="plate-row">
            <span class="plate-badge">${escapeHtml(s.licensePlate)}</span>
            <span class="mono">${Math.round(s.odometerKm).toLocaleString("en-US")} km</span>
          </div>
        </div>
        <div class="online-col">
          <span class="online-badge"><span class="online-dot"></span> Online</span>
          <span class="subtle">${formatRelativeTime(s.lastUpdated)}</span>
        </div>
      </section>

      <section class="ev-card">
        <div class="hero-stage ${isFlashingHeadlights ? "is-flashing" : ""}">
          <div class="status-pills">
            <span class="status-pill ${s.isLocked ? "green" : "amber"}">
              ${s.isLocked ? "Locked" : "Unlocked"}
            </span>
            ${s.isTrunkOpen ? '<span class="status-pill amber">Trunk Open</span>' : ""}
            ${s.isHoodOpen ? '<span class="status-pill amber">Hood Open</span>' : ""}
            ${s.isChargePortOpen ? `<span class="status-pill cyan">${s.chargingState === "charging" ? "Charging" : "Port Open"}</span>` : ""}
          </div>
          <div class="enyaq-svg-wrap">${renderEnyaqIllustration(s)}</div>
        </div>

        <div class="battery-summary">
          <div class="battery-numbers">
            <div>
              <div class="muted" style="font-size:12px;margin-bottom:4px;">Battery &amp; Range</div>
              <div>
                <span class="battery-big mono">${s.batteryLevelPercent}%</span>
                <span class="range-inline mono">&bull; ${rangeKm} km</span>
              </div>
            </div>
            <div style="text-align:right;">
              <div class="muted mono" style="font-size:12px;">Limit ${s.chargeLimitPercent}%</div>
              <div style="font-size:12px;font-weight:650;color:${barColor};margin-top:2px;">${statusText}</div>
            </div>
          </div>

          <div class="battery-bar-track">
            <div class="battery-bar-fill" style="width:${Math.max(4, s.batteryLevelPercent)}%;background:${barColor};"></div>
            <div class="battery-limit-tick" style="left:calc(${s.chargeLimitPercent}% - 1px);"></div>
          </div>
        </div>
      </section>

      <section style="display:flex;flex-direction:column;gap:12px;">
        <h3 class="section-title">Quick Controls</h3>
        <div class="grid-2">
          ${renderQuickButton({
            id: "toggleLock",
            title: s.isLocked ? "Unlock" : "Lock",
            subtitle: s.isLocked ? "Doors locked" : "Doors unlocked",
            icon: s.isLocked ? ICONS.lock : ICONS.unlock,
            activeClass: s.isLocked ? "" : "active-amber",
            loading: pendingActions.has("lock")
          })}
          ${renderQuickButton({
            id: "toggleClimate",
            title: "Climate",
            subtitle: s.isClimateOn ? `Target ${s.targetTemperatureC.toFixed(1)} °C` : `Cabin ${s.interiorTemperatureC.toFixed(1)} °C`,
            icon: ICONS.fan,
            activeClass: s.isClimateOn ? "active-amber" : "",
            loading: pendingActions.has("climate")
          })}
          ${renderQuickButton({
            id: "toggleChargePort",
            title: "Charge Port",
            subtitle: s.isChargePortOpen ? "Open" : "Closed",
            icon: ICONS.plug,
            activeClass: s.isChargePortOpen ? "active-cyan" : "",
            loading: pendingActions.has("chargePort")
          })}
          ${renderQuickButton({
            id: "toggleTrunk",
            title: "Trunk",
            subtitle: s.isTrunkOpen ? "Open" : "Closed",
            icon: ICONS.trunk,
            activeClass: s.isTrunkOpen ? "active-green" : "",
            loading: pendingActions.has("trunk")
          })}
          ${renderQuickButton({
            id: "toggleHood",
            title: "Hood",
            subtitle: s.isHoodOpen ? "Unlatched" : "Closed",
            icon: ICONS.hood,
            activeClass: s.isHoodOpen ? "active-green" : "",
            loading: pendingActions.has("hood")
          })}
          ${renderQuickButton({
            id: "flashHorn",
            title: "Flash & Horn",
            subtitle: isFlashingHeadlights ? "Flashing..." : "Locate vehicle",
            icon: ICONS.flash,
            activeClass: isFlashingHeadlights ? "active-white" : "",
            loading: pendingActions.has("flashHorn")
          })}
        </div>
      </section>

      <section class="ev-card" style="display:flex;flex-direction:column;gap:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="section-title" style="display:inline-flex;align-items:center;gap:6px;">
            ${ICONS.pin} Parked Location
          </span>
          <span style="font-size:11px;font-weight:700;color:var(--electric-green);">GPS Live</span>
        </div>

        <div class="map-box" role="img" aria-label="Parked location map in Prague">
          <svg viewBox="0 0 360 168" preserveAspectRatio="xMidYMid slice">
            <rect width="360" height="168" fill="#0F1724"/>
            <!-- Vltava river curve -->
            <path d="M-10 120 Q 80 95, 130 140 T 270 135 T 370 110" fill="none" stroke="#162A44" stroke-width="22" stroke-linecap="round"/>
            <!-- Prague street grid -->
            <g stroke="#1E293B" stroke-width="2">
              <line x1="0" y1="36" x2="360" y2="54"/>
              <line x1="0" y1="86" x2="360" y2="74"/>
              <line x1="64" y1="0" x2="88" y2="168"/>
              <line x1="180" y1="0" x2="176" y2="168"/>
              <line x1="278" y1="0" x2="256" y2="168"/>
            </g>
            <!-- Václavské náměstí boulevard -->
            <line x1="120" y1="18" x2="238" y2="132" stroke="#334155" stroke-width="8" stroke-linecap="round"/>
            <!-- Park blocks -->
            <rect x="24" y="14" width="38" height="24" rx="5" fill="#132621"/>
            <rect x="284" y="22" width="54" height="34" rx="6" fill="#132621"/>
            <!-- Vehicle GPS Marker -->
            <circle cx="180" cy="78" r="14" fill="rgba(120,250,174,0.22)" class="map-pin-pulse"/>
            <circle cx="180" cy="78" r="8" fill="#78FAAE" stroke="#0A0E14" stroke-width="2.5"/>
            <rect x="194" y="64" width="82" height="22" rx="6" fill="rgba(19,26,36,0.92)" stroke="rgba(255,255,255,0.12)"/>
            <text x="235" y="79" text-anchor="middle" fill="#FFFFFF" font-size="10" font-weight="600">My Enyaq</text>
          </svg>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;font-size:13px;" class="muted">
          <span>${escapeHtml(s.parkedAddress)}</span>
          <span class="mono" style="font-size:11px;">${s.latitude.toFixed(4)}, ${s.longitude.toFixed(4)}</span>
        </div>
      </section>
    `;
  }

  function renderChargingTab() {
    const s = snapshot.state;
    const rangeKm = estimatedRangeKm(s);
    const tRangeKm = targetRangeKm(s);
    const mins = estimatedMinutesToTarget(s);
    const radius = 92;
    const circumference = 2 * Math.PI * radius;
    const dashOffset = circumference * (1 - s.batteryLevelPercent / 100);
    const ringColor =
      s.chargingState === "charging"
        ? "var(--charging-cyan)"
        : s.batteryLevelPercent <= 20 && s.chargingState !== "complete"
        ? "var(--alert-rose)"
        : "var(--electric-green)";

    const limitAngle = (s.chargeLimitPercent / 100) * 2 * Math.PI;
    const markerX = 110 + Math.cos(limitAngle) * radius;
    const markerY = 110 + Math.sin(limitAngle) * radius;

    let ctaLabel = "Start Charging";
    let ctaClass = "green";
    if (s.chargingState === "disconnected") {
      ctaLabel = "Cable Disconnected";
      ctaClass = "muted-btn";
    } else if (s.chargingState === "charging") {
      ctaLabel = "Stop Charging";
      ctaClass = "rose";
    } else if (s.chargingState === "complete") {
      ctaLabel = s.batteryLevelPercent < s.chargeLimitPercent ? "Resume Charging" : "Target Reached";
    }

    let timeRemainingText = "—";
    if (mins !== null) {
      const h = Math.floor(mins / 60);
      const m = mins % 60;
      timeRemainingText = h > 0 ? `${h}h ${m}m` : `${m} min`;
    } else if (s.chargingState === "complete") {
      timeRemainingText = "Done";
    }

    return `
      <section class="ev-card gauge-wrap">
        <div class="ring-gauge">
          <svg viewBox="0 0 220 220">
            <circle cx="110" cy="110" r="${radius}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="18"/>
            <circle cx="110" cy="110" r="${radius}" fill="none" stroke="${ringColor}" stroke-width="18" stroke-linecap="round"
              stroke-dasharray="${circumference.toFixed(2)}" stroke-dashoffset="${dashOffset.toFixed(2)}"
              style="transition: stroke-dashoffset 0.45s ease, stroke 0.3s ease;" />
            <circle cx="${markerX.toFixed(1)}" cy="${markerY.toFixed(1)}" r="5" fill="#FFFFFF" stroke="#0A0E14" stroke-width="2"/>
          </svg>
          <div class="ring-center">
            <span class="ring-status" style="color:${ringColor};">${chargingLabel(s.chargingState)}</span>
            <span class="ring-percent mono">${s.batteryLevelPercent}<span style="font-size:24px;color:var(--text-secondary);">%</span></span>
            <span class="muted mono" style="font-size:14px;">${rangeKm} km range</span>
            ${s.chargingState === "charging" ? `<span class="ring-kw-badge mono">${Math.round(s.chargingPowerKW)} kW</span>` : ""}
          </div>
        </div>

        <button class="primary-cta ${ctaClass}" id="toggleChargingBtn" type="button" ${pendingActions.has("charging") ? "disabled" : ""}>
          ${pendingActions.has("charging") ? '<span class="spinner"></span>' : ICONS.bolt}
          <span>${ctaLabel}</span>
        </button>
      </section>

      <section class="ev-card" style="display:flex;flex-direction:column;gap:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="section-title">Charge Limit</span>
          <span class="mono" id="chargeLimitReadout" style="font-size:14px;font-weight:650;color:var(--electric-green);">
            ${s.chargeLimitPercent}% &bull; ${tRangeKm} km
          </span>
        </div>

        <input class="slider" id="chargeLimitSlider" type="range" min="50" max="100" step="5" value="${s.chargeLimitPercent}" />

        <div class="chip-row">
          ${[
            ["Daily 80%", 80],
            ["Extended 90%", 90],
            ["Trip 100%", 100]
          ]
            .map(
              ([label, val]) =>
                `<button class="chip-btn ${s.chargeLimitPercent === val ? "selected-green" : ""}" data-limit="${val}" type="button">${label}</button>`
            )
            .join("")}
        </div>

        <div class="muted" style="font-size:12px;line-height:1.4;">
          ${s.chargeLimitPercent <= 80 ? "Recommended for daily driving to preserve long-term battery health." : "High charge limit selected — ideal before long highway journeys."}
        </div>
      </section>

      <section class="grid-3">
        <div class="ev-card compact">
          <div class="muted" style="font-size:11px;">Charger Speed</div>
          <div class="mono" style="font-size:17px;font-weight:750;margin-top:6px;">${Math.round(s.chargingPowerKW)} kW</div>
        </div>
        <div class="ev-card compact">
          <div class="muted" style="font-size:11px;">Time Left</div>
          <div class="mono" style="font-size:17px;font-weight:750;margin-top:6px;color:var(--electric-green);">${timeRemainingText}</div>
        </div>
        <div class="ev-card compact">
          <div class="muted" style="font-size:11px;">Battery Net</div>
          <div class="mono" style="font-size:17px;font-weight:750;margin-top:6px;">${Math.round(s.batteryCapacityKWh)} kWh</div>
        </div>
      </section>

      <section class="ev-card" style="display:flex;flex-direction:column;gap:12px;">
        <div class="switch-row">
          <div>
            <div class="section-title">Off-Peak Schedule</div>
            <div class="muted" style="font-size:12px;">Start charging at preferred tariff</div>
          </div>
          <label class="switch">
            <input type="checkbox" id="scheduleToggle" ${s.scheduledChargeEnabled ? "checked" : ""} />
            <span class="switch-track"></span>
          </label>
        </div>
        ${
          s.scheduledChargeEnabled
            ? `<div class="switch-row" style="border-top:1px solid var(--border);padding-top:12px;">
                 <span style="font-size:14px;">Preferred Start Time</span>
                 <input type="time" class="time-input" id="scheduleTimeInput" value="${escapeHtml(s.scheduledChargeStartTime)}" />
               </div>`
            : ""
        }
      </section>

      <section class="ev-card" style="display:flex;flex-direction:column;gap:12px;">
        <div class="muted" style="font-size:13px;font-weight:650;">Charger Simulation</div>
        <div class="switch-row">
          <span style="font-size:14px;font-weight:550;">Charging Cable Connected</span>
          <label class="switch">
            <input type="checkbox" class="cyan" id="cableToggle" ${s.chargingState !== "disconnected" ? "checked" : ""} />
            <span class="switch-track"></span>
          </label>
        </div>
        <div class="chip-row">
          ${[
            ["AC 11 kW", 11],
            ["DC 50 kW", 50],
            ["DC 135 kW", 135]
          ]
            .map(
              ([label, kw]) =>
                `<button class="chip-btn ${s.chargingPowerKW === kw ? "selected-cyan" : ""}" data-power="${kw}" type="button">${label}</button>`
            )
            .join("")}
        </div>
      </section>
    `;
  }

  function renderClimateTab() {
    const s = snapshot.state;
    const diff = s.targetTemperatureC - s.interiorTemperatureC;
    let statusLabel = "System Off";
    if (s.isClimateOn) {
      statusLabel = Math.abs(diff) < 0.3 ? "Maintaining target" : diff > 0 ? "Heating cabin..." : "Cooling cabin...";
    }

    const seatText = (lvl) => (lvl === 1 ? "Level 1 (Low)" : lvl === 2 ? "Level 2 (Med)" : lvl === 3 ? "Level 3 (High)" : "Off");

    return `
      <section class="grid-2">
        <div class="ev-card">
          <div class="muted" style="font-size:12px;font-weight:600;">Cabin</div>
          <div class="mono" style="font-size:32px;font-weight:750;margin:6px 0 4px;color:${s.isClimateOn ? "var(--climate-amber)" : "var(--text-primary)"};">
            ${s.interiorTemperatureC.toFixed(1)} °C
          </div>
          <div style="font-size:12px;color:${s.isClimateOn ? "var(--climate-amber)" : "var(--text-muted)"};">${statusLabel}</div>
        </div>
        <div class="ev-card">
          <div class="muted" style="font-size:12px;font-weight:600;">Exterior</div>
          <div class="mono" style="font-size:32px;font-weight:750;margin:6px 0 4px;">${s.exteriorTemperatureC.toFixed(1)} °C</div>
          <div class="subtle" style="font-size:12px;">Prague Ambient</div>
        </div>
      </section>

      <section class="ev-card" style="text-align:center;">
        <div class="muted" style="font-size:11px;font-weight:700;letter-spacing:0.9px;">TARGET TEMPERATURE</div>
        <div class="temp-stepper">
          <button class="circle-step-btn" id="tempDownBtn" type="button" aria-label="Decrease temperature">&minus;</button>
          <span class="target-temp-readout mono" style="color:${s.isClimateOn ? "var(--climate-amber)" : "var(--text-primary)"};">
            ${s.targetTemperatureC.toFixed(1)}&deg;
          </span>
          <button class="circle-step-btn" id="tempUpBtn" type="button" aria-label="Increase temperature">+</button>
        </div>

        <button class="primary-cta ${s.isClimateOn ? "rose" : "amber"}" id="climateMainBtn" type="button" ${pendingActions.has("climate") ? "disabled" : ""}>
          ${pendingActions.has("climate") ? '<span class="spinner"></span>' : ICONS.fan}
          <span>${s.isClimateOn ? "Turn Climate Off" : "Start Climate Control"}</span>
        </button>
      </section>

      <section style="display:flex;flex-direction:column;gap:12px;">
        <h3 class="section-title">Seats &amp; Defrost</h3>
        <div class="grid-2">
          ${renderQuickButton({
            id: "seatDriver",
            title: "Driver Seat",
            subtitle: seatText(s.driverSeatHeatLevel),
            icon: ICONS.flame,
            activeClass: s.driverSeatHeatLevel > 0 ? "active-amber" : ""
          })}
          ${renderQuickButton({
            id: "seatPassenger",
            title: "Passenger Seat",
            subtitle: seatText(s.passengerSeatHeatLevel),
            icon: ICONS.flame,
            activeClass: s.passengerSeatHeatLevel > 0 ? "active-amber" : ""
          })}
          ${renderQuickButton({
            id: "steeringHeat",
            title: "Steering Wheel",
            subtitle: s.isSteeringWheelHeatOn ? "Heating On" : "Off",
            icon: ICONS.wheel,
            activeClass: s.isSteeringWheelHeatOn ? "active-amber" : ""
          })}
          ${renderQuickButton({
            id: "toggleDefrost",
            title: "Defrost",
            subtitle: s.isDefrostOn ? "Max Defrost" : "Off",
            icon: ICONS.wind,
            activeClass: s.isDefrostOn ? "active-cyan" : "",
            loading: pendingActions.has("defrost")
          })}
        </div>
      </section>
    `;
  }

  function renderTripsTab() {
    if (selectedTripId) {
      const trip = snapshot.trips.find((t) => t.id === selectedTripId);
      if (trip) return renderTripDetail(trip);
      selectedTripId = null;
    }

    const summary = computeTripSummary(snapshot.trips);
    const s = snapshot.state;

    return `
      <section class="ev-card" style="display:flex;flex-direction:column;gap:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <h3 class="section-title">Efficiency Overview</h3>
          <span class="muted" style="font-size:12px;font-weight:600;">${summary.tripCount} trips</span>
        </div>
        <div class="grid-3">
          <div class="stat-tile">
            <div class="stat-val mono">${summary.totalDistanceKm.toFixed(1)}</div>
            <div class="muted" style="font-size:11px;font-weight:650;">km</div>
            <div class="subtle" style="font-size:11px;margin-top:2px;">Distance</div>
          </div>
          <div class="stat-tile">
            <div class="stat-val mono" style="color:var(--electric-green);">${summary.avgConsumption.toFixed(1)}</div>
            <div class="muted" style="font-size:11px;font-weight:650;">kWh/100km</div>
            <div class="subtle" style="font-size:11px;margin-top:2px;">Avg. Usage</div>
          </div>
          <div class="stat-tile">
            <div class="stat-val mono" style="color:var(--charging-cyan);">${summary.totalRecuperatedKWh.toFixed(1)}</div>
            <div class="muted" style="font-size:11px;font-weight:650;">kWh</div>
            <div class="subtle" style="font-size:11px;margin-top:2px;">Recuperated</div>
          </div>
        </div>
      </section>

      <section style="display:flex;flex-direction:column;gap:10px;">
        <h3 class="section-title">Recent Trips</h3>
        ${snapshot.trips
          .map((trip) => {
            const dur = formatDurationMin(trip.startedAt, trip.endedAt);
            const cons = trip.distanceKm > 0 ? (trip.energyUsedKWh / trip.distanceKm) * 100 : 0;
            return `
              <button class="trip-row" data-trip-id="${escapeHtml(trip.id)}" type="button">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;width:100%;">
                  <div>
                    <div style="font-size:14px;font-weight:650;">${escapeHtml(trip.startLocation)} &rarr; ${escapeHtml(trip.endLocation)}</div>
                    <div class="muted" style="font-size:12px;margin-top:3px;">${formatTripDate(trip.endedAt)}</div>
                  </div>
                  <span class="subtle" style="font-size:14px;">&rsaquo;</span>
                </div>
                <div class="trip-meta mono">
                  <span>${trip.distanceKm.toFixed(1)} km</span>
                  <span>${dur} min</span>
                  <span style="color:var(--electric-green);">${cons.toFixed(1)} kWh/100km</span>
                </div>
              </button>
            `;
          })
          .join("")}
      </section>

      <section class="ev-card" style="display:flex;flex-direction:column;gap:8px;">
        <h3 class="section-title" style="margin-bottom:4px;">Vehicle Profile &amp; Demo Controls</h3>
        <div class="profile-row"><span class="muted">Model</span><strong>${escapeHtml(s.modelName)}</strong></div>
        <div class="profile-row"><span class="muted">VIN Ending</span><strong class="mono">&bull;&bull;&bull;&bull;${escapeHtml(s.vinSuffix)}</strong></div>
        <div class="profile-row"><span class="muted">Usable Battery</span><strong class="mono">${Math.round(s.batteryCapacityKWh)} kWh</strong></div>
        <div class="profile-row"><span class="muted">Odometer</span><strong class="mono">${s.odometerKm.toFixed(1)} km</strong></div>
        <button class="danger-btn" id="openResetModalBtn" type="button">Reset Demo Data</button>
      </section>
    `;
  }

  function renderTripDetail(trip) {
    const dur = formatDurationMin(trip.startedAt, trip.endedAt);
    const cons = trip.distanceKm > 0 ? (trip.energyUsedKWh / trip.distanceKm) * 100 : 0;
    const rating = cons < 15.5 ? "Excellent" : cons < 18.5 ? "Good" : "Dynamic";
    const recupPct = trip.energyUsedKWh > 0 ? Math.min(100, Math.round((trip.regeneratedKWh / trip.energyUsedKWh) * 100)) : 0;

    return `
      <section class="ev-card" style="display:flex;flex-direction:column;gap:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="muted" style="font-size:12px;font-weight:600;">${formatTripDate(trip.startedAt)}</span>
          <span class="status-pill green">${rating}</span>
        </div>

        <div style="display:flex;flex-direction:column;gap:8px;">
          <div style="display:flex;align-items:center;gap:10px;font-weight:650;">
            <span style="width:10px;height:10px;border-radius:50%;background:var(--electric-green);display:inline-block;"></span>
            <span>${escapeHtml(trip.startLocation)}</span>
          </div>
          <div style="display:flex;align-items:center;gap:10px;font-weight:650;">
            <span style="width:10px;height:10px;border-radius:50%;background:var(--charging-cyan);display:inline-block;"></span>
            <span>${escapeHtml(trip.endLocation)}</span>
          </div>
        </div>

        <div class="grid-3" style="border-top:1px solid var(--border);padding-top:12px;">
          <div>
            <div class="muted" style="font-size:11px;">Distance</div>
            <div class="mono" style="font-size:15px;font-weight:700;margin-top:3px;">${trip.distanceKm.toFixed(1)} km</div>
          </div>
          <div>
            <div class="muted" style="font-size:11px;">Duration</div>
            <div class="mono" style="font-size:15px;font-weight:700;margin-top:3px;">${dur} min</div>
          </div>
          <div>
            <div class="muted" style="font-size:11px;">Consumption</div>
            <div class="mono" style="font-size:15px;font-weight:700;margin-top:3px;">${cons.toFixed(1)} kWh/100</div>
          </div>
        </div>
      </section>

      <section class="ev-card" style="display:flex;flex-direction:column;gap:12px;">
        <h3 class="section-title">Energy Breakdown</h3>
        <div class="grid-2">
          <div>
            <div class="muted" style="font-size:12px;">Energy Consumed</div>
            <div class="mono" style="font-size:18px;font-weight:700;margin-top:3px;">${trip.energyUsedKWh.toFixed(1)} kWh</div>
          </div>
          <div>
            <div class="muted" style="font-size:12px;">Recuperated</div>
            <div class="mono" style="font-size:18px;font-weight:700;color:var(--charging-cyan);margin-top:3px;">+${trip.regeneratedKWh.toFixed(1)} kWh</div>
          </div>
        </div>
        <div>
          <div class="muted" style="font-size:12px;margin-bottom:6px;">Regenerative Braking Recovery (${recupPct}%)</div>
          <div class="battery-bar-track">
            <div class="battery-bar-fill" style="width:${Math.max(5, recupPct)}%;background:var(--charging-cyan);"></div>
          </div>
        </div>
      </section>

      <section class="ev-card" style="display:flex;flex-direction:column;gap:12px;">
        <h3 class="section-title">Driving Conditions</h3>
        <div class="grid-3">
          <div>
            <div class="muted" style="font-size:11px;">Avg. Speed</div>
            <div class="mono" style="font-size:15px;font-weight:700;margin-top:3px;">${Math.round(trip.averageSpeedKmh)} km/h</div>
          </div>
          <div>
            <div class="muted" style="font-size:11px;">Max Speed</div>
            <div class="mono" style="font-size:15px;font-weight:700;margin-top:3px;">${Math.round(trip.maxSpeedKmh)} km/h</div>
          </div>
          <div>
            <div class="muted" style="font-size:11px;">Ambient Temp</div>
            <div class="mono" style="font-size:15px;font-weight:700;margin-top:3px;">${trip.ambientTempC.toFixed(1)} °C</div>
          </div>
        </div>
      </section>
    `;
  }

  // MARK: - Top Navigation & Event Wiring
  function renderTopNav() {
    navBackSlot.innerHTML = "";
    navRightSlot.innerHTML = "";

    if (activeTab === "vehicle") {
      navTitle.textContent = snapshot.state.vehicleName;
      const armed = snapshot.state.isSentryModeEnabled;
      navRightSlot.innerHTML = `
        <button class="pill-btn ${armed ? "is-sentry" : ""}" id="sentryToggleBtn" type="button" ${pendingActions.has("sentry") ? "disabled" : ""}>
          ${ICONS.shield}
          <span>${armed ? "Sentry On" : "Sentry Off"}</span>
        </button>
      `;
      document.getElementById("sentryToggleBtn").addEventListener("click", actions.toggleSentry);
    } else if (activeTab === "charging") {
      navTitle.textContent = "Charging";
    } else if (activeTab === "climate") {
      navTitle.textContent = "Climate";
    } else if (activeTab === "trips") {
      if (selectedTripId) {
        navTitle.textContent = "Trip Details";
        navBackSlot.innerHTML = `<button class="pill-btn" id="tripBackBtn" type="button">&lsaquo; Trips</button>`;
        document.getElementById("tripBackBtn").addEventListener("click", () => {
          selectedTripId = null;
          render();
        });
      } else {
        navTitle.textContent = "Trips & Stats";
        navRightSlot.innerHTML = `
          <button class="pill-btn is-green" id="simulateTripBtn" type="button" ${pendingActions.has("simulateTrip") ? "disabled" : ""}>
            <span>+ Simulate Trip</span>
          </button>
        `;
        document.getElementById("simulateTripBtn").addEventListener("click", actions.simulateTrip);
      }
    }
  }

  function wireViewportEvents() {
    // Quick Action Buttons
    viewport.querySelectorAll("[data-action]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-action");
        if (key === "toggleLock") actions.toggleLock();
        else if (key === "toggleClimate") actions.toggleClimate();
        else if (key === "toggleChargePort") actions.toggleChargePort();
        else if (key === "toggleTrunk") actions.toggleTrunk();
        else if (key === "toggleHood") actions.toggleHood();
        else if (key === "flashHorn") actions.flashHorn();
        else if (key === "seatDriver") actions.cycleSeat("driver");
        else if (key === "seatPassenger") actions.cycleSeat("passenger");
        else if (key === "steeringHeat") actions.toggleSteeringWheel();
        else if (key === "toggleDefrost") actions.toggleDefrost();
      });
    });

    // Charging tab controls
    const toggleChargingBtn = document.getElementById("toggleChargingBtn");
    if (toggleChargingBtn) toggleChargingBtn.addEventListener("click", actions.toggleCharging);

    const slider = document.getElementById("chargeLimitSlider");
    if (slider) {
      slider.addEventListener("input", (e) => {
        const val = Number(e.target.value);
        actions.setChargeLimit(val, true);
        const readout = document.getElementById("chargeLimitReadout");
        if (readout) {
          readout.textContent = `${val}% • ${targetRangeKm(snapshot.state)} km`;
        }
      });
      slider.addEventListener("change", () => render());
    }

    viewport.querySelectorAll("[data-limit]").forEach((btn) => {
      btn.addEventListener("click", () => actions.setChargeLimit(Number(btn.getAttribute("data-limit"))));
    });

    viewport.querySelectorAll("[data-power]").forEach((btn) => {
      btn.addEventListener("click", () => actions.setChargingPower(Number(btn.getAttribute("data-power"))));
    });

    const cableToggle = document.getElementById("cableToggle");
    if (cableToggle) cableToggle.addEventListener("change", (e) => actions.setCableConnected(e.target.checked));

    const scheduleToggle = document.getElementById("scheduleToggle");
    if (scheduleToggle) {
      scheduleToggle.addEventListener("change", (e) => {
        snapshot.state.scheduledChargeEnabled = e.target.checked;
        persistAndRender();
      });
    }

    const scheduleTimeInput = document.getElementById("scheduleTimeInput");
    if (scheduleTimeInput) {
      scheduleTimeInput.addEventListener("change", (e) => {
        snapshot.state.scheduledChargeStartTime = e.target.value || "23:00";
        persistAndRender();
      });
    }

    // Climate tab controls
    const tempDown = document.getElementById("tempDownBtn");
    const tempUp = document.getElementById("tempUpBtn");
    const climateMain = document.getElementById("climateMainBtn");
    if (tempDown) tempDown.addEventListener("click", () => actions.adjustTargetTemp(-0.5));
    if (tempUp) tempUp.addEventListener("click", () => actions.adjustTargetTemp(0.5));
    if (climateMain) climateMain.addEventListener("click", actions.toggleClimate);

    // Trips tab controls
    viewport.querySelectorAll("[data-trip-id]").forEach((row) => {
      row.addEventListener("click", () => {
        selectedTripId = row.getAttribute("data-trip-id");
        render();
      });
    });

    const openResetModalBtn = document.getElementById("openResetModalBtn");
    if (openResetModalBtn) {
      openResetModalBtn.addEventListener("click", () => {
        resetModal.hidden = false;
      });
    }
  }

  function render() {
    renderTopNav();

    document.querySelectorAll(".tab-item").forEach((tabBtn) => {
      tabBtn.classList.toggle("is-active", tabBtn.getAttribute("data-tab") === activeTab);
    });

    const prevScroll = viewport.scrollTop;
    if (activeTab === "vehicle") viewport.innerHTML = renderVehicleTab();
    else if (activeTab === "charging") viewport.innerHTML = renderChargingTab();
    else if (activeTab === "climate") viewport.innerHTML = renderClimateTab();
    else if (activeTab === "trips") viewport.innerHTML = renderTripsTab();

    wireViewportEvents();
    viewport.scrollTop = prevScroll;
  }

  // Tab switching
  document.querySelectorAll(".tab-item").forEach((tabBtn) => {
    tabBtn.addEventListener("click", () => {
      const nextTab = tabBtn.getAttribute("data-tab");
      if (nextTab === activeTab && selectedTripId) {
        selectedTripId = null;
      } else {
        activeTab = nextTab;
        if (nextTab !== "trips") selectedTripId = null;
      }
      viewport.scrollTop = 0;
      render();
    });
  });

  // Reset modal events
  document.getElementById("cancelResetBtn").addEventListener("click", () => {
    resetModal.hidden = true;
  });
  document.getElementById("confirmResetBtn").addEventListener("click", () => {
    resetModal.hidden = true;
    actions.resetDemoData();
  });

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Initial paint
  render();
})();
