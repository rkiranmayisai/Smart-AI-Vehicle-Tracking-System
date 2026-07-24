/* ==========================================================================
   AUTONAV AI - Registered Vehicle Tracking & Telematics Application Logic
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // ================= 1. SYSTEM TIME & CLOCK =================
  const systemTimeEl = document.getElementById('system-time');
  function updateTime() {
    const now = new Date();
    if (systemTimeEl) systemTimeEl.textContent = now.toLocaleTimeString();
  }
  setInterval(updateTime, 1000);
  updateTime();

  // ================= 2. REGISTERED VEHICLES DATABASE REGISTRY =================
  const VEHICLE_DATABASE = {
    'TS09EA1234': {
      plate: 'TS09EA1234',
      owner: 'Telangana Fleet Operations',
      driver: 'Rajesh Kumar',
      type: 'Electric Sedan (Tesla Model 3)',
      gpsId: 'ESP32_TELANGANA_01',
      lat: 17.4435,
      lng: 78.3772,
      speed: 64,
      fuel: 78,
      safetyScore: 94,
      isStolen: false,
      locationName: 'Cyber Towers, HITEC City, Telangana',
      route: [[17.4350, 78.3680], [17.4380, 78.3710], [17.4410, 78.3745], [17.4435, 78.3772]]
    },
    'AP39AB1234': {
      plate: 'AP39AB1234',
      owner: 'Sri Logistics Ltd',
      driver: 'Suresh Reddy',
      type: 'Heavy Logistics Truck (Volvo FM)',
      gpsId: 'ESP32_AP_02',
      lat: 17.4210,
      lng: 78.3480,
      speed: 52,
      fuel: 62,
      safetyScore: 88,
      isStolen: false,
      locationName: 'Gachibowli Outer Ring Road, Telangana',
      route: [[17.4100, 78.3300], [17.4150, 78.3390], [17.4210, 78.3480]]
    },
    'TS07FH5678': {
      plate: 'TS07FH5678',
      owner: 'FleetCorp Express',
      driver: 'Venkat Rao',
      type: 'Cargo Delivery Van (Force Traveler)',
      gpsId: 'ESP32_TELANGANA_03',
      lat: 17.4580,
      lng: 78.3890,
      speed: 0,
      fuel: 44,
      safetyScore: 72,
      isStolen: true,
      locationName: 'Kondapur Main Road, Hyderabad, Telangana',
      route: [[17.4500, 78.3800], [17.4550, 78.3850], [17.4580, 78.3890]]
    }
  };

  let activePlate = 'TS09EA1234';
  let activeVehicle = VEHICLE_DATABASE[activePlate];

  // ================= 3. TAB NAVIGATION LOGIC =================
  const tabBtns = document.querySelectorAll('.nav-tab-btn[data-tab]');
  const tabContents = document.querySelectorAll('.tab-content');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.getAttribute('data-tab');
      
      tabBtns.forEach(b => b.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));

      btn.classList.add('active');
      const activeContent = document.getElementById(targetTab);
      if (activeContent) activeContent.classList.add('active');

      if (targetTab === 'tab-map' && map) {
        setTimeout(() => map.invalidateSize(), 200);
      }
    });
  });

  // ================= 4. LEAFLET MAP INITIALIZATION =================
  const map = L.map('leaflet-map').setView([activeVehicle.lat, activeVehicle.lng], 14);

  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
    maxZoom: 19
  }).addTo(map);

  // Custom Car SVG Icon
  function createCarIcon(isStolen = false) {
    const color = isStolen ? '#f43f5e' : '#06b6d4';
    return L.divIcon({
      html: `<div style="background: rgba(0,0,0,0.6); border: 2.5px solid ${color}; border-radius: 50%; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 20px ${color};">
              <i class="fa-solid fa-car-side" style="color: ${color}; font-size: 18px;"></i>
            </div>`,
      className: 'custom-car-marker',
      iconSize: [40, 40],
      iconAnchor: [20, 20]
    });
  }

  let vehicleMarker = L.marker([activeVehicle.lat, activeVehicle.lng], { icon: createCarIcon(activeVehicle.isStolen) }).addTo(map);
  let routePolyline = L.polyline(activeVehicle.route, { color: '#6366f1', weight: 4, opacity: 0.8, dashArray: '8, 8' }).addTo(map);

  // Geofence Circle & Polygon Overlays
  const officeGeofence = L.circle([17.4435, 78.3772], {
    color: '#10b981',
    fillColor: '#10b981',
    fillOpacity: 0.18,
    radius: 600
  }).bindTooltip("HITEC City Tech Hub Zone (Telangana)");

  const schoolGeofence = L.circle([17.4520, 78.3850], {
    color: '#f59e0b',
    fillColor: '#f59e0b',
    fillOpacity: 0.15,
    radius: 450
  }).bindTooltip("Gachibowli Education Zone (Speed Limit: 25 km/h)");

  const restrictedGeofence = L.polygon([
    [17.4320, 78.3610],
    [17.4360, 78.3650],
    [17.4310, 78.3690]
  ], {
    color: '#f43f5e',
    fillColor: '#f43f5e',
    fillOpacity: 0.20
  }).bindTooltip("Restricted Storage Yard (No Entry)");

  const geofenceGroup = L.layerGroup([officeGeofence, schoolGeofence, restrictedGeofence]).addTo(map);

  let geofencesVisible = true;
  const btnGeofences = document.getElementById('btn-toggle-geofences');
  if (btnGeofences) {
    btnGeofences.addEventListener('click', (e) => {
      const btn = e.currentTarget;
      geofencesVisible = !geofencesVisible;
      if (geofencesVisible) {
        geofenceGroup.addTo(map);
        btn.classList.add('active');
        btn.style.background = 'rgba(6, 182, 212, 0.25)';
        btn.style.borderColor = '#06b6d4';
        addLogMessage('🌐 GEOFENCES: Activated 3 Zone Overlays on Map (Telangana)', 'var(--accent-emerald)');
      } else {
        map.removeLayer(geofenceGroup);
        btn.classList.remove('active');
        btn.style.background = 'rgba(17, 24, 39, 0.9)';
        btn.style.borderColor = 'rgba(255,255,255,0.1)';
        addLogMessage('🌐 GEOFENCES: Hidden Zone Overlays from Map View', 'var(--text-muted)');
      }
    });
  }

  // Traffic Layer Toggle
  let trafficVisible = false;
  const trafficLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    opacity: 0.25
  });
  const btnTraffic = document.getElementById('btn-toggle-traffic');
  if (btnTraffic) {
    btnTraffic.addEventListener('click', (e) => {
      const btn = e.currentTarget;
      trafficVisible = !trafficVisible;
      if (trafficVisible) {
        map.addLayer(trafficLayer);
        btn.classList.add('active');
        addLogMessage('🚦 TRAFFIC: Live Traffic Overlay Enabled', 'var(--accent-cyan)');
      } else {
        map.removeLayer(trafficLayer);
        btn.classList.remove('active');
        addLogMessage('🚦 TRAFFIC: Traffic Overlay Disabled', 'var(--text-muted)');
      }
    });
  }

  // ================= 5. VEHICLE DATABASE SEARCH ENGINE =================
  const regSearchInput = document.getElementById('reg-search-input');
  const btnSearchReg = document.getElementById('btn-search-reg');
  const regChipsContainer = document.getElementById('reg-chips-container');
  const stolenBanner = document.getElementById('stolen-alert-banner');
  const stolenPlateTag = document.getElementById('stolen-plate-tag');

  function updateSidebarAndMap(plate) {
    const veh = VEHICLE_DATABASE[plate];
    if (!veh) return;

    activePlate = plate;
    activeVehicle = veh;

    // Update map position & marker
    map.flyTo([veh.lat, veh.lng], 14, { duration: 1.2 });
    vehicleMarker.setLatLng([veh.lat, veh.lng]);
    vehicleMarker.setIcon(createCarIcon(veh.isStolen));
    vehicleMarker.bindPopup(`<b>${veh.plate} (${veh.type})</b><br>Owner: ${veh.owner}<br>Driver: ${veh.driver}<br>Speed: ${veh.speed} km/h`).openPopup();

    routePolyline.setLatLngs(veh.route);

    // Update UI Cards
    document.getElementById('card-reg-no').textContent = veh.plate;
    document.getElementById('card-owner-name').textContent = veh.owner;
    document.getElementById('card-driver-name').textContent = veh.driver;
    document.getElementById('card-gps-id').textContent = veh.gpsId;
    document.getElementById('card-veh-type').textContent = veh.type;

    document.getElementById('live-speed').textContent = veh.speed;
    document.getElementById('live-fuel').textContent = veh.fuel;
    document.getElementById('live-safety-score').textContent = veh.safetyScore;

    if (document.getElementById('summary-plate-tag')) {
      document.getElementById('summary-plate-tag').textContent = veh.plate;
    }

    // Handle Stolen Status Alert Banner
    if (veh.isStolen) {
      stolenBanner.classList.add('active');
      stolenPlateTag.textContent = veh.plate;
      addLogMessage(`🚨 STOLEN THREAT ALERT: Vehicle ${veh.plate} reported stolen!`, 'var(--accent-rose)');
    } else {
      stolenBanner.classList.remove('active');
    }

    // Highlight Active Chip
    const chips = regChipsContainer.querySelectorAll('.chip');
    chips.forEach(c => {
      if (c.getAttribute('data-plate') === plate) {
        c.classList.add('active');
      } else {
        c.classList.remove('active');
      }
    });

    addLogMessage(`🔍 DATABASE LOOKUP SUCCESS: Vehicle ${plate} loaded. GPS ID: ${veh.gpsId}`, 'var(--accent-cyan)');
  }

  function searchVehicle(inputVal) {
    const normalized = inputVal.trim().toUpperCase().replace(/[\s-]/g, '');

    if (!normalized) return;

    if (VEHICLE_DATABASE[normalized]) {
      updateSidebarAndMap(normalized);
    } else {
      alert(`⚠️ VEHICLE NOT REGISTERED!\n\nThe plate "${normalized}" is not registered in the system database.\n\nRegistered Examples:\n- TS09EA1234\n- AP39AB1234\n- TS07FH5678`);
      addLogMessage(`❌ SEARCH FAILED: Vehicle ${normalized} not found in registered database.`, 'var(--accent-rose)');
    }
  }

  btnSearchReg.addEventListener('click', () => searchVehicle(regSearchInput.value));
  regSearchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchVehicle(regSearchInput.value);
  });

  // Chip click handlers
  regChipsContainer.addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (chip) {
      const plate = chip.getAttribute('data-plate');
      regSearchInput.value = plate;
      updateSidebarAndMap(plate);
    }
  });

  // Report Stolen Button
  document.getElementById('btn-report-stolen').addEventListener('click', () => {
    if (!activeVehicle) return;
    activeVehicle.isStolen = !activeVehicle.isStolen;
    updateSidebarAndMap(activePlate);
  });

  document.getElementById('btn-clear-stolen').addEventListener('click', () => {
    if (!activeVehicle) return;
    activeVehicle.isStolen = false;
    updateSidebarAndMap(activePlate);
  });

  // ================= 6. ANPR LICENSE PLATE RECOGNITION SIMULATOR =================
  const anprDetectedPlate = document.getElementById('anpr-detected-plate');
  const anprMatchPlate = document.getElementById('anpr-match-plate');
  const anprMatchDesc = document.getElementById('anpr-match-desc');
  const btnScanTS09 = document.getElementById('btn-scan-ts09');
  const btnScanAP39 = document.getElementById('btn-scan-ap39');
  const btnScanUnreg = document.getElementById('btn-scan-unreg');
  const btnAnprTrackNow = document.getElementById('btn-anpr-track-now');

  function simulateANPRScan(plateText) {
    anprDetectedPlate.textContent = 'SCANNING...';
    setTimeout(() => {
      anprDetectedPlate.textContent = plateText;
      const veh = VEHICLE_DATABASE[plateText];

      if (veh) {
        anprMatchPlate.textContent = veh.plate;
        anprMatchPlate.style.color = 'var(--accent-emerald)';
        anprMatchDesc.innerHTML = `Owner: <strong>${veh.owner}</strong> | Type: <strong>${veh.type}</strong><br>GPS Device ID: <strong>${veh.gpsId}</strong>`;
        addLogMessage(`📸 ANPR VISION MATCH: License plate ${plateText} recognized (98.4% Confidence).`, 'var(--accent-emerald)');
      } else {
        anprMatchPlate.textContent = plateText + ' (UNREGISTERED)';
        anprMatchPlate.style.color = 'var(--accent-rose)';
        anprMatchDesc.innerHTML = `<span style="color: var(--accent-rose);">⚠️ Plate detected but NOT registered in vehicle database! Entry Access Denied.</span>`;
        addLogMessage(`📸 ANPR ALERT: Unregistered plate ${plateText} detected at Gate #01. Access Denied.`, 'var(--accent-rose)');
      }
    }, 600);
  }

  btnScanTS09.addEventListener('click', () => simulateANPRScan('TS09EA1234'));
  btnScanAP39.addEventListener('click', () => simulateANPRScan('AP39AB1234'));
  btnScanUnreg.addEventListener('click', () => simulateANPRScan('KA01XX9999'));

  btnAnprTrackNow.addEventListener('click', () => {
    const text = anprDetectedPlate.textContent;
    if (VEHICLE_DATABASE[text]) {
      regSearchInput.value = text;
      updateSidebarAndMap(text);
      // Switch to Map tab
      document.querySelector('[data-tab="tab-map"]').click();
    } else {
      alert("Cannot track unregistered vehicle!");
    }
  });

  // ================= 7. QR CODE FLEET MODAL (LOCAL GENERATOR) =================
  // ================= 7. QR CODE FLEET MODAL (FAIL-PROOF GENERATOR) =================
  const btnShowQr = document.getElementById('btn-show-qr');
  const qrModal = document.getElementById('modal-qr-code');
  const closeQrModal = document.getElementById('close-qr-modal');
  const qrModalPlate = document.getElementById('qr-modal-plate');
  const qrCanvas = document.getElementById('qr-canvas');
  const qrFallbackImg = document.getElementById('qr-fallback-img');

  function openAndRenderQR() {
    const veh = VEHICLE_DATABASE[activePlate] || activeVehicle;
    const plate = veh ? veh.plate : activePlate;
    
    if (qrModalPlate) qrModalPlate.textContent = plate;

    const qrData = `VEHICLE PASS: ${plate} | OWNER: ${veh ? veh.owner : 'Telangana Fleet Operations'} | DRIVER: ${veh ? veh.driver : 'Rajesh Kumar'} | GPS: ${veh ? veh.gpsId : 'ESP32_TELANGANA_01'} | STATUS: VERIFIED`;

    let canvasOk = false;
    if (typeof QRious !== 'undefined' && qrCanvas) {
      try {
        new QRious({
          element: qrCanvas,
          value: qrData,
          size: 190,
          background: '#ffffff',
          foreground: '#0b0f19',
          level: 'L'
        });
        qrCanvas.style.display = 'block';
        if (qrFallbackImg) qrFallbackImg.style.display = 'none';
        canvasOk = true;
      } catch (e) {
        console.warn('QRious render failed:', e);
      }
    }

    if (!canvasOk && qrFallbackImg) {
      if (qrCanvas) qrCanvas.style.display = 'none';
      qrFallbackImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrData)}`;
      qrFallbackImg.style.display = 'block';
    }

    if (qrModal) qrModal.classList.add('active');
  }

  if (btnShowQr) {
    btnShowQr.addEventListener('click', openAndRenderQR);
  }

  if (closeQrModal) {
    closeQrModal.addEventListener('click', () => {
      if (qrModal) qrModal.classList.remove('active');
    });
  }

  if (qrModal) {
    qrModal.addEventListener('click', (e) => {
      if (e.target === qrModal) qrModal.classList.remove('active');
    });
  }

  // ================= 8. REAL-TIME TELEMETRY STREAM LOGS =================
  const logStreamEl = document.getElementById('telemetry-log-stream');
  function addLogMessage(msg, colorClass = 'var(--accent-cyan)') {
    const timeStr = new Date().toLocaleTimeString();
    const div = document.createElement('div');
    div.innerHTML = `<span style="color: ${colorClass};">[${timeStr}]</span> ${msg}`;
    if (logStreamEl) {
      logStreamEl.prepend(div);
      if (logStreamEl.children.length > 20) logStreamEl.removeChild(logStreamEl.lastChild);
    }
  }

  // ================= 9. AI DRIVER DROWSINESS VISION CANVAS =================
  const canvas = document.getElementById('drowsiness-canvas');
  const ctx = canvas.getContext('2d');
  let eyeClosed = false;

  function drawFaceMesh() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#0a0d14';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = eyeClosed ? 'rgba(244, 63, 94, 0.4)' : 'rgba(6, 182, 212, 0.3)';
    ctx.lineWidth = 1;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2 - 10;

    ctx.beginPath();
    ctx.ellipse(centerX, centerY, 90, 120, 0, 0, 2 * Math.PI);
    ctx.stroke();

    const eyeY = centerY - 25;
    const leftEyeX = centerX - 40;
    const rightEyeX = centerX + 40;

    if (eyeClosed) {
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(leftEyeX - 15, eyeY); ctx.lineTo(leftEyeX + 15, eyeY);
      ctx.moveTo(rightEyeX - 15, eyeY); ctx.lineTo(rightEyeX + 15, eyeY);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#06b6d4';
      ctx.beginPath();
      ctx.arc(leftEyeX, eyeY, 12, 0, 2 * Math.PI);
      ctx.arc(rightEyeX, eyeY, 12, 0, 2 * Math.PI);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(leftEyeX, eyeY, 4, 0, 2 * Math.PI);
      ctx.arc(rightEyeX, eyeY, 4, 0, 2 * Math.PI);
      ctx.fill();
    }

    requestAnimationFrame(drawFaceMesh);
  }
  if (canvas) drawFaceMesh();

  document.getElementById('btn-sim-drowsy').addEventListener('click', () => {
    eyeClosed = true;
    document.getElementById('val-ear').textContent = '0.08';
    document.getElementById('val-ear').style.color = 'var(--accent-rose)';
    document.getElementById('cam-status-text').textContent = '⚠️ CRITICAL: DRIVER DROWSINESS & EYE CLOSURE DETECTED!';
    addLogMessage('🚨 ALERT: Drowsiness detected by Edge AI Vision!', 'var(--accent-rose)');
  });

  document.getElementById('btn-sim-normal').addEventListener('click', () => {
    eyeClosed = false;
    document.getElementById('val-ear').textContent = '0.34';
    document.getElementById('val-ear').style.color = 'var(--accent-emerald)';
    document.getElementById('cam-status-text').textContent = 'Monitoring Eye Aspect Ratio (EAR) & Yawn Metrics';
  });

  // ================= 10. ANALYTICS CHART.JS INTEGRATION =================
  const ctxChartEl = document.getElementById('speedChart');
  if (ctxChartEl) {
    new Chart(ctxChartEl.getContext('2d'), {
      type: 'line',
      data: {
        labels: ['09:00', '09:15', '09:30', '09:45', '10:00', '10:15', '10:30', '10:45'],
        datasets: [
          {
            label: 'Speed (km/h)',
            data: [0, 35, 58, 64, 42, 72, 60, 64],
            borderColor: '#06b6d4',
            backgroundColor: 'rgba(6, 182, 212, 0.1)',
            fill: true,
            tension: 0.4
          },
          {
            label: 'Fuel Level (%)',
            data: [100, 96, 91, 86, 82, 79, 78, 77],
            borderColor: '#10b981',
            borderDash: [5, 5],
            tension: 0.2
          }
        ]
      },
      options: {
        responsive: true,
        plugins: { legend: { labels: { color: '#9ca3af' } } },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#9ca3af' } },
          y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#9ca3af' } }
        }
      }
    });
  }

  // ================= 11. VOICE ASSISTANT QUERY ENGINE =================
  const voiceBtn = document.getElementById('voice-assistant-btn');
  const voiceInput = document.getElementById('voice-input');
  const chatLog = document.getElementById('ai-chat-log');

  function handleVoiceQuery(queryText) {
    if (!queryText.trim()) return;

    const lower = queryText.toLowerCase();
    let response = "I'm monitoring vehicle telematics. Ask about location, fuel, or safety scores.";

    if (lower.includes('where') || lower.includes('car') || lower.includes('location')) {
      response = `Vehicle ${activeVehicle.plate} (${activeVehicle.type}) is currently at ${activeVehicle.locationName}, moving at ${activeVehicle.speed} km/h.`;
    } else if (lower.includes('fuel') || lower.includes('battery')) {
      response = `Remaining battery/fuel level for ${activeVehicle.plate} is ${activeVehicle.fuel}%.`;
    } else if (lower.includes('stolen')) {
      response = `Stolen vehicle status for ${activeVehicle.plate} is: ${activeVehicle.isStolen ? 'ALERT: REPORTED STOLEN!' : 'NORMAL (NOT STOLEN)'}.`;
    }

    const item = document.createElement('div');
    item.style.background = 'rgba(255,255,255,0.03)';
    item.style.padding = '0.75rem';
    item.style.borderRadius = '8px';
    item.innerHTML = `<span style="color: var(--accent-cyan); font-weight: 600; font-size: 0.8rem;">User:</span> "${queryText}"<br>
                      <span style="color: var(--text-secondary); font-size: 0.85rem;"><strong>AI Bot:</strong> ${response}</span>`;
    if (chatLog) chatLog.prepend(item);

    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(response);
      window.speechSynthesis.speak(utterance);
    }
  }

  if (voiceBtn) {
    voiceBtn.addEventListener('click', () => {
      const text = voiceInput.value || `Where is ${activePlate}?`;
      handleVoiceQuery(text);
      voiceInput.value = '';
    });
  }

  // ================= 12. REMOTE LOCK & SOS MODALS =================
  const lockTrigger = document.getElementById('remote-lock-trigger');
  const lockModal = document.getElementById('modal-engine-lock');
  const closeLockModal = document.getElementById('close-lock-modal');
  const btnToggleLock = document.getElementById('btn-toggle-engine-lock');
  const modalLockStatus = document.getElementById('modal-lock-status');

  if (lockTrigger) {
    lockTrigger.addEventListener('click', () => lockModal.classList.add('active'));
    closeLockModal.addEventListener('click', () => lockModal.classList.remove('active'));
    btnToggleLock.addEventListener('click', () => {
      alert(`Encrypted relay signal sent to ${activePlate} ECU! Engine ignition immobilizer toggled.`);
      lockModal.classList.remove('active');
    });
  }

  const sosTrigger = document.getElementById('sos-trigger');
  const sosModal = document.getElementById('modal-sos');
  const closeSosModal = document.getElementById('close-sos-modal');
  const cancelSosBtn = document.getElementById('btn-cancel-sos');

  if (sosTrigger) {
    sosTrigger.addEventListener('click', () => sosModal.classList.add('active'));
    closeSosModal.addEventListener('click', () => sosModal.classList.remove('active'));
    cancelSosBtn.addEventListener('click', () => sosModal.classList.remove('active'));
  }

});
