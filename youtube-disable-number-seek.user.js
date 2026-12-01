// ==UserScript==
// @name         YouTube 数字キー(1-9)シーク無効化
// @namespace    otsukimi.userscripts
// @version      1.1.3
// @description  YouTubeで数字キー1〜9による再生位置シークを無効化します（0は有効のまま）。テキスト入力中は通常通り入力できます。動画ページのメニュー横に動作中インジケータ（ドット＋文字列）を表示します。キー操作は動画ページでのみ動作します。
// @author       Otsukimi
// @match        *://www.youtube.com/*
// @match        *://youtube.com/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  /* ---------- 数字キー1〜9のシーク無効化 ---------- */

  // イベントの対象がテキスト入力可能な要素かどうか
  function isEditable(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.isContentEditable) return true; // コメント欄など contenteditable
    var tag = el.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
  }

  window.addEventListener('keydown', function (e) {
    // 動画ページ（/watch）以外ではキー操作を一切しない
    if (location.pathname !== '/watch') return;

    // Ctrl/Alt/Meta 付きはブラウザや拡張機能のショートカットの可能性があるので触らない
    if (e.ctrlKey || e.altKey || e.metaKey) return;

    // 日本語入力の変換中は触らない
    if (e.isComposing) return;

    // 対象は数字キー1〜9のみ（0は対象外）。テンキーも e.key が '1'〜'9' になる
    if (!/^[1-9]$/.test(e.key)) return;

    // テキスト入力状態では通常通り入力できるようにする
    if (isEditable(e.target) || isEditable(document.activeElement)) return;

    // YouTube側のキーハンドラに届く前に止める（captureフェーズで先回り）
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
  }, true);

  /* ---------- 動作中インジケータ ---------- */

  var BADGE_ID = 'tm-numseek-badge';

  function createBadge() {
    var badge = document.createElement('span');
    badge.id = BADGE_ID;
    badge.title = 'ユーザースクリプト「YouTube 数字キー(1-9)シーク無効化」が動作中です';
    badge.style.cssText = [
      'display:inline-flex',
      'align-items:center',
      'gap:5px',
      'margin-left:8px',
      'font-size:12px',
      'line-height:1.7',
      'white-space:nowrap',
      'vertical-align:middle',
      'color:var(--yt-spec-text-primary, #888)'
    ].join(';');

    var dot = document.createElement('span');
    dot.style.cssText = 'width:7px;height:7px;border-radius:50%;background:#2ba640;flex:none';
    badge.appendChild(dot);
    badge.appendChild(document.createTextNode('1 ~ 9キー無効化中'));
    return badge;
  }

  function ensureBadge() {
    if (document.getElementById(BADGE_ID)) return;
    // 指定の場所：動画ページのメニュー（ytd-watch-metadata内）
    var target = document.querySelector('#menu > .ytd-watch-metadata.style-scope')
      || document.querySelector('ytd-watch-metadata #menu');
    if (!target) return;
    target.appendChild(createBadge());
  }

  // YouTubeはSPAでDOMが差し替わるため、監視して常に表示を維持する
  function startBadgeWatch() {
    ensureBadge();
    var observer = new MutationObserver(ensureBadge);
    observer.observe(document.documentElement, { childList: true, subtree: true });
    window.addEventListener('yt-navigate-finish', ensureBadge);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startBadgeWatch);
  } else {
    startBadgeWatch();
  }
})();
