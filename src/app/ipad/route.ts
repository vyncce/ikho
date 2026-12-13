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
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <meta name="apple-mobile-web-app-title" content="ikho Radio" />
  <meta name="format-detection" content="telephone=no" />
  <title>ikho — iPad Radio Portal</title>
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

    .sticky-header {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 20;
      background-color: #020617;
    }

    .sticky-header-inner {
      max-width: 1024px;
      margin: 0 auto;
      padding: 14px 18px 0 18px;
    }

    body.theme-light .sticky-header {
      background-color: #f1f5f9;
    }

    .catalog-scroll {
      padding-bottom: 12px;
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
    .kiosk-active .sticky-header {
      position: static;
    }

    .kiosk-active .sticky-header-inner {
      padding: 0;
    }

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
      position: relative;
      overflow: hidden;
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

    .card-play-bg {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      opacity: 1;
      pointer-events: none;
    }

    .card-play-scrim {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: rgba(2, 6, 23, 0.12);
      pointer-events: none;
    }

    .card-play-icon {
      position: relative;
      z-index: 2;
      color: #ffffff;
      text-shadow: 0 1px 3px rgba(0, 0, 0, 0.75);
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

    /* Light Theme for iPad */
    body.theme-light {
      background-color: #f1f5f9;
      color: #0f172a;
    }

    body.theme-light .topbar,
    body.theme-light .player-card,
    body.theme-light .playlists-bar,
    body.theme-light .filters-bar,
    body.theme-light .station-card,
    body.theme-light .modal-box,
    body.theme-light .empty-state {
      background-color: #ffffff;
      border-color: #cbd5e1;
      color: #0f172a;
    }

    body.theme-light .station-card-active {
      border-color: #ec4899;
      background-color: #fdf2f8;
    }

    body.theme-light .brand-title,
    body.theme-light .clock-time,
    body.theme-light .kiosk-time-big,
    body.theme-light .player-title,
    body.theme-light .card-title,
    body.theme-light .modal-title {
      color: #0f172a;
    }

    body.theme-light .clock-date,
    body.theme-light .player-sub,
    body.theme-light .card-meta,
    body.theme-light .card-desc,
    body.theme-light .form-label,
    body.theme-light .ios-hint,
    body.theme-light .footer-bar {
      color: #475569;
    }

    body.theme-light .btn,
    body.theme-light .tab-btn,
    body.theme-light .icon-btn,
    body.theme-light .ctrl-btn,
    body.theme-light .brand-badge {
      background-color: #e2e8f0;
      border-color: #cbd5e1;
      color: #1e293b;
    }

    body.theme-light .btn-primary,
    body.theme-light .tab-btn-active,
    body.theme-light .ctrl-btn-play {
      background-color: #ec4899;
      border-color: #ec4899;
      color: #ffffff;
    }

    body.theme-light .search-input,
    body.theme-light .select-input,
    body.theme-light .form-control,
    body.theme-light .pl-assign-item {
      background-color: #f8fafc;
      border-color: #cbd5e1;
      color: #0f172a;
    }

    body.theme-light .pl-assign-item-on {
      background-color: #fdf2f8;
      border-color: #ec4899;
      color: #9d174d;
    }
  </style>
</head>
<body>
  <div id="app" class="app-shell">
    <div id="stickyHeader" class="sticky-header">
      <div class="sticky-header-inner">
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
        <button id="langToggleBtn" type="button" class="btn">EN / FR</button>
        <button id="themeToggleBtn" type="button" class="btn ml-8">Light</button>
        <button id="kioskToggleBtn" type="button" class="btn ml-8">Kiosk Mode</button>
        <button id="openDiscoverBtn" type="button" class="btn ml-8">Discover</button>
        <button id="openAddBtn" type="button" class="btn btn-primary ml-8">+ Add</button>
      </div>
    </div>

    <!-- Player / Kiosk Card -->
    <div class="player-card">
      <div class="kiosk-clock-hero">
        <div id="kioskTimeBig" class="kiosk-time-big">--:--</div>
        <div id="kioskDateBig" class="kiosk-date-big"></div>
      </div>

      <div class="player-main">
        <div class="player-info" style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center;">
          <div id="playerLogoBox" style="width:52px;height:52px;border-radius:12px;overflow:hidden;background-color:#ec4899;margin-right:14px;-webkit-flex-shrink:0;flex-shrink:0;display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center;-webkit-justify-content:center;justify-content:center;font-weight:700;color:#ffffff;font-size:16px;position:relative;">
            <img id="playerLogoImg" src="" alt="" style="display:none;width:100%;height:100%;object-fit:cover;position:absolute;top:0;left:0;" onerror="this.style.display='none';" />
            <span id="playerLogoText">IK</span>
          </div>
          <div style="min-width:0;-webkit-flex:1 1 auto;flex:1 1 auto;">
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
        </div>

        <div class="player-controls">
          <button id="prevBtn" type="button" class="ctrl-btn" aria-label="Station précédente">&#9664;&#9664;</button>
          <button id="playPauseBtn" type="button" class="ctrl-btn ctrl-btn-play" aria-label="Lecture ou Pause">&#9654;</button>
          <button id="nextBtn" type="button" class="ctrl-btn" aria-label="Station suivante">&#9654;&#9654;</button>
          <button id="playerFavBtn" type="button" class="ctrl-btn" aria-label="Favori">&#9733;</button>
        </div>
      </div>

      <div id="errorBanner" class="error-banner"></div>
      <div id="iosHint" class="ios-hint">iPad tip: use the physical volume buttons on the side. Add this page to your Home Screen via Share for full-screen mode.</div>
    </div>
      </div>
    </div>

    <!-- Catalog & Filters -->
    <div id="catalogScroll" class="catalog-scroll">
    <div class="catalog-section">
      <div class="filters-bar">
        <div class="filter-row">
          <input id="searchInput" type="search" class="search-input" placeholder="Search a radio, genre, country..." />
          <select id="categorySelect" class="select-input">
            <option id="allCategoriesOpt" value="ALL">All categories</option>
          </select>
          <button id="viewModeBtn" type="button" class="btn" style="margin-bottom:8px;padding:7px 10px;" title="View: Standard" aria-label="View: Standard"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:block;"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg></button>
        </div>
        <div class="tabs-row">
          <button type="button" class="tab-btn tab-btn-active" data-origin="ALL"><span id="tabAllLabel">All</span> (<span id="countAll">0</span>)</button>
          <button type="button" class="tab-btn" data-origin="FAVORITES"><span id="tabFavLabel">Fav</span> (<span id="countFav">0</span>)</button>
          <button id="tabRecentsBtn" type="button" class="tab-btn" data-origin="RECENTS"><span id="tabRecentsLabel">Recents</span> (<span id="countRecents">0</span>)</button>
        </div>
      </div>

      <div id="stationGrid" class="station-grid"></div>
    </div>

    <div id="footerBar" class="footer-bar">
      Lightweight version compatible with iOS 10.3.4 (iPad 4) &bull; <a href="/?modern=1">Open modern version</a>
    </div>
    <div style="text-align:center;margin-top:10px;">
      <button id="resetSystemBtn" type="button" class="btn" style="font-size:12px;padding:6px 12px;">Reset to System radios</button>
    </div>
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
          <label class="form-label" for="stationWebsite">Site web (optionnel)</label>
          <input id="stationWebsite" type="url" class="form-control" placeholder="https://..." />
        </div>
        <div class="form-group">
          <label class="form-label" for="stationFavicon">URL du Favicon / Logo (optionnel)</label>
          <div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center;">
            <div id="faviconPreviewBox" style="width:40px;height:40px;border-radius:10px;overflow:hidden;background-color:#ec4899;border:1px solid #334155;margin-right:8px;-webkit-flex-shrink:0;flex-shrink:0;display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center;-webkit-justify-content:center;justify-content:center;font-weight:700;color:#ffffff;font-size:13px;position:relative;">
              <img id="faviconPreviewImg" src="" alt="" style="display:none;width:100%;height:100%;object-fit:cover;position:absolute;top:0;left:0;" onerror="this.style.display='none';" />
              <span id="faviconPreviewText">IK</span>
            </div>
            <input id="stationFavicon" type="url" class="form-control" placeholder="https://.../favicon.ico" style="margin-right:8px;" />
            <button id="autoFaviconBtn" type="button" class="btn">Auto</button>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="stationAccent">Accent color</label>
          <select id="stationAccent" class="form-control">
            <option value="">None / Sans</option>
            <option value="#ffffff">White / Blanc</option>
            <option value="#ec4899">Pink (#ec4899)</option>
            <option value="#6366f1">Indigo (#6366f1)</option>
            <option value="#10b981">Emerald (#10b981)</option>
            <option value="#f59e0b">Amber (#f59e0b)</option>
            <option value="#06b6d4">Cyan (#06b6d4)</option>
            <option value="#8b5cf6">Violet (#8b5cf6)</option>
            <option value="#f43f5e">Rose (#f43f5e)</option>
          </select>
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

  <!-- Discover Modal (Radio Browser) -->
  <div id="discoverModal" class="modal-backdrop">
    <div class="modal-box" style="max-width:720px;">
      <div class="modal-header">
        <h2 class="modal-title">Découvrir (Radio Browser iOS 10)</h2>
        <button id="closeDiscoverBtn" type="button" class="btn">Fermer</button>
      </div>
      <form id="discoverForm" style="margin-bottom:12px;">
        <div class="filter-row">
          <input id="discoverQuery" type="search" class="search-input" placeholder="Nom (ex: FIP, Jazz, BBC...)" />
          <select id="discoverCountry" class="select-input">
            <option value="FR">France</option>
            <option value="ALL">Tous pays</option>
            <option value="US">États-Unis</option>
            <option value="GB">Royaume-Uni</option>
            <option value="DE">Allemagne</option>
            <option value="CH">Suisse</option>
            <option value="BE">Belgique</option>
            <option value="CA">Canada</option>
            <option value="JP">Japon</option>
          </select>
          <input id="discoverTag" type="text" class="select-input" style="width:120px;" placeholder="Tag (jazz...)" />
          <button type="submit" class="btn btn-primary" style="margin-bottom:8px;">Chercher</button>
        </div>
      </form>
      <div id="discoverStatus" style="font-size:13px;color:#94a3b8;margin-bottom:10px;"></div>
      <div id="discoverResults" style="max-height:380px;overflow-y:auto;"></div>
    </div>
  </div>

  <audio id="radioAudio" preload="none" playsinline webkit-playsinline></audio>

  <script>
    (function () {
      'use strict';

      var DEFAULT_STATIONS = ${stationsJson};
      var CATEGORIES = ${categoriesJson};

      var STORAGE_SYSTEM_KEY = 'ikho_ipad_system_stations_v1';
      var STORAGE_CUSTOM_KEY = 'ikho_ipad_custom_stations_v1';
      var STORAGE_FAVS_KEY = 'ikho_ipad_favorites_v1';
      var STORAGE_RECENTS_KEY = 'ikho_ipad_recents_v1';
      var STORAGE_LAST_KEY = 'ikho_ipad_last_station_v1';
      var STORAGE_VIEW_KEY = 'ikho_ipad_view_mode_v1';
      var STORAGE_LOCALE_KEY = 'ikho_ipad_locale_v1';
      var STORAGE_THEME_KEY = 'ikho_ipad_theme_v1';
      var DEFAULT_SYSTEM_FAVS = ['radio-meuh', 'radio-nova'];

      var I18N = {
        en: {
          kioskEnter: 'Kiosk Mode',
          kioskExit: 'Exit Kiosk',
          discover: 'Discover',
          add: '+ Add',
          iosHint: 'iPad tip: use the physical volume buttons on the side. Add this page to your Home Screen via Share for full-screen mode.',
          searchPlaceholder: 'Search a radio, genre, country...',
          allCategories: 'All categories',
          viewStd: 'View: Standard',
          viewMin: 'View: Minimal',
          tabAll: 'All',
          tabFav: 'Fav',
          tabRecents: 'Recents',
          footerHtml: 'Lightweight version compatible with iOS 10.3.4 (iPad 4) &bull; <a href="/?modern=1">Open modern version</a>',
          chooseStation: 'Choose a station',
          tapToPlay: 'Tap a radio below to start listening.',
          playing: 'Live',
          loading: 'Connecting...',
          paused: 'Paused',
          error: 'Playback error',
          ready: 'Ready',
          emptyGrid: 'No radio found for this filter.',
          editBtn: 'Edit',
          days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
          months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
        },
        fr: {
          kioskEnter: 'Mode Kiosque',
          kioskExit: 'Quitter Kiosque',
          discover: 'Découvrir',
          add: '+ Ajouter',
          iosHint: 'Astuce iPad : utilisez les boutons physiques de volume sur la tranche. Ajoutez cette page à l\\'écran d\\'accueil via Partager pour le mode plein écran.',
          searchPlaceholder: 'Rechercher une radio, un genre, un pays...',
          allCategories: 'Toutes catégories',
          viewStd: 'Vue : Standard',
          viewMin: 'Vue : Minimaliste',
          tabAll: 'Toutes',
          tabFav: 'Fav',
          tabRecents: 'Récents',
          footerHtml: 'Version allégée compatible iOS 10.3.4 (iPad 4) &bull; <a href="/?modern=1">Ouvrir la version moderne</a>',
          chooseStation: 'Choisissez une station',
          tapToPlay: 'Touchez une radio ci-dessous pour démarrer l\\'écoute.',
          playing: 'En direct',
          loading: 'Connexion...',
          paused: 'En pause',
          error: 'Erreur de lecture',
          ready: 'Prêt',
          emptyGrid: 'Aucune radio trouvée pour ce filtre.',
          editBtn: 'Éditer',
          days: ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'],
          months: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']
        }
      };

      var state = {
        locale: 'en',
        theme: 'dark',
        systemStations: [],
        customStations: [],
        favoriteIds: DEFAULT_SYSTEM_FAVS.slice(0),
        recentStationIds: [],
        viewMode: 'minimal', // standard | minimal
        currentStationId: null,
        playbackStatus: 'idle', // idle | loading | playing | paused | error
        errorMessage: '',
        originFilter: 'ALL',
        categoryFilter: 'ALL',
        searchQuery: '',
        kioskMode: false
      };

      function tr(key) {
        var dict = I18N[state.locale] || I18N.en;
        return dict[key] || I18N.en[key] || key;
      }

      var audio = document.getElementById('radioAudio');
      var testAudio = null;
      var discoverItems = [];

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
        for (i = 0; i < state.systemStations.length; i++) {
          list.push(state.systemStations[i]);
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

      function getFilteredStations() {
        var all = getAllStations();
        var q = (state.searchQuery || '').toLowerCase();
        var result = [];
        if (state.originFilter === 'RECENTS') {
          for (var r = 0; r < state.recentStationIds.length; r++) {
            var recStation = findStationById(state.recentStationIds[r]);
            if (!recStation) continue;
            if (state.categoryFilter !== 'ALL' && recStation.category !== state.categoryFilter) continue;
            if (q) {
              var rhay = (recStation.name + ' ' + recStation.category + ' ' + recStation.country + ' ' + (recStation.description || '')).toLowerCase();
              if (rhay.indexOf(q) === -1) continue;
            }
            result.push(recStation);
          }
          return result;
        }
        for (var i = 0; i < all.length; i++) {
          var s = all[i];
          if (state.originFilter === 'FAVORITES' && !isFavorite(s.id)) continue;
          if (state.categoryFilter !== 'ALL' && s.category !== state.categoryFilter) continue;
          if (q) {
            var hay = (s.name + ' ' + s.category + ' ' + s.country + ' ' + (s.description || '')).toLowerCase();
            if (hay.indexOf(q) === -1) continue;
          }
          result.push(s);
        }
        return result;
      }

      function pushRecentStation(id) {
        if (!id) return;
        var next = [id];
        for (var i = 0; i < state.recentStationIds.length; i++) {
          if (state.recentStationIds[i] !== id) {
            next.push(state.recentStationIds[i]);
          }
          if (next.length >= 20) break;
        }
        state.recentStationIds = next;
        writeStorage(STORAGE_RECENTS_KEY, state.recentStationIds);
      }

      // Synchronous play trigger inside user gesture (critical for iOS 10 Safari)
      function playStation(station) {
        if (!station) return;
        state.currentStationId = station.id;
        pushRecentStation(station.id);
        writeStorage(STORAGE_LAST_KEY, station.id);
        renderCounts();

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
        var logoBox = document.getElementById('playerLogoBox');
        var logoImg = document.getElementById('playerLogoImg');
        var logoText = document.getElementById('playerLogoText');

        if (station) {
          titleEl.textContent = station.name;
          subEl.textContent = station.category + ' • ' + station.country + ' • ' + (station.codec || 'stream').toUpperCase() + (station.bitrate ? ' ' + station.bitrate + ' kbps' : '');
          accentEl.style.backgroundColor = station.accentColor || '#ec4899';
          logoBox.style.backgroundColor = station.accentColor || '#ec4899';
          logoText.textContent = (station.name || 'IK').slice(0, 2).toUpperCase();
          var favUrl = getStationFaviconUrl(station);
          if (favUrl) {
            logoImg.src = favUrl;
            logoImg.style.display = 'block';
          } else {
            logoImg.style.display = 'none';
            logoImg.removeAttribute('src');
          }
          if (isFavorite(station.id)) {
            favBtn.className = 'ctrl-btn ctrl-btn-fav-on';
          } else {
            favBtn.className = 'ctrl-btn';
          }
        } else {
          titleEl.textContent = tr('chooseStation');
          subEl.textContent = tr('tapToPlay');
          accentEl.style.backgroundColor = '#ec4899';
          logoBox.style.backgroundColor = '#ec4899';
          logoText.textContent = 'IK';
          logoImg.style.display = 'none';
          favBtn.className = 'ctrl-btn';
        }

        statusEl.className = 'status-label';
        eqEl.style.display = 'none';
        eqEl.className = 'eq-bars';

        if (state.playbackStatus === 'playing') {
          statusEl.textContent = tr('playing');
          statusEl.className = 'status-label status-playing';
          eqEl.style.display = 'inline-block';
          eqEl.className = 'eq-bars eq-anim';
          playBtn.innerHTML = '&#10074;&#10074;';
        } else if (state.playbackStatus === 'loading') {
          statusEl.textContent = tr('loading');
          statusEl.className = 'status-label status-loading';
          playBtn.innerHTML = '&#10074;&#10074;';
        } else if (state.playbackStatus === 'paused') {
          statusEl.textContent = tr('paused');
          playBtn.innerHTML = '&#9654;';
        } else if (state.playbackStatus === 'error') {
          statusEl.textContent = tr('error');
          statusEl.className = 'status-label status-error';
          playBtn.innerHTML = '&#9654;';
        } else {
          statusEl.textContent = tr('ready');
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
        var recCount = 0;
        for (var i = 0; i < state.recentStationIds.length; i++) {
          if (findStationById(state.recentStationIds[i])) recCount++;
        }
        document.getElementById('countAll').textContent = String(all.length);
        document.getElementById('countFav').textContent = String(state.favoriteIds.length);
        document.getElementById('countRecents').textContent = String(recCount);
      }

      function trimStr(str) {
        if (!str) return '';
        return String(str).trim ? String(str).trim() : String(str);
      }

      function getStationFaviconUrl(station) {
        if (!station) return '';
        var logo = trimStr(station.logoUrl);
        if (logo && (logo.indexOf('http://') === 0 || logo.indexOf('https://') === 0)) {
          return logo;
        }
        var web = trimStr(station.websiteUrl);
        if (!web) return '';
        if (web.indexOf('http://') !== 0 && web.indexOf('https://') !== 0) return '';
        var hostPart = web.split('/')[2] || '';
        var host = hostPart.split('?')[0].split('#')[0];
        if (!host) return '';
        return 'https://www.google.com/s2/favicons?domain=' + encodeURIComponent(host) + '&sz=64';
      }

      function renderViewModeBtn() {
        var btn = document.getElementById('viewModeBtn');
        var label = state.viewMode === 'minimal' ? tr('viewMin') : tr('viewStd');
        btn.className = state.viewMode === 'minimal' ? 'btn btn-active' : 'btn';
        btn.title = label;
        btn.setAttribute('aria-label', label);
      }

      function applyTheme() {
        if (state.theme === 'light') {
          document.body.className = 'theme-light';
          document.getElementById('themeToggleBtn').textContent = state.locale === 'fr' ? 'Sombre' : 'Dark';
        } else {
          document.body.className = '';
          document.getElementById('themeToggleBtn').textContent = state.locale === 'fr' ? 'Clair' : 'Light';
        }
      }

      function applyLanguage() {
        document.documentElement.lang = state.locale;
        document.getElementById('langToggleBtn').textContent = state.locale === 'en' ? 'EN / fr' : 'en / FR';
        document.getElementById('kioskToggleBtn').textContent = state.kioskMode ? tr('kioskExit') : tr('kioskEnter');
        document.getElementById('openDiscoverBtn').textContent = tr('discover');
        document.getElementById('openAddBtn').textContent = tr('add');
        document.getElementById('iosHint').textContent = tr('iosHint');
        document.getElementById('searchInput').placeholder = tr('searchPlaceholder');
        document.getElementById('allCategoriesOpt').textContent = tr('allCategories');
        document.getElementById('tabAllLabel').textContent = tr('tabAll');
        document.getElementById('tabFavLabel').textContent = tr('tabFav');
        document.getElementById('tabRecentsLabel').textContent = tr('tabRecents');
        document.getElementById('footerBar').innerHTML = tr('footerHtml');
        document.getElementById('resetSystemBtn').textContent = state.locale === 'fr' ? 'Réinitialiser avec les radios System' : 'Reset to System radios';
        updateClock();
        renderViewModeBtn();
        renderPlayer();
        renderGrid();
        applyTheme();
      }

      function renderGrid() {
        var grid = document.getElementById('stationGrid');
        var list = getFilteredStations();

        if (list.length === 0) {
          grid.innerHTML = '<div class="empty-state">' + escapeHtml(tr('emptyGrid')) + '</div>';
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
          var faviconUrl = getStationFaviconUrl(s);
          var faviconHtml = faviconUrl
            ? '<img class="card-play-bg" src="' + escapeHtml(faviconUrl) + '" alt="" onerror="this.style.opacity=0" /><span class="card-play-scrim"></span>'
            : '';

          var bgStyle = s.accentColor === '' ? 'background-color:transparent;' : 'background-color:' + escapeHtml(s.accentColor || '#ffffff') + ';';
          var txtStyle = !faviconUrl && (s.accentColor || '#ffffff').toLowerCase() === '#ffffff' ? 'color:#0f172a;text-shadow:none;' : '';

          if (state.viewMode === 'minimal') {
            var minCardClass = isCurrent ? 'station-card station-card-min station-card-active' : 'station-card station-card-min';
            var minPlayClass = isCurrent ? 'card-play-sq card-play-sq-min card-play-sq-active' : 'card-play-sq card-play-sq-min';
            html += '<div class="station-col">' +
              '<div class="' + minCardClass + '">' +
                '<div class="card-row-main">' +
                  '<div class="card-row-left">' +
                    '<button type="button" class="' + minPlayClass + '" style="' + bgStyle + txtStyle + '" data-action="play" data-id="' + escapeHtml(s.id) + '">' + faviconHtml + '<span class="card-play-icon">' + playSymbol + '</span></button>' +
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
                    '<button type="button" class="' + stdPlayClass + '" style="' + bgStyle + txtStyle + '" data-action="play" data-id="' + escapeHtml(s.id) + '">' + faviconHtml + '<span class="card-play-icon">' + playSymbol + '</span></button>' +
                    '<div class="card-text-col">' +
                      '<div class="card-title-line">' +
                        '<h3 class="card-title">' + escapeHtml(s.name) + '</h3>' +
                        liveBadge +
                        '<span class="card-meta">' + escapeHtml(s.category) + ' &bull; ' + escapeHtml(s.country) + ' &bull; ' + escapeHtml((s.codec || 'stream').toUpperCase()) + '</span>' +
                      '</div>' +
                      '<p class="card-desc">' + escapeHtml(s.description || 'Flux radio en direct.') + '</p>' +
                    '</div>' +
                  '</div>' +
                  '<div class="card-right-actions">' +
                    '<button type="button" class="icon-btn" data-action="edit" data-id="' + escapeHtml(s.id) + '">' + escapeHtml(tr('editBtn')) + '</button>' +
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

        var days = tr('days');
        var months = tr('months');
        var dateStr = days[now.getDay()] + ' ' + now.getDate() + ' ' + months[now.getMonth()];

        document.getElementById('clockTime').textContent = timeStr;
        document.getElementById('clockDate').textContent = dateStr;
        document.getElementById('kioskTimeBig').textContent = timeStr;
        document.getElementById('kioskDateBig').textContent = dateStr;
      }

      // Modal Add / Edit
      function updateFaviconPreview() {
        var nameVal = trimStr(document.getElementById('stationName').value);
        var webVal = trimStr(document.getElementById('stationWebsite').value);
        var favVal = trimStr(document.getElementById('stationFavicon').value);
        var imgEl = document.getElementById('faviconPreviewImg');
        var txtEl = document.getElementById('faviconPreviewText');
        var boxEl = document.getElementById('faviconPreviewBox');
        var accVal = document.getElementById('stationAccent').value;
        boxEl.style.backgroundColor = accVal === '' ? 'transparent' : accVal;
        boxEl.style.color = accVal.toLowerCase() === '#ffffff' ? '#0f172a' : '#ffffff';
        txtEl.textContent = (nameVal || 'IK').slice(0, 2).toUpperCase();
        var url = getStationFaviconUrl({ logoUrl: favVal, websiteUrl: webVal });
        if (url) {
          imgEl.src = url;
          imgEl.style.display = 'block';
        } else {
          imgEl.style.display = 'none';
          imgEl.removeAttribute('src');
        }
      }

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
          document.getElementById('stationWebsite').value = stationToEdit.websiteUrl || '';
          document.getElementById('stationFavicon').value = stationToEdit.logoUrl || '';
          document.getElementById('stationAccent').value = typeof stationToEdit.accentColor === 'string' ? stationToEdit.accentColor : '#ffffff';
          document.getElementById('stationDesc').value = stationToEdit.description || '';
          delBtn.style.display = 'inline-block';
        } else {
          title.textContent = 'Ajouter une radio';
          document.getElementById('editStationId').value = '';
          document.getElementById('stationName').value = '';
          document.getElementById('stationUrl').value = '';
          document.getElementById('stationCategory').value = 'Eclectic';
          document.getElementById('stationCountry').value = 'France';
          document.getElementById('stationWebsite').value = '';
          document.getElementById('stationFavicon').value = '';
          document.getElementById('stationAccent').value = '#ffffff';
          document.getElementById('stationDesc').value = '';
          delBtn.style.display = 'none';
        }
        updateFaviconPreview();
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

      document.getElementById('langToggleBtn').addEventListener('click', function () {
        state.locale = state.locale === 'en' ? 'fr' : 'en';
        writeStorage(STORAGE_LOCALE_KEY, state.locale);
        applyLanguage();
      });

      document.getElementById('themeToggleBtn').addEventListener('click', function () {
        state.theme = state.theme === 'dark' ? 'light' : 'dark';
        writeStorage(STORAGE_THEME_KEY, state.theme);
        applyTheme();
      });

      document.getElementById('kioskToggleBtn').addEventListener('click', function () {
        state.kioskMode = !state.kioskMode;
        var appEl = document.getElementById('app');
        if (state.kioskMode) {
          appEl.className = 'app-shell kiosk-active';
          this.className = 'btn btn-active ml-8';
          this.textContent = tr('kioskExit');
        } else {
          appEl.className = 'app-shell';
          this.className = 'btn ml-8';
          this.textContent = tr('kioskEnter');
        }
        syncStickyOffset();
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
            }
            return;
          }
          target = target.parentNode;
        }
      });

      document.getElementById('viewModeBtn').addEventListener('click', function () {
        state.viewMode = state.viewMode === 'minimal' ? 'standard' : 'minimal';
        writeStorage(STORAGE_VIEW_KEY, state.viewMode);
        renderViewModeBtn();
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

      var tabButtons = document.querySelectorAll('.tab-btn[data-origin]');
      for (var t = 0; t < tabButtons.length; t++) {
        tabButtons[t].addEventListener('click', function () {
          state.originFilter = this.getAttribute('data-origin');
          for (var j = 0; j < tabButtons.length; j++) {
            tabButtons[j].className = tabButtons[j] === this ? 'tab-btn tab-btn-active' : 'tab-btn';
          }
          renderGrid();
        });
      }

      document.getElementById('resetSystemBtn').addEventListener('click', function () {
        state.systemStations = DEFAULT_STATIONS.slice(0);
        state.customStations = [];
        state.favoriteIds = DEFAULT_SYSTEM_FAVS.slice(0);
        state.recentStationIds = [];
        state.currentStationId = DEFAULT_STATIONS[0] ? DEFAULT_STATIONS[0].id : null;
        writeStorage(STORAGE_SYSTEM_KEY, state.systemStations);
        writeStorage(STORAGE_CUSTOM_KEY, state.customStations);
        writeStorage(STORAGE_FAVS_KEY, state.favoriteIds);
        writeStorage(STORAGE_RECENTS_KEY, state.recentStationIds);
        renderCounts();
        renderPlayer();
        renderGrid();
      });

      document.getElementById('openAddBtn').addEventListener('click', function () { openModal(null); });
      document.getElementById('closeModalBtn').addEventListener('click', closeModal);

      // Discover Radio Browser (ES5 XMLHttpRequest)
      function isUrlAlreadyInCatalog(url) {
        var norm = trimStr(url).toLowerCase();
        var all = getAllStations();
        for (var i = 0; i < all.length; i++) {
          if (trimStr(all[i].streamUrl).toLowerCase() === norm) {
            return all[i];
          }
        }
        return null;
      }

      function renderDiscoverResults() {
        var container = document.getElementById('discoverResults');
        if (discoverItems.length === 0) {
          container.innerHTML = '<div style="text-align:center;padding:24px;color:#94a3b8;font-size:14px;">Aucun résultat compatible iOS 10.</div>';
          return;
        }
        var html = '';
        for (var i = 0; i < discoverItems.length; i++) {
          var item = discoverItems[i];
          var existing = isUrlAlreadyInCatalog(item.streamUrl);
          var actionBtnHtml = '';
          if (existing) {
            if (existing.isCustom) {
              actionBtnHtml = '<button type="button" class="btn pl-btn-sm" style="border-color:#059669;color:#34d399;" data-disc-act="toggle" data-disc-idx="' + String(i) + '">&#10003; Added</button>';
            } else {
              actionBtnHtml = '<span style="margin-left:8px;font-size:12px;color:#34d399;font-weight:600;">&#10003;</span>';
            }
          } else {
            actionBtnHtml = '<button type="button" class="btn btn-primary pl-btn-sm" data-disc-act="toggle" data-disc-idx="' + String(i) + '">+ Add</button>';
          }
          html += '<div style="border:1px solid #1e293b;background-color:#020617;border-radius:10px;padding:10px 12px;margin-bottom:8px;">' +
            '<div class="card-row-main">' +
              '<div class="card-text-col" style="padding-right:10px;">' +
                '<div style="font-size:15px;font-weight:700;color:#ffffff;">' + escapeHtml(item.name) + '</div>' +
                '<div style="font-size:12px;color:#94a3b8;">' + escapeHtml(item.category) + ' &bull; ' + escapeHtml(item.countryCode) + ' &bull; ' + escapeHtml((item.codec || '').toUpperCase()) + (item.bitrate ? ' ' + String(item.bitrate) + 'k' : '') + '</div>' +
              '</div>' +
              '<div class="card-right-actions">' +
                '<button type="button" class="icon-btn" data-disc-act="play" data-disc-idx="' + String(i) + '">Play</button>' +
                actionBtnHtml +
              '</div>' +
            '</div>' +
          '</div>';
        }
        container.innerHTML = html;
      }

      function searchDiscover() {
        var q = trimStr(document.getElementById('discoverQuery').value);
        var country = document.getElementById('discoverCountry').value;
        var tag = trimStr(document.getElementById('discoverTag').value);
        var statusEl = document.getElementById('discoverStatus');
        var resultsEl = document.getElementById('discoverResults');

        statusEl.textContent = 'Recherche sur Radio Browser en cours...';
        resultsEl.innerHTML = '';

        var url = '/api/discover?iosCompatible=1&limit=25';
        if (q) url += '&q=' + encodeURIComponent(q);
        if (country && country !== 'ALL') url += '&country=' + encodeURIComponent(country);
        if (tag) url += '&tag=' + encodeURIComponent(tag);

        var xhr = new XMLHttpRequest();
        xhr.open('GET', url, true);
        xhr.onreadystatechange = function () {
          if (xhr.readyState !== 4) return;
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              var parsed = JSON.parse(xhr.responseText);
              discoverItems = parsed.stations || [];
              statusEl.textContent = String(discoverItems.length) + ' station(s) compatible(s) iOS 10 trouvée(s).';
              renderDiscoverResults();
            } catch (e) {
              statusEl.textContent = 'Erreur de lecture de la réponse serveur.';
            }
          } else {
            statusEl.textContent = 'Impossible de contacter le service Radio Browser.';
          }
        };
        xhr.send();
      }

      function addDiscoveredStation(item, playNow) {
        var existing = isUrlAlreadyInCatalog(item.streamUrl);
        if (existing) {
          if (!playNow && existing.isCustom) {
            var nextCustom = [];
            for (var k = 0; k < state.customStations.length; k++) {
              if (state.customStations[k].id !== existing.id) {
                nextCustom.push(state.customStations[k]);
              }
            }
            state.customStations = nextCustom;
            writeStorage(STORAGE_CUSTOM_KEY, state.customStations);
            renderCounts();
            renderGrid();
            renderDiscoverResults();
          } else if (playNow) {
            playStation(existing);
          }
          return;
        }
        var newStation = {
          id: 'custom-' + String(new Date().getTime()) + '-' + String(Math.floor(Math.random() * 1000)),
          name: item.name,
          streamUrl: item.streamUrl,
          websiteUrl: item.websiteUrl,
          logoUrl: item.logoUrl,
          category: item.category || 'Eclectic',
          tags: item.tags || ['Radio Browser'],
          country: item.country || 'International',
          countryCode: item.countryCode || 'INT',
          bitrate: item.bitrate,
          codec: item.codec || 'unknown',
          accentColor: item.accentColor || '#ffffff',
          description: item.description || 'Ajoutée via Radio Browser.',
          isCustom: true
        };
        state.customStations.unshift(newStation);
        writeStorage(STORAGE_CUSTOM_KEY, state.customStations);

        renderCounts();
        renderGrid();
        renderDiscoverResults();
        if (playNow) {
          playStation(newStation);
        }
      }

      document.getElementById('openDiscoverBtn').addEventListener('click', function () {
        document.getElementById('discoverModal').style.display = 'block';
        if (discoverItems.length === 0) {
          searchDiscover();
        }
      });

      document.getElementById('closeDiscoverBtn').addEventListener('click', function () {
        document.getElementById('discoverModal').style.display = 'none';
      });

      document.getElementById('discoverForm').addEventListener('submit', function (e) {
        e.preventDefault();
        searchDiscover();
      });

      document.getElementById('discoverResults').addEventListener('click', function (e) {
        var target = e.target;
        while (target && target !== this) {
          if (target.getAttribute && target.getAttribute('data-disc-act')) {
            var act = target.getAttribute('data-disc-act');
            var idx = parseInt(target.getAttribute('data-disc-idx'), 10);
            var item = discoverItems[idx];
            if (item) {
              addDiscoveredStation(item, act === 'play');
            }
            return;
          }
          target = target.parentNode;
        }
      });
      document.getElementById('cancelModalBtn').addEventListener('click', closeModal);

      document.getElementById('testStreamBtn').addEventListener('click', function () {
        var url = trimStr(document.getElementById('stationUrl').value);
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

      document.getElementById('stationName').addEventListener('input', updateFaviconPreview);
      document.getElementById('stationWebsite').addEventListener('input', updateFaviconPreview);
      document.getElementById('stationFavicon').addEventListener('input', updateFaviconPreview);
      document.getElementById('stationAccent').addEventListener('change', updateFaviconPreview);
      document.getElementById('autoFaviconBtn').addEventListener('click', function () {
        var webVal = trimStr(document.getElementById('stationWebsite').value);
        if (!webVal) return;
        var autoUrl = getStationFaviconUrl({ websiteUrl: webVal });
        if (autoUrl) {
          document.getElementById('stationFavicon').value = autoUrl;
          updateFaviconPreview();
        }
      });

      document.getElementById('stationForm').addEventListener('submit', function (e) {
        e.preventDefault();
        var editId = document.getElementById('editStationId').value;
        var name = trimStr(document.getElementById('stationName').value);
        var url = trimStr(document.getElementById('stationUrl').value);
        var category = document.getElementById('stationCategory').value;
        var country = trimStr(document.getElementById('stationCountry').value) || 'France';
        var websiteUrl = trimStr(document.getElementById('stationWebsite').value);
        var logoUrl = trimStr(document.getElementById('stationFavicon').value);
        var accentColor = document.getElementById('stationAccent').value;
        var desc = trimStr(document.getElementById('stationDesc').value);

        if (!name || !url) return;

        if (editId) {
          var foundEdit = false;
          for (var i = 0; i < state.customStations.length; i++) {
            if (state.customStations[i].id === editId) {
              state.customStations[i].name = name;
              state.customStations[i].streamUrl = url;
              state.customStations[i].category = category;
              state.customStations[i].country = country;
              state.customStations[i].websiteUrl = websiteUrl || undefined;
              state.customStations[i].logoUrl = logoUrl || undefined;
              state.customStations[i].accentColor = accentColor;
              state.customStations[i].description = desc;
              state.customStations[i].codec = detectCodec(url);
              foundEdit = true;
              break;
            }
          }
          if (!foundEdit) {
            for (var j = 0; j < state.systemStations.length; j++) {
              if (state.systemStations[j].id === editId) {
                state.systemStations[j].name = name;
                state.systemStations[j].streamUrl = url;
                state.systemStations[j].category = category;
                state.systemStations[j].country = country;
                state.systemStations[j].websiteUrl = websiteUrl || undefined;
                state.systemStations[j].logoUrl = logoUrl || undefined;
                state.systemStations[j].accentColor = accentColor;
                state.systemStations[j].description = desc;
                state.systemStations[j].codec = detectCodec(url);
                break;
              }
            }
          }
        } else {
          var newStation = {
            id: 'custom-' + String(new Date().getTime()),
            name: name,
            streamUrl: url,
            websiteUrl: websiteUrl || undefined,
            logoUrl: logoUrl || undefined,
            category: category,
            tags: ['Perso'],
            country: country,
            countryCode: 'FR',
            codec: detectCodec(url),
            accentColor: accentColor,
            description: desc || 'Station personnalisée ajoutée depuis l\\'iPad.',
            isCustom: true
          };
          state.customStations.unshift(newStation);
          state.currentStationId = newStation.id;
        }

        writeStorage(STORAGE_SYSTEM_KEY, state.systemStations);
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
        var nextSys = [];
        for (var j = 0; j < state.systemStations.length; j++) {
          if (state.systemStations[j].id !== editId) nextSys.push(state.systemStations[j]);
        }
        state.systemStations = nextSys;
        writeStorage(STORAGE_SYSTEM_KEY, state.systemStations);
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
      function syncStickyOffset() {
        var headerEl = document.getElementById('stickyHeader');
        var catalogEl = document.getElementById('catalogScroll');
        if (!headerEl || !catalogEl) return;
        if (state.kioskMode) {
          catalogEl.style.paddingTop = '0px';
        } else {
          catalogEl.style.paddingTop = headerEl.offsetHeight + 'px';
        }
      }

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

        var savedSys = readStorage(STORAGE_SYSTEM_KEY, null);
        state.systemStations = savedSys && savedSys.length ? savedSys : DEFAULT_STATIONS.slice(0);
        state.customStations = readStorage(STORAGE_CUSTOM_KEY, []);
        state.favoriteIds = readStorage(STORAGE_FAVS_KEY, DEFAULT_SYSTEM_FAVS.slice(0));
        state.recentStationIds = readStorage(STORAGE_RECENTS_KEY, []);
        var savedView = readStorage(STORAGE_VIEW_KEY, 'minimal');
        state.viewMode = savedView === 'standard' ? 'standard' : 'minimal';
        var savedLocale = readStorage(STORAGE_LOCALE_KEY, 'en');
        state.locale = savedLocale === 'fr' ? 'fr' : 'en';
        var savedTheme = readStorage(STORAGE_THEME_KEY, 'dark');
        state.theme = savedTheme === 'light' ? 'light' : 'dark';
        var lastId = readStorage(STORAGE_LAST_KEY, null);
        if (lastId && findStationById(lastId)) {
          state.currentStationId = lastId;
        } else if (DEFAULT_STATIONS.length > 0) {
          state.currentStationId = DEFAULT_STATIONS[0].id;
        }

        updateClock();
        window.setInterval(updateClock, 15000);
        renderCounts();
        applyLanguage();
        syncStickyOffset();
        window.addEventListener('resize', syncStickyOffset);
        window.addEventListener('orientationchange', syncStickyOffset);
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
