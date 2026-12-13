import { DEFAULT_STATIONS, STATION_CATEGORIES } from '@/data/default-stations';

export const dynamic = 'force-static';

function serializeForInlineScript(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export async function GET(): Promise<Response> {
  const stationsJson = serializeForInlineScript(DEFAULT_STATIONS);
  const categoriesJson = serializeForInlineScript(STATION_CATEGORIES);

  const html = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <meta name="apple-mobile-web-app-title" content="ikho Radio" />
  <meta name="format-detection" content="telephone=no" />
  <title>ikho — Poste Radio iPad</title>
  <style>
    * {
      -webkit-box-sizing: border-box;
      box-sizing: border-box;
      -webkit-tap-highlight-color: rgba(236, 72, 153, 0.25);
    }

    html, body {
      margin: 0;
      padding: 0;
      background-color: #020617;
      color: #f8fafc;
      font-family: -apple-system, "Helvetica Neue", Helvetica, Arial, sans-serif;
      -webkit-text-size-adjust: 100%;
      overflow-x: hidden;
    }

    button, input, select, textarea {
      font-family: inherit;
      touch-action: manipulation;
    }

    .app-shell {
      max-width: 1024px;
      margin: 0 auto;
      padding: 16px 18px 28px 18px;
    }

    /* Top Bar */
    .topbar {
      display: -webkit-flex;
      display: flex;
      -webkit-align-items: center;
      align-items: center;
      -webkit-justify-content: space-between;
      justify-content: space-between;
      padding: 10px 14px;
      background-color: #0f172a;
      border: 1px solid #1e293b;
      border-radius: 14px;
      margin-bottom: 14px;
    }

    .brand {
      display: -webkit-flex;
      display: flex;
      -webkit-align-items: center;
      align-items: center;
    }

    .brand-dot {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background-color: #ec4899;
      margin-right: 10px;
      display: inline-block;
    }

    .brand-title {
      font-size: 20px;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: #ffffff;
    }

    .brand-badge {
      margin-left: 8px;
      font-size: 11px;
      font-weight: 600;
      color: #cbd5e1;
      background-color: #1e293b;
      border: 1px solid #334155;
      padding: 2px 7px;
      border-radius: 999px;
    }

    .topbar-right {
      display: -webkit-flex;
      display: flex;
      -webkit-align-items: center;
      align-items: center;
    }

    .clock-box {
      text-align: right;
      margin-right: 14px;
    }

    .clock-time {
      font-size: 20px;
      font-weight: 700;
      color: #f8fafc;
      line-height: 1.1;
    }

    .clock-date {
      font-size: 11px;
      color: #94a3b8;
      text-transform: capitalize;
    }

    .btn {
      border: 1px solid #334155;
      background-color: #1e293b;
      color: #f8fafc;
      border-radius: 10px;
      padding: 10px 14px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      display: inline-block;
      text-decoration: none;
      line-height: 1.2;
    }

    .btn:active {
      background-color: #334155;
    }

    .btn-primary {
      background-color: #ec4899;
      border-color: #ec4899;
      color: #ffffff;
    }

    .btn-primary:active {
      background-color: #db2777;
    }

    .btn-active {
      background-color: #334155;
      border-color: #ec4899;
      color: #ffffff;
    }

    .btn-danger {
      background-color: #7f1d1d;
      border-color: #991b1b;
      color: #fecaca;
    }

    .ml-8 {
      margin-left: 8px;
    }

    /* Player Hero / Kiosk Dock */
    .player-card {
      background-color: #0f172a;
      border: 1px solid #1e293b;
      border-radius: 18px;
      padding: 18px 20px;
      margin-bottom: 16px;
    }

    .player-main {
      display: -webkit-flex;
      display: flex;
      -webkit-align-items: center;
      align-items: center;
      -webkit-justify-content: space-between;
      justify-content: space-between;
      -webkit-flex-wrap: wrap;
      flex-wrap: wrap;
    }

    .player-info {
      -webkit-flex: 1 1 320px;
      flex: 1 1 320px;
      min-width: 240px;
      margin-right: 16px;
      margin-bottom: 10px;
    }

    .station-meta-row {
      display: -webkit-flex;
      display: flex;
      -webkit-align-items: center;
      align-items: center;
      margin-bottom: 6px;
    }

    .accent-pill {
      display: inline-block;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      margin-right: 8px;
      background-color: #ec4899;
    }

    .status-label {
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #94a3b8;
    }

    .status-playing {
      color: #34d399;
    }

    .status-loading {
      color: #fbbf24;
    }

    .status-error {
      color: #f87171;
    }

    .player-title {
      font-size: 28px;
      font-weight: 800;
      color: #ffffff;
      margin: 0 0 4px 0;
      line-height: 1.15;
    }

    .player-sub {
      font-size: 14px;
      color: #94a3b8;
      margin: 0;
    }

    .player-controls {
      display: -webkit-flex;
      display: flex;
      -webkit-align-items: center;
      align-items: center;
    }

    .ctrl-btn {
      width: 56px;
      height: 56px;
      border-radius: 50%;
      border: 1px solid #334155;
      background-color: #1e293b;
      color: #f8fafc;
      font-size: 20px;
      font-weight: 700;
      cursor: pointer;
      margin-left: 10px;
      text-align: center;
      line-height: 54px;
      padding: 0;
    }

    .ctrl-btn:first-child {
      margin-left: 0;
    }

    .ctrl-btn:active {
      background-color: #334155;
    }

    .ctrl-btn-play {
      width: 72px;
      height: 72px;
      line-height: 70px;
      font-size: 24px;
      background-color: #ec4899;
      border-color: #ec4899;
      color: #ffffff;
    }

    .ctrl-btn-play:active {
      background-color: #db2777;
    }

    .ctrl-btn-fav-on {
      color: #fbbf24;
      border-color: #fbbf24;
    }

    /* CSS-only lightweight bars */
    .eq-bars {
      display: inline-block;
      margin-left: 10px;
      height: 14px;
      vertical-align: middle;
    }

    .eq-bar {
      display: inline-block;
      width: 3px;
      height: 12px;
      background-color: #34d399;
      margin-right: 2px;
      border-radius: 2px;
      -webkit-transform-origin: bottom;
      transform-origin: bottom;
    }

    .eq-anim .eq-bar:nth-child(1) { -webkit-animation: eqPulse 0.8s ease-in-out infinite; animation: eqPulse 0.8s ease-in-out infinite; }
    .eq-anim .eq-bar:nth-child(2) { -webkit-animation: eqPulse 0.6s ease-in-out 0.2s infinite; animation: eqPulse 0.6s ease-in-out 0.2s infinite; }
    .eq-anim .eq-bar:nth-child(3) { -webkit-animation: eqPulse 0.9s ease-in-out 0.4s infinite; animation: eqPulse 0.9s ease-in-out 0.4s infinite; }

    @-webkit-keyframes eqPulse {
      0%, 100% { -webkit-transform: scaleY(0.35); }
      50% { -webkit-transform: scaleY(1); }
    }
    @keyframes eqPulse {
      0%, 100% { transform: scaleY(0.35); }
      50% { transform: scaleY(1); }
    }

    .error-banner {
      margin-top: 12px;
      padding: 10px 12px;
      background-color: #450a0a;
      border: 1px solid #991b1b;
      border-radius: 10px;
      color: #fecaca;
      font-size: 13px;
      line-height: 1.4;
      display: none;
    }

    .ios-hint {
      margin-top: 10px;
      font-size: 12px;
      color: #64748b;
    }

    /* Kiosk Mode */
    .kiosk-active .catalog-section {
      display: none;
    }

    .kiosk-active .player-card {
      padding: 36px 28px;
      margin-top: 16px;
    }

    .kiosk-active .player-title {
      font-size: 40px;
    }

    .kiosk-active .player-sub {
      font-size: 17px;
    }

    .kiosk-clock-hero {
      display: none;
      text-align: center;
      margin-bottom: 24px;
      padding-bottom: 20px;
      border-bottom: 1px solid #1e293b;
    }

    .kiosk-active .kiosk-clock-hero {
      display: block;
    }

    .kiosk-time-big {
      font-size: 72px;
      font-weight: 800;
      letter-spacing: -0.03em;
      color: #ffffff;
      line-height: 1;
    }

    .kiosk-date-big {
      font-size: 18px;
      color: #94a3b8;
      margin-top: 6px;
      text-transform: capitalize;
    }

    /* Filters */
    .filters-bar {
      background-color: #0f172a;
      border: 1px solid #1e293b;
      border-radius: 14px;
      padding: 12px 14px;
      margin-bottom: 14px;
    }

    .filter-row {
      display: -webkit-flex;
      display: flex;
      -webkit-align-items: center;
      align-items: center;
      -webkit-flex-wrap: wrap;
      flex-wrap: wrap;
    }

    .search-input {
      -webkit-flex: 1 1 220px;
      flex: 1 1 220px;
      background-color: #020617;
      border: 1px solid #334155;
      color: #f8fafc;
      border-radius: 10px;
      padding: 10px 12px;
      font-size: 15px;
      margin-right: 8px;
      margin-bottom: 8px;
    }

    .select-input {
      background-color: #020617;
      border: 1px solid #334155;
      color: #f8fafc;
      border-radius: 10px;
      padding: 10px 12px;
      font-size: 14px;
      margin-right: 8px;
      margin-bottom: 8px;
    }

    .tabs-row {
      display: -webkit-flex;
      display: flex;
      -webkit-flex-wrap: wrap;
      flex-wrap: wrap;
      margin-top: 4px;
    }

    .tab-btn {
      border: 1px solid #334155;
      background-color: #1e293b;
      color: #cbd5e1;
      border-radius: 999px;
      padding: 7px 14px;
      font-size: 13px;
      font-weight: 600;
      margin-right: 8px;
      margin-bottom: 6px;
      cursor: pointer;
    }

    .tab-btn-active {
      background-color: #ec4899;
      border-color: #ec4899;
      color: #ffffff;
    }

    /* Station Grid (2 columns on iPad landscape/portrait via inline-block/float-free flex) */
    .station-grid {
      display: block;
    }

    .station-col {
      width: 100%;
      padding: 0 0 8px 0;
    }

    .station-card {
      background-color: #0f172a;
      border: 1px solid #1e293b;
      border-radius: 12px;
      padding: 10px 14px;
      position: relative;
    }

    .station-card-min {
      padding: 8px 12px;
    }

    .station-card-active {
      border-color: #ec4899;
      background-color: #17152b;
    }

    .card-row-main {
      display: -webkit-flex;
      display: flex;
      -webkit-align-items: center;
      align-items: center;
      -webkit-justify-content: space-between;
      justify-content: space-between;
    }

    .card-row-left {
      display: -webkit-flex;
      display: flex;
      -webkit-align-items: center;
      align-items: center;
      -webkit-flex: 1 1 auto;
      flex: 1 1 auto;
      min-width: 0;
      padding-right: 10px;
    }

    .card-play-sq {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      border: 1px solid #334155;
      background-color: #1e293b;
      color: #ffffff;
      font-size: 14px;
      font-weight: 700;
      margin-right: 12px;
      cursor: pointer;
      -webkit-flex-shrink: 0;
      flex-shrink: 0;
      text-align: center;
      line-height: 38px;
      padding: 0;
    }

    .card-play-sq-min {
      width: 34px;
      height: 34px;
      line-height: 32px;
      border-radius: 8px;
      font-size: 13px;
      margin-right: 10px;
    }

    .card-play-sq-active {
      background-color: #ec4899;
      border-color: #ec4899;
    }

    .card-text-col {
      min-width: 0;
      -webkit-flex: 1 1 auto;
      flex: 1 1 auto;
    }

    .card-title-line {
      display: -webkit-flex;
      display: flex;
      -webkit-align-items: center;
      align-items: center;
      -webkit-flex-wrap: wrap;
      flex-wrap: wrap;
    }

    .card-title {
      font-size: 16px;
      font-weight: 700;
      color: #ffffff;
      margin: 0 8px 0 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .live-badge {
      display: inline-block;
      font-size: 10px;
      font-weight: 700;
      color: #34d399;
      background-color: #064e3b;
      border: 1px solid #059669;
      border-radius: 999px;
      padding: 1px 6px;
      margin-right: 8px;
    }

    .card-meta {
      font-size: 12px;
      color: #94a3b8;
    }

    .card-desc {
      font-size: 12px;
      color: #cbd5e1;
      margin: 3px 0 0 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .card-right-actions {
      display: -webkit-flex;
      display: flex;
      -webkit-align-items: center;
      align-items: center;
      -webkit-flex-shrink: 0;
      flex-shrink: 0;
    }

    .icon-btn {
      border: 1px solid #334155;
      background-color: #1e293b;
      color: #cbd5e1;
      border-radius: 8px;
      padding: 7px 10px;
      font-size: 13px;
      font-weight: 600;
      margin-left: 6px;
      cursor: pointer;
    }

    .icon-btn-fav {
      color: #fbbf24;
      border-color: #fbbf24;
    }

    .empty-state {
      width: 100%;
      text-align: center;
      padding: 36px 16px;
      color: #94a3b8;
      background-color: #0f172a;
      border: 1px dashed #334155;
      border-radius: 14px;
    }

    /* Modal */
    .modal-backdrop {
      display: none;
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: rgba(2, 6, 23, 0.88);
      z-index: 100;
      overflow-y: auto;
      padding: 20px 14px;
    }

    .modal-box {
      max-width: 540px;
      margin: 20px auto;
      background-color: #0f172a;
      border: 1px solid #334155;
      border-radius: 16px;
      padding: 18px 20px;
    }

    .modal-header {
      display: -webkit-flex;
      display: flex;
      -webkit-align-items: center;
      align-items: center;
      -webkit-justify-content: space-between;
      justify-content: space-between;
      margin-bottom: 14px;
    }

    .modal-title {
      font-size: 19px;
      font-weight: 700;
      margin: 0;
    }

    .form-group {
      margin-bottom: 12px;
    }

    .form-label {
      display: block;
      font-size: 13px;
      font-weight: 600;
      color: #cbd5e1;
      margin-bottom: 5px;
    }

    .form-control {
      width: 100%;
      background-color: #020617;
      border: 1px solid #334155;
      color: #f8fafc;
      border-radius: 10px;
      padding: 10px 12px;
      font-size: 15px;
    }

    .modal-footer {
      display: -webkit-flex;
      display: flex;
      -webkit-align-items: center;
      align-items: center;
      -webkit-justify-content: space-between;
      justify-content: space-between;
      margin-top: 16px;
    }

    .test-status {
      font-size: 13px;
      margin-top: 6px;
      color: #94a3b8;
    }

    .footer-bar {
      margin-top: 18px;
      text-align: center;
      font-size: 12px;
      color: #64748b;
    }

    .footer-bar a {
      color: #94a3b8;
      text-decoration: underline;
    }

    /* Playlists Bar */
    .playlists-bar {
      background-color: #0f172a;
      border: 1px solid #1e293b;
      border-radius: 14px;
      padding: 12px 14px;
      margin-bottom: 12px;
    }

    .pl-header {
      display: -webkit-flex;
      display: flex;
      -webkit-align-items: center;
      align-items: center;
      -webkit-justify-content: space-between;
      justify-content: space-between;
      margin-bottom: 10px;
    }

    .pl-heading {
      font-size: 13px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #94a3b8;
    }

    .pl-actions {
      display: -webkit-flex;
      display: flex;
      -webkit-align-items: center;
      align-items: center;
    }

    .pl-pills {
      display: -webkit-flex;
      display: flex;
      -webkit-flex-wrap: wrap;
      flex-wrap: wrap;
    }

    .pl-btn-sm {
      padding: 6px 10px;
      font-size: 12px;
      border-radius: 8px;
      margin-left: 6px;
    }

    .pl-assign-item {
      display: -webkit-flex;
      display: flex;
      -webkit-align-items: center;
      align-items: center;
      -webkit-justify-content: space-between;
      justify-content: space-between;
      width: 100%;
      padding: 12px 14px;
      margin-bottom: 8px;
      border-radius: 10px;
      border: 1px solid #334155;
      background-color: #020617;
      color: #f8fafc;
      font-size: 15px;
      font-weight: 600;
      text-align: left;
      cursor: pointer;
    }

    .pl-assign-item-on {
      border-color: #ec4899;
      background-color: #2b1429;
      color: #ffffff;
    }
  </style>
</head>
<body>
  <div id="app" class="app-shell">
    <!-- Top Bar -->
    <div class="topbar">
      <div class="brand">
        <span class="brand-dot"></span>
        <span class="brand-title">ikho</span>
        <span class="brand-badge">iPad Legacy</span>
      </div>
      <div class="topbar-right">
        <div class="clock-box">
          <div id="clockTime" class="clock-time">--:--</div>
          <div id="clockDate" class="clock-date"></div>
        </div>
        <button id="kioskToggleBtn" type="button" class="btn">Mode Kiosque</button>
        <button id="openAddBtn" type="button" class="btn btn-primary ml-8">+ Ajouter</button>
      </div>
    </div>

    <!-- Player / Kiosk Card -->
    <div class="player-card">
      <div class="kiosk-clock-hero">
        <div id="kioskTimeBig" class="kiosk-time-big">--:--</div>
        <div id="kioskDateBig" class="kiosk-date-big"></div>
      </div>

      <div class="player-main">
        <div class="player-info">
          <div class="station-meta-row">
            <span id="playerAccent" class="accent-pill"></span>
            <span id="playerStatusText" class="status-label">Prêt</span>
            <span id="eqBars" class="eq-bars" style="display:none;">
              <span class="eq-bar"></span>
              <span class="eq-bar"></span>
              <span class="eq-bar"></span>
            </span>
          </div>
          <h1 id="playerTitle" class="player-title">Choisissez une station</h1>
          <p id="playerSub" class="player-sub">Touchez une radio ci-dessous pour démarrer l'écoute.</p>
        </div>

        <div class="player-controls">
          <button id="prevBtn" type="button" class="ctrl-btn" aria-label="Station précédente">&#9664;&#9664;</button>
          <button id="playPauseBtn" type="button" class="ctrl-btn ctrl-btn-play" aria-label="Lecture ou Pause">&#9654;</button>
          <button id="nextBtn" type="button" class="ctrl-btn" aria-label="Station suivante">&#9654;&#9654;</button>
          <button id="playerFavBtn" type="button" class="ctrl-btn" aria-label="Favori">&#9733;</button>
        </div>
      </div>

      <div id="errorBanner" class="error-banner"></div>
      <div class="ios-hint">Astuce iPad : utilisez les boutons physiques de volume sur la tranche. Ajoutez cette page à l'écran d'accueil via Partager pour le mode plein écran.</div>
    </div>

    <!-- Catalog & Filters -->
    <div class="catalog-section">
      <div class="playlists-bar">
        <div class="pl-header">
          <span class="pl-heading">Playlists</span>
          <div class="pl-actions">
            <button id="renamePlBtn" type="button" class="btn pl-btn-sm" style="display:none;">Renommer</button>
            <button id="deletePlBtn" type="button" class="btn btn-danger pl-btn-sm" style="display:none;">Supprimer</button>
            <button id="newPlBtn" type="button" class="btn btn-primary pl-btn-sm">+ Playlist</button>
          </div>
        </div>
        <div id="playlistPills" class="pl-pills"></div>
      </div>

      <div class="filters-bar">
        <div class="filter-row">
          <input id="searchInput" type="search" class="search-input" placeholder="Rechercher une radio, un genre, un pays..." />
          <select id="categorySelect" class="select-input">
            <option value="ALL">Toutes catégories</option>
          </select>
          <button id="viewModeBtn" type="button" class="btn" style="margin-bottom:8px;">Vue : Standard</button>
        </div>
        <div class="tabs-row">
          <button type="button" class="tab-btn tab-btn-active" data-origin="ALL">Toutes (<span id="countAll">0</span>)</button>
          <button type="button" class="tab-btn" data-origin="FAVORITES">Favoris (<span id="countFav">0</span>)</button>
          <button type="button" class="tab-btn" data-origin="CUSTOM">Mes radios (<span id="countCustom">0</span>)</button>
        </div>
      </div>

      <div id="stationGrid" class="station-grid"></div>
    </div>

    <div class="footer-bar">
      Version allégée compatible iOS 10.3.4 (iPad 4) &bull; <a href="/?modern=1">Ouvrir la version moderne</a>
    </div>
  </div>

  <!-- Add / Edit Station Modal -->
  <div id="stationModal" class="modal-backdrop">
    <div class="modal-box">
      <div class="modal-header">
        <h2 id="modalTitle" class="modal-title">Ajouter une radio</h2>
        <button id="closeModalBtn" type="button" class="btn">Fermer</button>
      </div>
      <form id="stationForm">
        <input id="editStationId" type="hidden" value="" />
        <div class="form-group">
          <label class="form-label" for="stationName">Nom de la station *</label>
          <input id="stationName" type="text" class="form-control" required placeholder="Ex: Ma Webradio" />
        </div>
        <div class="form-group">
          <label class="form-label" for="stationUrl">URL du flux audio (MP3, AAC, HLS .m3u8) *</label>
          <input id="stationUrl" type="url" class="form-control" required placeholder="https://.../stream.aac" />
          <div style="margin-top:8px;">
            <button id="testStreamBtn" type="button" class="btn">Tester le flux</button>
            <div id="testStatus" class="test-status"></div>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="stationCategory">Catégorie</label>
          <select id="stationCategory" class="form-control"></select>
        </div>
        <div class="form-group">
          <label class="form-label" for="stationCountry">Pays</label>
          <input id="stationCountry" type="text" class="form-control" value="France" />
        </div>
        <div class="form-group">
          <label class="form-label" for="stationDesc">Description</label>
          <input id="stationDesc" type="text" class="form-control" placeholder="Description courte..." />
        </div>
        <div class="modal-footer">
          <button id="deleteStationBtn" type="button" class="btn btn-danger" style="display:none;">Supprimer</button>
          <div>
            <button id="cancelModalBtn" type="button" class="btn">Annuler</button>
            <button type="submit" class="btn btn-primary ml-8">Enregistrer</button>
          </div>
        </div>
      </form>
    </div>
  </div>

  <!-- Playlist Name Modal (Create / Rename) -->
  <div id="playlistNameModal" class="modal-backdrop">
    <div class="modal-box">
      <div class="modal-header">
        <h2 id="plNameModalTitle" class="modal-title">Nouvelle playlist</h2>
        <button id="closePlNameModalBtn" type="button" class="btn">Fermer</button>
      </div>
      <form id="playlistNameForm">
        <input id="editPlaylistId" type="hidden" value="" />
        <div class="form-group">
          <label class="form-label" for="playlistNameInput">Nom de la playlist *</label>
          <input id="playlistNameInput" type="text" class="form-control" required placeholder="Ex: Matin, Jazz, Focus..." />
        </div>
        <div class="modal-footer">
          <span></span>
          <div>
            <button id="cancelPlNameModalBtn" type="button" class="btn">Annuler</button>
            <button type="submit" class="btn btn-primary ml-8">Enregistrer</button>
          </div>
        </div>
      </form>
    </div>
  </div>

  <!-- Assign Station to Playlists Modal -->
  <div id="playlistAssignModal" class="modal-backdrop">
    <div class="modal-box">
      <div class="modal-header">
        <h2 id="assignModalTitle" class="modal-title">Playlists de la station</h2>
        <button id="closeAssignModalBtn" type="button" class="btn">Fermer</button>
      </div>
      <div id="assignListContainer"></div>
      <form id="quickCreatePlForm" style="margin-top:12px;display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center;">
        <input id="quickPlInput" type="text" class="form-control" placeholder="Créer une nouvelle playlist..." style="margin-right:8px;" />
        <button type="submit" class="btn btn-primary">Créer</button>
      </form>
    </div>
  </div>

  <audio id="radioAudio" preload="none" playsinline webkit-playsinline></audio>

  <script>
    (function () {
      'use strict';

      var DEFAULT_STATIONS = ${stationsJson};
      var CATEGORIES = ${categoriesJson};

      var STORAGE_CUSTOM_KEY = 'ikho_ipad_custom_stations_v1';
      var STORAGE_FAVS_KEY = 'ikho_ipad_favorites_v1';
      var STORAGE_LAST_KEY = 'ikho_ipad_last_station_v1';
      var STORAGE_PLAYLISTS_KEY = 'ikho_ipad_playlists_v1';
      var STORAGE_ACTIVE_PL_KEY = 'ikho_ipad_active_playlist_v1';
      var STORAGE_VIEW_KEY = 'ikho_ipad_view_mode_v1';
      var SYSTEM_PLAYLIST_ID = 'system';

      var state = {
        customStations: [],
        favoriteIds: [],
        playlists: [],
        activePlaylistId: SYSTEM_PLAYLIST_ID,
        viewMode: 'standard', // standard | minimal
        currentStationId: null,
        playbackStatus: 'idle', // idle | loading | playing | paused | error
        errorMessage: '',
        originFilter: 'ALL',
        categoryFilter: 'ALL',
        searchQuery: '',
        kioskMode: false,
        assigningStationId: null
      };

      var audio = document.getElementById('radioAudio');
      var testAudio = null;

      // Safe localStorage helpers (iOS private mode safe)
      function readStorage(key, fallback) {
        try {
          var raw = window.localStorage.getItem(key);
          if (!raw) return fallback;
          return JSON.parse(raw);
        } catch (e) {
          return fallback;
        }
      }

      function writeStorage(key, value) {
        try {
          window.localStorage.setItem(key, JSON.stringify(value));
        } catch (e) {
          // Ignore quota/private mode errors on iOS 10
        }
      }

      function indexOfArray(arr, item) {
        for (var i = 0; i < arr.length; i++) {
          if (arr[i] === item) return i;
        }
        return -1;
      }

      function escapeHtml(str) {
        if (!str) return '';
        return String(str)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');
      }

      function detectCodec(url) {
        var lower = (url || '').toLowerCase();
        if (lower.indexOf('.m3u8') !== -1) return 'hls';
        if (lower.indexOf('.aac') !== -1) return 'aac';
        if (lower.indexOf('.ogg') !== -1 || lower.indexOf('.opus') !== -1) return 'ogg';
        if (lower.indexOf('.mp3') !== -1) return 'mp3';
        return 'unknown';
      }

      function getAllStations() {
        var list = [];
        var i;
        for (i = 0; i < state.customStations.length; i++) {
          list.push(state.customStations[i]);
        }
        for (i = 0; i < DEFAULT_STATIONS.length; i++) {
          list.push(DEFAULT_STATIONS[i]);
        }
        return list;
      }

      function findStationById(id) {
        if (!id) return null;
        var all = getAllStations();
        for (var i = 0; i < all.length; i++) {
          if (all[i].id === id) return all[i];
        }
        return null;
      }

      function isFavorite(id) {
        return indexOfArray(state.favoriteIds, id) !== -1;
      }

      function getSystemPlaylist() {
        var ids = [];
        for (var i = 0; i < DEFAULT_STATIONS.length; i++) {
          ids.push(DEFAULT_STATIONS[i].id);
        }
        return {
          id: SYSTEM_PLAYLIST_ID,
          name: 'Playliste System',
          stationIds: ids,
          isSystem: true
        };
      }

      function getActivePlaylist() {
        if (state.activePlaylistId === SYSTEM_PLAYLIST_ID) {
          return getSystemPlaylist();
        }
        for (var i = 0; i < state.playlists.length; i++) {
          if (state.playlists[i].id === state.activePlaylistId) {
            return state.playlists[i];
          }
        }
        return getSystemPlaylist();
      }

      function getFilteredStations() {
        var all = getAllStations();
        var activePl = getActivePlaylist();
        var q = (state.searchQuery || '').toLowerCase();
        var result = [];
        for (var i = 0; i < all.length; i++) {
          var s = all[i];
          if (state.originFilter !== 'CUSTOM') {
            if (indexOfArray(activePl.stationIds, s.id) === -1) continue;
          }
          if (state.originFilter === 'FAVORITES' && !isFavorite(s.id)) continue;
          if (state.originFilter === 'CUSTOM' && !s.isCustom) continue;
          if (state.categoryFilter !== 'ALL' && s.category !== state.categoryFilter) continue;
          if (q) {
            var hay = (s.name + ' ' + s.category + ' ' + s.country + ' ' + (s.description || '')).toLowerCase();
            if (hay.indexOf(q) === -1) continue;
          }
          result.push(s);
        }
        return result;
      }

      // Synchronous play trigger inside user gesture (critical for iOS 10 Safari)
      function playStation(station) {
        if (!station) return;
        state.currentStationId = station.id;
        writeStorage(STORAGE_LAST_KEY, station.id);

        if (station.codec === 'ogg') {
          audio.pause();
          audio.removeAttribute('src');
          state.playbackStatus = 'error';
          state.errorMessage = 'Le format Ogg/Opus n\\'est pas supporté nativement par Safari sur iOS 10. Choisissez un flux MP3, AAC ou HLS (.m3u8).';
          renderPlayer();
          renderGrid();
          return;
        }

        state.playbackStatus = 'loading';
        state.errorMessage = '';
        renderPlayer();
        renderGrid();

        try {
          audio.pause();
          audio.src = station.streamUrl;
          audio.load();
          var playResult = audio.play();
          if (playResult && typeof playResult.then === 'function') {
            playResult.then(function () {
              state.playbackStatus = 'playing';
              renderPlayer();
            }, function () {
              state.playbackStatus = 'error';
              state.errorMessage = 'Impossible de démarrer ce flux. Vérifiez la connexion ou touchez Lecture à nouveau.';
              renderPlayer();
            });
          }
        } catch (err) {
          state.playbackStatus = 'error';
          state.errorMessage = 'Erreur audio Safari iOS 10 lors du lancement du flux.';
          renderPlayer();
        }
      }

      function togglePlayPause() {
        var current = findStationById(state.currentStationId);
        if (!current) {
          var filtered = getFilteredStations();
          if (filtered.length > 0) {
            playStation(filtered[0]);
          }
          return;
        }

        if (state.playbackStatus === 'playing' || state.playbackStatus === 'loading') {
          audio.pause();
          state.playbackStatus = 'paused';
          renderPlayer();
        } else {
          if (!audio.src || audio.src !== current.streamUrl) {
            playStation(current);
          } else {
            state.playbackStatus = 'loading';
            state.errorMessage = '';
            renderPlayer();
            try {
              var p = audio.play();
              if (p && typeof p.then === 'function') {
                p.then(function () {
                  state.playbackStatus = 'playing';
                  renderPlayer();
                }, function () {
                  playStation(current);
                });
              }
            } catch (e) {
              playStation(current);
            }
          }
        }
      }

      function stepStation(delta) {
        var list = getFilteredStations();
        if (list.length === 0) list = getAllStations();
        if (list.length === 0) return;

        var idx = -1;
        for (var i = 0; i < list.length; i++) {
          if (list[i].id === state.currentStationId) {
            idx = i;
            break;
          }
        }
        var nextIdx = idx === -1 ? 0 : (idx + delta + list.length) % list.length;
        playStation(list[nextIdx]);
      }

      function toggleFavorite(id) {
        if (!id) return;
        var idx = indexOfArray(state.favoriteIds, id);
        if (idx === -1) {
          state.favoriteIds.push(id);
        } else {
          state.favoriteIds.splice(idx, 1);
        }
        writeStorage(STORAGE_FAVS_KEY, state.favoriteIds);
        renderCounts();
        renderPlayer();
        renderGrid();
      }

      // Audio element events
      audio.addEventListener('playing', function () {
        state.playbackStatus = 'playing';
        state.errorMessage = '';
        renderPlayer();
      });

      audio.addEventListener('waiting', function () {
        if (state.playbackStatus !== 'paused' && state.playbackStatus !== 'idle') {
          state.playbackStatus = 'loading';
          renderPlayer();
        }
      });

      audio.addEventListener('pause', function () {
        if (state.playbackStatus === 'playing') {
          state.playbackStatus = 'paused';
          renderPlayer();
        }
      });

      audio.addEventListener('error', function () {
        var current = findStationById(state.currentStationId);
        var url = current ? current.streamUrl : '';
        var isHttps = url.indexOf('https://') === 0;
        state.playbackStatus = 'error';
        state.errorMessage = isHttps
          ? 'Flux inaccessible sur iOS 10.3.4. Cause fréquente : certificat HTTPS moderne (Let\\'s Encrypt récent / TLS 1.3) non reconnu par Safari 10, ou flux temporairement hors ligne.'
          : 'Impossible de lire ce flux audio. Vérifiez que le flux est en ligne et au format MP3, AAC ou HLS (.m3u8).';
        renderPlayer();
      });

      // Render functions
      function renderPlayer() {
        var station = findStationById(state.currentStationId);
        var titleEl = document.getElementById('playerTitle');
        var subEl = document.getElementById('playerSub');
        var accentEl = document.getElementById('playerAccent');
        var statusEl = document.getElementById('playerStatusText');
        var eqEl = document.getElementById('eqBars');
        var playBtn = document.getElementById('playPauseBtn');
        var favBtn = document.getElementById('playerFavBtn');
        var errEl = document.getElementById('errorBanner');

        if (station) {
          titleEl.textContent = station.name;
          subEl.textContent = station.category + ' • ' + station.country + ' • ' + (station.codec || 'stream').toUpperCase() + (station.bitrate ? ' ' + station.bitrate + ' kbps' : '');
          accentEl.style.backgroundColor = station.accentColor || '#ec4899';
          if (isFavorite(station.id)) {
            favBtn.className = 'ctrl-btn ctrl-btn-fav-on';
          } else {
            favBtn.className = 'ctrl-btn';
          }
        } else {
          titleEl.textContent = 'Choisissez une station';
          subEl.textContent = 'Touchez une radio ci-dessous pour démarrer l\\'écoute.';
          accentEl.style.backgroundColor = '#ec4899';
          favBtn.className = 'ctrl-btn';
        }

        statusEl.className = 'status-label';
        eqEl.style.display = 'none';
        eqEl.className = 'eq-bars';

        if (state.playbackStatus === 'playing') {
          statusEl.textContent = 'En direct';
          statusEl.className = 'status-label status-playing';
          eqEl.style.display = 'inline-block';
          eqEl.className = 'eq-bars eq-anim';
          playBtn.innerHTML = '&#10074;&#10074;';
        } else if (state.playbackStatus === 'loading') {
          statusEl.textContent = 'Connexion...';
          statusEl.className = 'status-label status-loading';
          playBtn.innerHTML = '&#10074;&#10074;';
        } else if (state.playbackStatus === 'paused') {
          statusEl.textContent = 'En pause';
          playBtn.innerHTML = '&#9654;';
        } else if (state.playbackStatus === 'error') {
          statusEl.textContent = 'Erreur de lecture';
          statusEl.className = 'status-label status-error';
          playBtn.innerHTML = '&#9654;';
        } else {
          statusEl.textContent = 'Prêt';
          playBtn.innerHTML = '&#9654;';
        }

        if (state.errorMessage) {
          errEl.textContent = state.errorMessage;
          errEl.style.display = 'block';
        } else {
          errEl.style.display = 'none';
        }
      }

      function renderCounts() {
        var all = getAllStations();
        document.getElementById('countAll').textContent = String(all.length);
        document.getElementById('countFav').textContent = String(state.favoriteIds.length);
        document.getElementById('countCustom').textContent = String(state.customStations.length);
      }

      function renderPlaylistsBar() {
        var container = document.getElementById('playlistPills');
        var renameBtn = document.getElementById('renamePlBtn');
        var deleteBtn = document.getElementById('deletePlBtn');
        var sysPl = getSystemPlaylist();
        var list = [sysPl];
        var i;
        for (i = 0; i < state.playlists.length; i++) {
          list.push(state.playlists[i]);
        }

        var activePl = getActivePlaylist();
        if (activePl.isSystem) {
          renameBtn.style.display = 'none';
          deleteBtn.style.display = 'none';
        } else {
          renameBtn.style.display = 'inline-block';
          deleteBtn.style.display = 'inline-block';
        }

        var html = '';
        for (i = 0; i < list.length; i++) {
          var pl = list[i];
          var isActive = pl.id === activePl.id;
          var cls = isActive ? 'tab-btn tab-btn-active' : 'tab-btn';
          var prefix = pl.isSystem ? '&#128274; ' : '';
          html += '<button type="button" class="' + cls + '" data-pl-id="' + escapeHtml(pl.id) + '">' +
            prefix + escapeHtml(pl.name) + ' (' + String(pl.stationIds.length) + ')' +
          '</button>';
        }
        container.innerHTML = html;
      }

      function renderViewModeBtn() {
        var btn = document.getElementById('viewModeBtn');
        if (state.viewMode === 'minimal') {
          btn.className = 'btn btn-active';
          btn.textContent = 'Vue : Minimaliste';
        } else {
          btn.className = 'btn';
          btn.textContent = 'Vue : Standard';
        }
      }

      function renderGrid() {
        var grid = document.getElementById('stationGrid');
        var list = getFilteredStations();

        if (list.length === 0) {
          grid.innerHTML = '<div class="empty-state">Aucune radio trouvée pour ce filtre.</div>';
          return;
        }

        var html = '';
        for (var i = 0; i < list.length; i++) {
          var s = list[i];
          var isCurrent = s.id === state.currentStationId;
          var isPlayingNow = isCurrent && state.playbackStatus === 'playing';
          var isLoadingNow = isCurrent && state.playbackStatus === 'loading';
          var fav = isFavorite(s.id);
          var favClass = fav ? 'icon-btn icon-btn-fav' : 'icon-btn';
          var playSymbol = isPlayingNow ? '&#10074;&#10074;' : (isLoadingNow ? '&hellip;' : '&#9654;');
          var liveBadge = isPlayingNow ? '<span class="live-badge">LIVE</span>' : '';

          if (state.viewMode === 'minimal') {
            var minCardClass = isCurrent ? 'station-card station-card-min station-card-active' : 'station-card station-card-min';
            var minPlayClass = isCurrent ? 'card-play-sq card-play-sq-min card-play-sq-active' : 'card-play-sq card-play-sq-min';
            html += '<div class="station-col">' +
              '<div class="' + minCardClass + '">' +
                '<div class="card-row-main">' +
                  '<div class="card-row-left">' +
                    '<button type="button" class="' + minPlayClass + '" style="background-color:' + escapeHtml(s.accentColor || '#ec4899') + '" data-action="play" data-id="' + escapeHtml(s.id) + '">' + playSymbol + '</button>' +
                    '<h3 class="card-title">' + escapeHtml(s.name) + '</h3>' +
                    liveBadge +
                  '</div>' +
                  '<div class="card-right-actions">' +
                    '<button type="button" class="' + favClass + '" data-action="fav" data-id="' + escapeHtml(s.id) + '">&#9733;</button>' +
                  '</div>' +
                '</div>' +
              '</div>' +
            '</div>';
          } else {
            var stdCardClass = isCurrent ? 'station-card station-card-active' : 'station-card';
            var stdPlayClass = isCurrent ? 'card-play-sq card-play-sq-active' : 'card-play-sq';
            html += '<div class="station-col">' +
              '<div class="' + stdCardClass + '">' +
                '<div class="card-row-main">' +
                  '<div class="card-row-left">' +
                    '<button type="button" class="' + stdPlayClass + '" style="background-color:' + escapeHtml(s.accentColor || '#ec4899') + '" data-action="play" data-id="' + escapeHtml(s.id) + '">' + playSymbol + '</button>' +
                    '<div class="card-text-col">' +
                      '<div class="card-title-line">' +
                        '<h3 class="card-title">' + escapeHtml(s.name) + '</h3>' +
                        liveBadge +
                        '<span class="card-meta">' + escapeHtml(s.category) + ' &bull; ' + escapeHtml(s.country) + ' &bull; ' + escapeHtml((s.codec || 'stream').toUpperCase()) + (s.isCustom ? ' &bull; Perso' : '') + '</span>' +
                      '</div>' +
                      '<p class="card-desc">' + escapeHtml(s.description || 'Flux radio en direct.') + '</p>' +
                    '</div>' +
                  '</div>' +
                  '<div class="card-right-actions">' +
                    (s.isCustom ? '<button type="button" class="icon-btn" data-action="edit" data-id="' + escapeHtml(s.id) + '">Éditer</button>' : '') +
                    '<button type="button" class="icon-btn" data-action="playlist" data-id="' + escapeHtml(s.id) + '">+ PL</button>' +
                    '<button type="button" class="' + favClass + '" data-action="fav" data-id="' + escapeHtml(s.id) + '">&#9733;</button>' +
                  '</div>' +
                '</div>' +
              '</div>' +
            '</div>';
          }
        }
        grid.innerHTML = html;
      }

      // Clock
      function updateClock() {
        var now = new Date();
        var h = now.getHours();
        var m = now.getMinutes();
        var hh = (h < 10 ? '0' : '') + h;
        var mm = (m < 10 ? '0' : '') + m;
        var timeStr = hh + ':' + mm;

        var days = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
        var months = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
        var dateStr = days[now.getDay()] + ' ' + now.getDate() + ' ' + months[now.getMonth()];

        document.getElementById('clockTime').textContent = timeStr;
        document.getElementById('clockDate').textContent = dateStr;
        document.getElementById('kioskTimeBig').textContent = timeStr;
        document.getElementById('kioskDateBig').textContent = dateStr;
      }

      // Modal Add / Edit
      function openModal(stationToEdit) {
        var modal = document.getElementById('stationModal');
        var title = document.getElementById('modalTitle');
        var delBtn = document.getElementById('deleteStationBtn');
        document.getElementById('testStatus').textContent = '';

        if (stationToEdit) {
          title.textContent = 'Modifier la radio';
          document.getElementById('editStationId').value = stationToEdit.id;
          document.getElementById('stationName').value = stationToEdit.name || '';
          document.getElementById('stationUrl').value = stationToEdit.streamUrl || '';
          document.getElementById('stationCategory').value = stationToEdit.category || 'Eclectic';
          document.getElementById('stationCountry').value = stationToEdit.country || 'France';
          document.getElementById('stationDesc').value = stationToEdit.description || '';
          delBtn.style.display = 'inline-block';
        } else {
          title.textContent = 'Ajouter une radio';
          document.getElementById('editStationId').value = '';
          document.getElementById('stationName').value = '';
          document.getElementById('stationUrl').value = '';
          document.getElementById('stationCategory').value = 'Eclectic';
          document.getElementById('stationCountry').value = 'France';
          document.getElementById('stationDesc').value = '';
          delBtn.style.display = 'none';
        }
        modal.style.display = 'block';
      }

      function closeModal() {
        if (testAudio) {
          testAudio.pause();
          testAudio.removeAttribute('src');
          testAudio = null;
        }
        document.getElementById('stationModal').style.display = 'none';
      }

      // Event Listeners
      document.getElementById('playPauseBtn').addEventListener('click', togglePlayPause);
      document.getElementById('prevBtn').addEventListener('click', function () { stepStation(-1); });
      document.getElementById('nextBtn').addEventListener('click', function () { stepStation(1); });
      document.getElementById('playerFavBtn').addEventListener('click', function () {
        if (state.currentStationId) toggleFavorite(state.currentStationId);
      });

      document.getElementById('kioskToggleBtn').addEventListener('click', function () {
        state.kioskMode = !state.kioskMode;
        var appEl = document.getElementById('app');
        if (state.kioskMode) {
          appEl.className = 'app-shell kiosk-active';
          this.className = 'btn btn-active';
          this.textContent = 'Quitter Kiosque';
        } else {
          appEl.className = 'app-shell';
          this.className = 'btn';
          this.textContent = 'Mode Kiosque';
        }
      });

      document.getElementById('stationGrid').addEventListener('click', function (e) {
        var target = e.target;
        while (target && target !== this) {
          if (target.getAttribute && target.getAttribute('data-action')) {
            var action = target.getAttribute('data-action');
            var id = target.getAttribute('data-id');
            var station = findStationById(id);
            if (action === 'play' && station) {
              playStation(station);
            } else if (action === 'fav') {
              toggleFavorite(id);
            } else if (action === 'edit' && station) {
              openModal(station);
            } else if (action === 'playlist' && station) {
              openAssignModal(station);
            }
            return;
          }
          target = target.parentNode;
        }
      });

      // Playlist bar & modals logic
      function openPlaylistNameModal(plToEdit) {
        var modal = document.getElementById('playlistNameModal');
        var title = document.getElementById('plNameModalTitle');
        if (plToEdit) {
          title.textContent = 'Renommer la playlist';
          document.getElementById('editPlaylistId').value = plToEdit.id;
          document.getElementById('playlistNameInput').value = plToEdit.name;
        } else {
          title.textContent = 'Nouvelle playlist';
          document.getElementById('editPlaylistId').value = '';
          document.getElementById('playlistNameInput').value = '';
        }
        modal.style.display = 'block';
      }

      function closePlaylistNameModal() {
        document.getElementById('playlistNameModal').style.display = 'none';
      }

      function renderAssignModalList() {
        var container = document.getElementById('assignListContainer');
        var stationId = state.assigningStationId;
        if (!stationId) return;
        if (state.playlists.length === 0) {
          container.innerHTML = '<p style="color:#94a3b8;font-size:14px;">Aucune playlist personnalisée. Créez-en une ci-dessous :</p>';
          return;
        }
        var html = '';
        for (var i = 0; i < state.playlists.length; i++) {
          var pl = state.playlists[i];
          var isIn = indexOfArray(pl.stationIds, stationId) !== -1;
          var cls = isIn ? 'pl-assign-item pl-assign-item-on' : 'pl-assign-item';
          html += '<button type="button" class="' + cls + '" data-assign-pl="' + escapeHtml(pl.id) + '">' +
            '<span>' + escapeHtml(pl.name) + ' (' + String(pl.stationIds.length) + ')</span>' +
            '<span>' + (isIn ? '&#10003;' : '+') + '</span>' +
          '</button>';
        }
        container.innerHTML = html;
      }

      function openAssignModal(station) {
        state.assigningStationId = station.id;
        document.getElementById('assignModalTitle').textContent = 'Playlists : ' + station.name;
        document.getElementById('quickPlInput').value = '';
        renderAssignModalList();
        document.getElementById('playlistAssignModal').style.display = 'block';
      }

      function closeAssignModal() {
        state.assigningStationId = null;
        document.getElementById('playlistAssignModal').style.display = 'none';
      }

      document.getElementById('viewModeBtn').addEventListener('click', function () {
        state.viewMode = state.viewMode === 'minimal' ? 'standard' : 'minimal';
        writeStorage(STORAGE_VIEW_KEY, state.viewMode);
        renderViewModeBtn();
        renderGrid();
      });

      document.getElementById('playlistPills').addEventListener('click', function (e) {
        var target = e.target;
        while (target && target !== this) {
          if (target.getAttribute && target.getAttribute('data-pl-id')) {
            state.activePlaylistId = target.getAttribute('data-pl-id');
            writeStorage(STORAGE_ACTIVE_PL_KEY, state.activePlaylistId);
            renderPlaylistsBar();
            renderGrid();
            return;
          }
          target = target.parentNode;
        }
      });

      document.getElementById('newPlBtn').addEventListener('click', function () {
        openPlaylistNameModal(null);
      });

      document.getElementById('renamePlBtn').addEventListener('click', function () {
        var activePl = getActivePlaylist();
        if (!activePl.isSystem) openPlaylistNameModal(activePl);
      });

      document.getElementById('deletePlBtn').addEventListener('click', function () {
        var activePl = getActivePlaylist();
        if (activePl.isSystem) return;
        var next = [];
        for (var i = 0; i < state.playlists.length; i++) {
          if (state.playlists[i].id !== activePl.id) next.push(state.playlists[i]);
        }
        state.playlists = next;
        state.activePlaylistId = SYSTEM_PLAYLIST_ID;
        writeStorage(STORAGE_PLAYLISTS_KEY, state.playlists);
        writeStorage(STORAGE_ACTIVE_PL_KEY, state.activePlaylistId);
        renderPlaylistsBar();
        renderGrid();
      });

      document.getElementById('closePlNameModalBtn').addEventListener('click', closePlaylistNameModal);
      document.getElementById('cancelPlNameModalBtn').addEventListener('click', closePlaylistNameModal);

      document.getElementById('playlistNameForm').addEventListener('submit', function (e) {
        e.preventDefault();
        var editId = document.getElementById('editPlaylistId').value;
        var name = document.getElementById('playlistNameInput').value.replace(/^\s+|\s+$/g, '');
        if (!name) return;

        if (editId) {
          for (var i = 0; i < state.playlists.length; i++) {
            if (state.playlists[i].id === editId) {
              state.playlists[i].name = name;
              break;
            }
          }
        } else {
          var newPl = {
            id: 'pl-' + String(new Date().getTime()),
            name: name,
            stationIds: [],
            isSystem: false
          };
          state.playlists.push(newPl);
          state.activePlaylistId = newPl.id;
          writeStorage(STORAGE_ACTIVE_PL_KEY, state.activePlaylistId);
        }

        writeStorage(STORAGE_PLAYLISTS_KEY, state.playlists);
        closePlaylistNameModal();
        renderPlaylistsBar();
        renderGrid();
      });

      document.getElementById('closeAssignModalBtn').addEventListener('click', closeAssignModal);

      document.getElementById('assignListContainer').addEventListener('click', function (e) {
        var target = e.target;
        while (target && target !== this) {
          if (target.getAttribute && target.getAttribute('data-assign-pl')) {
            var plId = target.getAttribute('data-assign-pl');
            var stationId = state.assigningStationId;
            if (!stationId) return;
            for (var i = 0; i < state.playlists.length; i++) {
              if (state.playlists[i].id === plId) {
                var idx = indexOfArray(state.playlists[i].stationIds, stationId);
                if (idx === -1) {
                  state.playlists[i].stationIds.push(stationId);
                } else {
                  state.playlists[i].stationIds.splice(idx, 1);
                }
                break;
              }
            }
            writeStorage(STORAGE_PLAYLISTS_KEY, state.playlists);
            renderAssignModalList();
            renderPlaylistsBar();
            renderGrid();
            return;
          }
          target = target.parentNode;
        }
      });

      document.getElementById('quickCreatePlForm').addEventListener('submit', function (e) {
        e.preventDefault();
        var name = document.getElementById('quickPlInput').value.replace(/^\s+|\s+$/g, '');
        if (!name || !state.assigningStationId) return;
        var newPl = {
          id: 'pl-' + String(new Date().getTime()),
          name: name,
          stationIds: [state.assigningStationId],
          isSystem: false
        };
        state.playlists.push(newPl);
        writeStorage(STORAGE_PLAYLISTS_KEY, state.playlists);
        document.getElementById('quickPlInput').value = '';
        renderAssignModalList();
        renderPlaylistsBar();
        renderGrid();
      });

      document.getElementById('searchInput').addEventListener('input', function () {
        state.searchQuery = this.value;
        renderGrid();
      });

      document.getElementById('categorySelect').addEventListener('change', function () {
        state.categoryFilter = this.value;
        renderGrid();
      });

      var tabButtons = document.querySelectorAll('.tab-btn');
      for (var t = 0; t < tabButtons.length; t++) {
        tabButtons[t].addEventListener('click', function () {
          state.originFilter = this.getAttribute('data-origin');
          for (var j = 0; j < tabButtons.length; j++) {
            tabButtons[j].className = tabButtons[j] === this ? 'tab-btn tab-btn-active' : 'tab-btn';
          }
          renderGrid();
        });
      }

      document.getElementById('openAddBtn').addEventListener('click', function () { openModal(null); });
      document.getElementById('closeModalBtn').addEventListener('click', closeModal);
      document.getElementById('cancelModalBtn').addEventListener('click', closeModal);

      document.getElementById('testStreamBtn').addEventListener('click', function () {
        var url = document.getElementById('stationUrl').value.replace(/^\s+|\s+$/g, '');
        var statusEl = document.getElementById('testStatus');
        if (!url) {
          statusEl.textContent = 'Entrez une URL de flux d\\'abord.';
          return;
        }
        if (testAudio) {
          testAudio.pause();
          testAudio.removeAttribute('src');
        }
        statusEl.textContent = 'Test en cours...';
        testAudio = new Audio();
        testAudio.onplaying = function () {
          statusEl.textContent = 'Flux valide et lisible sur cet iPad !';
        };
        testAudio.onerror = function () {
          statusEl.textContent = 'Échec de lecture du flux sur iOS 10 (URL invalide, format Ogg ou certificat HTTPS bloqué).';
        };
        testAudio.src = url;
        testAudio.play();
      });

      document.getElementById('stationForm').addEventListener('submit', function (e) {
        e.preventDefault();
        var editId = document.getElementById('editStationId').value;
        var name = document.getElementById('stationName').value.replace(/^\s+|\s+$/g, '');
        var url = document.getElementById('stationUrl').value.replace(/^\s+|\s+$/g, '');
        var category = document.getElementById('stationCategory').value;
        var country = document.getElementById('stationCountry').value.replace(/^\s+|\s+$/g, '') || 'France';
        var desc = document.getElementById('stationDesc').value.replace(/^\s+|\s+$/g, '');

        if (!name || !url) return;

        if (editId) {
          for (var i = 0; i < state.customStations.length; i++) {
            if (state.customStations[i].id === editId) {
              state.customStations[i].name = name;
              state.customStations[i].streamUrl = url;
              state.customStations[i].category = category;
              state.customStations[i].country = country;
              state.customStations[i].description = desc;
              state.customStations[i].codec = detectCodec(url);
              break;
            }
          }
        } else {
          var newStation = {
            id: 'custom-' + String(new Date().getTime()),
            name: name,
            streamUrl: url,
            category: category,
            tags: ['Perso'],
            country: country,
            countryCode: 'FR',
            codec: detectCodec(url),
            accentColor: '#ec4899',
            description: desc || 'Station personnalisée ajoutée depuis l\\'iPad.',
            isCustom: true
          };
          state.customStations.unshift(newStation);
          state.currentStationId = newStation.id;
        }

        writeStorage(STORAGE_CUSTOM_KEY, state.customStations);
        closeModal();
        renderCounts();
        renderPlayer();
        renderGrid();
      });

      document.getElementById('deleteStationBtn').addEventListener('click', function () {
        var editId = document.getElementById('editStationId').value;
        if (!editId) return;
        var next = [];
        for (var i = 0; i < state.customStations.length; i++) {
          if (state.customStations[i].id !== editId) next.push(state.customStations[i]);
        }
        state.customStations = next;
        writeStorage(STORAGE_CUSTOM_KEY, state.customStations);
        if (state.currentStationId === editId) {
          audio.pause();
          state.currentStationId = null;
          state.playbackStatus = 'idle';
        }
        closeModal();
        renderCounts();
        renderPlayer();
        renderGrid();
      });

      // Init
      function init() {
        var catFilter = document.getElementById('categorySelect');
        var catModal = document.getElementById('stationCategory');
        for (var i = 0; i < CATEGORIES.length; i++) {
          var opt1 = document.createElement('option');
          opt1.value = CATEGORIES[i];
          opt1.textContent = CATEGORIES[i];
          catFilter.appendChild(opt1);

          var opt2 = document.createElement('option');
          opt2.value = CATEGORIES[i];
          opt2.textContent = CATEGORIES[i];
          catModal.appendChild(opt2);
        }

        state.customStations = readStorage(STORAGE_CUSTOM_KEY, []);
        state.favoriteIds = readStorage(STORAGE_FAVS_KEY, []);
        state.playlists = readStorage(STORAGE_PLAYLISTS_KEY, []);
        var savedPl = readStorage(STORAGE_ACTIVE_PL_KEY, SYSTEM_PLAYLIST_ID);
        state.activePlaylistId = savedPl || SYSTEM_PLAYLIST_ID;
        var savedView = readStorage(STORAGE_VIEW_KEY, 'standard');
        state.viewMode = savedView === 'minimal' ? 'minimal' : 'standard';
        var lastId = readStorage(STORAGE_LAST_KEY, null);
        if (lastId && findStationById(lastId)) {
          state.currentStationId = lastId;
        }

        updateClock();
        window.setInterval(updateClock, 15000);
        renderCounts();
        renderPlaylistsBar();
        renderViewModeBtn();
        renderPlayer();
        renderGrid();
      }

      init();
    })();
  </script>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
    },
  });
}
