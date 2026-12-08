window.__ModuleLoader__.load({
  id: 'dsh-model-deck-ui',
  factory(require) {
    const React = require('react');
    const { createPortal } = require('react-dom');
    const { useState, useEffect, useRef, useMemo, useSyncExternalStore, useCallback } = React;
    const h = React.createElement;

    const dictionaries = {
      zh: {
        'menu.model': '模型', 'search.placeholder': '搜索模型…', 'search.empty': '没有匹配的模型。',
        'status.loading': '正在加载模型…', 'trigger.fallback': '选择模型', 'action.reload': '刷新',
        'effort.providerDefault': '默认', 'error.action': '操作失败：{message}',
        'warning.groupLoad': '{name} 加载失败：{message}', 'platforms': '平台', 'models': '个模型',
        'credit.balance': '余额', 'credit.points': '积分', 'credit.refresh': '刷新余额 / 积分',
        'claim.button': '一键签到所有平台', 'claim.one': '签到 {name}', 'claim.running': '签到中…', 'claim.idle': '一键签到所有平台', 'claim.result': '签到 {count} 号，获得 {credit} 积分', 'claim.none': '没有可签到的账号', 'claim.fail': '签到失败：{message}', 'claim.ineligible': '{count} 个账号无资格', 'claim.notice': '签到结果',
        'credit.partial': '部分平台未返回余额', 'credit.noAccount': '未登录账号',
        'hidden.show': '显示不可用平台', 'hidden.hide': '隐藏不可用平台',
        'hidden.count': '已隐藏 {count} 个不可用平台', 'hidden.none': '',
        'platform.unavailable': '不可用（未登录账号）', 'platform.empty': '该平台暂无可选模型',
      },
      en: {
        'menu.model': 'Model', 'search.placeholder': 'Search models…', 'search.empty': 'No matching models.',
        'status.loading': 'Loading models…', 'trigger.fallback': 'Select model', 'action.reload': 'Reload',
        'effort.providerDefault': 'Default', 'error.action': 'Model operation failed: {message}',
        'warning.groupLoad': '{name} failed to load: {message}', 'platforms': 'Platforms', 'models': 'models',
        'credit.balance': 'Balance', 'credit.points': 'Credits', 'credit.refresh': 'Refresh balance / credits',
        'claim.button': 'Check in all platforms', 'claim.one': 'Check in {name}', 'claim.running': 'Checking in…', 'claim.idle': 'Check in all platforms', 'claim.result': 'Claimed {count}, got {credit} credits', 'claim.none': 'No accounts to check in', 'claim.fail': 'Check-in failed: {message}', 'claim.ineligible': '{count} ineligible', 'claim.notice': 'Check-in results',
        'credit.partial': 'Some platforms returned no balance', 'credit.noAccount': 'No account',
        'hidden.show': 'Show unavailable platforms', 'hidden.hide': 'Hide unavailable platforms',
        'hidden.count': 'Hid {count} unavailable platform(s)', 'hidden.none': '',
        'platform.unavailable': 'Unavailable (no account)', 'platform.empty': 'No models on this platform',
      },
    };

    const CSS = `
.dsh-md-trigger{display:inline-flex;align-items:center;gap:7px;height:30px;padding:0 10px;border:1px solid rgba(255,255,255,.09);border-radius:9px;background:rgba(255,255,255,.045);color:#e8e9ef;font-size:12px;cursor:pointer;transition:border-color .18s,background .18s,box-shadow .18s}
.dsh-md-trigger:hover:not(:disabled){border-color:rgba(109,133,255,.55);background:rgba(109,133,255,.1);box-shadow:0 0 0 3px rgba(109,133,255,.08)}
.dsh-md-trigger:disabled{opacity:.5;cursor:default}
.dsh-md-trigger-label{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:190px;font-weight:600;letter-spacing:.01em}
.dsh-md-trigger-effort{padding:2px 6px;border-radius:5px;background:rgba(109,133,255,.14);color:#9fb0ff;font-size:10px;font-weight:600}
.dsh-md-trigger-chevron{opacity:.5;font-size:9px;margin-left:1px}

.dsh-md-backdrop{position:fixed;inset:0;z-index:2147482999;background:rgba(0,0,0,.28)}
.dsh-md-panel{position:fixed;z-index:2147483000;display:flex;flex-direction:column;width:min(940px,calc(100vw - 32px));height:min(560px,calc(100dvh - 48px));box-sizing:border-box;overflow:hidden;border:1px solid rgba(255,255,255,.09);border-radius:18px;background:#1b1d24;color:#e8e9ef;font-size:13px;box-shadow:0 28px 90px rgba(0,0,0,.62),inset 0 1px 0 rgba(255,255,255,.04)}
.dsh-md-panel:before{content:"";position:absolute;left:0;right:0;top:0;height:2px;background:linear-gradient(90deg,#6d85ff 0%,#9b6dff 45%,#48c9b0 100%);opacity:.85}
.dsh-md-head{display:flex;align-items:center;gap:12px;padding:16px 18px 14px;border-bottom:1px solid rgba(255,255,255,.06)}
.dsh-md-brand{display:flex;align-items:center;gap:9px;font-size:14px;font-weight:700;letter-spacing:.02em}
.dsh-md-brand-icon{display:grid;place-items:center;width:26px;height:26px;border-radius:8px;background:linear-gradient(140deg,#6d85ff,#9b6dff);color:#fff;font-size:14px;box-shadow:0 4px 12px rgba(109,133,255,.35)}
.dsh-md-search{margin-left:auto;width:236px;padding:8px 12px 8px 32px;border:1px solid rgba(255,255,255,.09);border-radius:9px;background:#242732 url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%238a8fa5' stroke-width='2' stroke-linecap='round'><circle cx='11' cy='11' r='7'/><path d='M20 20l-4-4'/></svg>") no-repeat 10px center;color:#e8e9ef;font-size:12px;outline:none;transition:border-color .18s,box-shadow .18s}
.dsh-md-search::placeholder{color:#767b90}
.dsh-md-search:focus{border-color:rgba(109,133,255,.7);box-shadow:0 0 0 3px rgba(109,133,255,.12)}
.dsh-md-close{width:30px;height:30px;border:0;border-radius:8px;background:transparent;color:#8a8fa5;font-size:18px;cursor:pointer;transition:background .15s,color .15s}
.dsh-md-close:hover{background:rgba(255,255,255,.07);color:#e8e9ef}

.dsh-md-body{display:flex;flex:1;min-height:0}
.dsh-md-rail{display:flex;flex-direction:column;gap:4px;width:212px;flex:none;padding:14px 10px;border-right:1px solid rgba(255,255,255,.06);overflow-y:auto;background:rgba(0,0,0,.14)}
.dsh-md-rail-head{display:flex;align-items:center;justify-content:space-between;padding-right:4px}
.dsh-md-rail-label{padding:4px 10px 8px;color:#6f7488;font-size:10px;font-weight:700;letter-spacing:.12em;text-transform:uppercase}
.dsh-md-credit-refresh{width:20px;height:20px;border:0;border-radius:6px;background:transparent;color:#6f7488;font-size:13px;line-height:1;cursor:pointer;transition:background .15s,color .15s}
.dsh-md-credit-refresh:hover{background:rgba(255,255,255,.07);color:#c3cbff}
.dsh-md-claim{display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 8px;margin-left:auto;border:1px solid rgba(72,201,176,.28);border-radius:7px;background:rgba(72,201,176,.1);color:#6dd8bf;font-size:10px;font-weight:600;cursor:pointer;transition:background .15s,border-color .15s,color .15s}
.dsh-md-claim:hover:not(:disabled){background:rgba(72,201,176,.18);border-color:rgba(72,201,176,.5);color:#a2efe0}
.dsh-md-claim:disabled{opacity:.55;cursor:default}
.dsh-md-claim-trigger{margin-left:8px;height:30px;padding:0 10px;font-size:13px}
.dsh-md-claim-notice-trigger{position:fixed;bottom:14px;right:18px;z-index:2147483100;max-width:420px;white-space:normal;background:#1b1d24;padding:8px 12px;border:1px solid rgba(72,201,176,.3);border-radius:8px}
.dsh-md-claim-notice{max-width:236px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#6dd8bf;font-size:10px}
.dsh-md-rail-item{display:flex;align-items:center;gap:9px;position:relative;width:100%;padding:9px 10px;border:0;border-radius:9px;background:transparent;color:#a8adbd;text-align:left;font-size:12px;cursor:pointer;transition:background .15s,color .15s}
.dsh-md-rail-item:hover{background:rgba(255,255,255,.05);color:#e8e9ef}
.dsh-md-rail-item.dsh-md-rail-active{background:linear-gradient(90deg,rgba(109,133,255,.18),rgba(109,133,255,.05));color:#fff;font-weight:600}
.dsh-md-rail-item.dsh-md-rail-active:before{content:"";position:absolute;left:0;top:7px;bottom:7px;width:3px;border-radius:2px;background:#8b9dff}
.dsh-md-dot{width:8px;height:8px;flex:none;border-radius:50%;background:#8b9dff;box-shadow:0 0 0 3px rgba(139,157,255,.12)}
.dsh-md-dot.dsh-md-dot-account{background:#ff9f5a;box-shadow:0 0 0 3px rgba(255,159,90,.14)}
.dsh-md-dot.dsh-md-dot-official{background:#5b8cff;box-shadow:0 0 0 3px rgba(91,140,255,.14)}
.dsh-md-dot.dsh-md-dot-trae{background:#a88bff;box-shadow:0 0 0 3px rgba(168,139,255,.14)}
.dsh-md-dot.dsh-md-dot-kimi{background:#4fd1a5;box-shadow:0 0 0 3px rgba(79,209,165,.14)}
.dsh-md-dot.dsh-md-dot-glm{background:#ff7594;box-shadow:0 0 0 3px rgba(255,117,148,.14)}
.dsh-md-dot.dsh-md-dot-spark{background:#f5c451;box-shadow:0 0 0 3px rgba(245,196,81,.14)}
.dsh-md-rail-count{margin-left:auto;padding:1px 6px;border-radius:6px;background:rgba(255,255,255,.06);color:#8a8fa5;font-size:10px;font-weight:600}
.dsh-md-rail-row{display:flex;align-items:center;gap:4px;border-radius:9px}
.dsh-md-rail-row .dsh-md-rail-item{flex:1;min-width:0}
.dsh-md-rail-claim{flex:none;width:28px;height:28px;border:1px solid rgba(72,201,176,.28);border-radius:7px;background:rgba(72,201,176,.1);color:#6dd8bf;font-size:12px;cursor:pointer;transition:background .15s,border-color .15s}
.dsh-md-rail-claim:hover:not(:disabled){background:rgba(72,201,176,.2);border-color:rgba(72,201,176,.5)}
.dsh-md-rail-claim:disabled{opacity:.5;cursor:default}
.dsh-md-rail-claim-all{margin-left:auto;padding:4px 9px;border:1px solid rgba(72,201,176,.32);border-radius:7px;background:rgba(72,201,176,.12);color:#6dd8bf;font-size:11px;font-weight:600;cursor:pointer;white-space:nowrap}
.dsh-md-rail-claim-all:hover:not(:disabled){background:rgba(72,201,176,.2)}
.dsh-md-rail-claim-all:disabled{opacity:.5;cursor:default}
.dsh-md-rail-meta .dsh-md-rail-count{margin-left:auto}
.dsh-md-rail-item.dsh-md-rail-unavailable{opacity:.48}
.dsh-md-hidden-toggle{display:block;width:calc(100% - 20px);margin:6px 10px 0;padding:6px 8px;border:1px dashed rgba(255,255,255,.12);border-radius:8px;background:transparent;color:#8a8fa5;font-size:10px;cursor:pointer}
.dsh-md-hidden-toggle:hover{border-color:rgba(139,157,255,.42);color:#c3cbff}
.dsh-md-rail-body{display:flex;flex:1;min-width:0;flex-direction:column;gap:2px}
.dsh-md-rail-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dsh-md-rail-meta{display:flex;align-items:center;gap:6px;margin-top:2px}
.dsh-md-credit{display:inline-flex;align-items:center;gap:3px;padding:1px 6px;border-radius:6px;background:rgba(72,201,176,.1);color:#6dd8bf;font-size:10px;font-weight:600;white-space:nowrap;max-width:126px;overflow:hidden;text-overflow:ellipsis}
.dsh-md-credit.dsh-md-credit-wait{background:rgba(255,255,255,.04);color:#6f7488}
.dsh-md-credit.dsh-md-credit-error{background:rgba(255,117,148,.09);color:#ff8fa8}
.dsh-md-credit-label{opacity:.7}
.dsh-md-credit-value{font-variant-numeric:tabular-nums}

.dsh-md-main{display:flex;flex:1;flex-direction:column;min-width:0}
.dsh-md-main-head{display:flex;align-items:center;gap:10px;padding:14px 18px 10px}
.dsh-md-main-title{font-size:13px;font-weight:700}
.dsh-md-main-sub{color:#6f7488;font-size:11px}
.dsh-md-main-sub b{color:#9fb0ff;font-weight:600}
.dsh-md-grid{flex:1;min-height:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(196px,1fr));align-content:start;gap:10px;padding:4px 18px 18px;overflow-y:auto;scrollbar-width:thin;scrollbar-color:#3a3e50 transparent}
.dsh-md-card{position:relative;display:flex;flex-direction:column;gap:6px;min-height:86px;padding:12px 13px;border:1px solid rgba(255,255,255,.06);border-radius:12px;background:linear-gradient(160deg,rgba(255,255,255,.045),rgba(255,255,255,.015));color:#e8e9ef;text-align:left;cursor:pointer;transition:transform .16s,border-color .16s,background .16s,box-shadow .16s}
.dsh-md-card:hover{transform:translateY(-2px);border-color:rgba(139,157,255,.4);background:linear-gradient(160deg,rgba(109,133,255,.14),rgba(109,133,255,.04));box-shadow:0 8px 24px rgba(0,0,0,.28)}
.dsh-md-card.dsh-md-selected{border-color:rgba(139,157,255,.75);background:linear-gradient(160deg,rgba(109,133,255,.22),rgba(155,109,255,.08));box-shadow:inset 0 0 0 1px rgba(139,157,255,.18),0 6px 20px rgba(0,0,0,.25)}
.dsh-md-card-top{display:flex;align-items:center;gap:8px}
.dsh-md-card-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12.5px;font-weight:650}
.dsh-md-card-check{display:grid;place-items:center;width:17px;height:17px;flex:none;border-radius:50%;background:#6d85ff;color:#fff;font-size:10px;box-shadow:0 2px 8px rgba(109,133,255,.5)}
.dsh-md-card-desc{color:#8a8fa5;font-size:11px;line-height:1.45;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:16px}
.dsh-md-card-meta{display:flex;align-items:center;gap:6px;margin-top:auto}
.dsh-md-badge{padding:2px 7px;border-radius:5px;background:rgba(109,133,255,.16);color:#a8b6ff;font-size:10px;font-weight:600}
.dsh-md-effort-tag{padding:2px 7px;border-radius:5px;background:rgba(255,255,255,.07);color:#8a8fa5;font-size:10px}
.dsh-md-empty{grid-column:1/-1;padding:48px 12px;text-align:center;color:#6f7488;font-size:12px}

.dsh-md-foot{display:flex;align-items:center;gap:8px;padding:10px 18px;border-top:1px solid rgba(255,255,255,.06);background:rgba(0,0,0,.12);font-size:11px;color:#8a8fa5}
.dsh-md-effort-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.dsh-md-effort-label{margin-right:2px;color:#6f7488}
.dsh-md-effort-btn{padding:4px 10px;border:1px solid rgba(255,255,255,.09);border-radius:7px;background:rgba(255,255,255,.03);color:#a8adbd;font-size:11px;cursor:pointer;transition:all .15s}
.dsh-md-effort-btn:hover{border-color:rgba(139,157,255,.45);color:#e8e9ef}
.dsh-md-effort-btn.dsh-md-effort-active{border-color:rgba(139,157,255,.6);background:rgba(109,133,255,.18);color:#c3cbff;font-weight:600}
.dsh-md-foot-spacer{flex:1}
.dsh-md-warning{padding:4px 8px;border-radius:6px;background:rgba(255,180,60,.1);color:#ffc46b;font-size:10px}
.dsh-md-retry{padding:4px 10px;border:1px solid rgba(255,255,255,.09);border-radius:7px;background:rgba(255,255,255,.03);color:#a8adbd;font-size:11px;cursor:pointer}
.dsh-md-retry:hover{border-color:rgba(139,157,255,.45);color:#e8e9ef}
@media(max-width:640px){.dsh-md-panel{width:calc(100vw - 16px);height:min(76dvh,560px)}.dsh-md-head{padding:12px}.dsh-md-search{width:140px}.dsh-md-body{flex-direction:column}.dsh-md-rail{width:100%;flex-direction:row;gap:6px;padding:8px;border-right:0;border-bottom:1px solid rgba(255,255,255,.06);overflow-x:auto}.dsh-md-rail-label{display:none}.dsh-md-rail-item{width:auto;flex:none;white-space:nowrap}.dsh-md-grid{grid-template-columns:1fr;padding:8px 12px}.dsh-md-main-head{padding:10px 12px 6px}}
`;

    function rank(item, query) {
      if (!query) return true;
      const q = query.toLowerCase().trim();
      return (item.name || '').toLowerCase().includes(q) || (item.id || '').toLowerCase().includes(q);
    }

    // Each model-catalog group id mapped to the real-time credit source that
    // already serves the installed channel plugins. Unknown groups simply show
    // no badge rather than guessing.
    const CREDIT_PROVIDERS = {
      lobsterai: { provider: 'lobsterai', unit: 'points' },
      qoder: { provider: 'qoder', unit: 'points' },
      qodercn: { provider: 'qodercn', unit: 'points' },
      trae: { provider: 'trae', unit: 'points' },
      loomy: { provider: 'loomy', unit: 'points' },
      raccoon: { provider: 'raccoon', unit: 'points' },
      buddy: { provider: 'buddy', unit: 'points' },
      workbuddy: { provider: 'workbuddy', unit: 'points' },
      // 这三家早就接了 channel-pack 的 credits.balances，但一直没进这张表，
      // 于是明明登录了账号、明明有积分接口，选择器上却一条徽章都不显示。
      codearts: { provider: 'codearts', unit: 'points' },
      minimax: { provider: 'minimax', unit: 'points' },
      zcode: { provider: 'zcode', unit: 'points' },
      gemini: { provider: 'gemini', unit: 'points' },
      cline: { provider: 'cline', unit: 'points' },
      opencode: { provider: 'opencode', unit: 'points' },
      'meoo-web': { route: 'meooweb', unit: 'points' },
    };

    // 实测失效模型：来自 ~/.dsh/channel-pack/token-ledger.json 的请求/错误统计（截至 2026-12-07）。
    // 只列错误率 >= 50% 的条目；偶发错误（如 1131 请求 8 错误的 workbuddy/deepseek-v4.1-flash）不算。
    // 若某模型恢复可用，删掉对应行即可让它重新出现在选择器里。
    const BLOCKED_MODELS = new Set([
      'codearts/deepseek-v4.1-flash',   // 2 请求 / 2 错误 (100%)
      'loomy/deepseek-v4.1-flash-1017', // 5 请求 / 3 错误 (60%)
      'workbuddy/gpt-6-astra',          // 1 请求 / 1 错误 (100%)
      'lobsterai/deepseek-flash',       // 1 请求 / 1 错误 (100%)
      'minimax/MiniMax-M4',             // 1 请求 / 1 错误 (100%)
      'loomy/auto',                     // 1 请求 / 1 错误 (100%)
      'qodercn/auto',                   // 1 请求 / 1 错误 (100%)
      'zcode/GLM-5.3',                  // 1 请求 / 1 错误 (100%)
      // 已知很快 402 的高消耗型号：Pro / Astra / 高价 flash，实测会迅速打光额度。
      'trae/DeepSeek-V4-Pro',
      'buddy/deepseek-v4-pro',
      'loomy/Hy4-Flash',
    ]);

    function isBlockedModel(groupId, model) {
      if (!model) return false;
      return BLOCKED_MODELS.has(groupId + '/' + model.id) || BLOCKED_MODELS.has(groupId + '/' + model.name);
    }

    const apiBase = (() => {
      try { return new URL('api/get-it-for-free', document.baseURI).pathname; }
      catch { return '/api/get-it-for-free'; }
    })();

    function requestJson(url, options, timeoutMs) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      return fetch(url, { ...options, credentials: 'same-origin', signal: controller.signal })
        .then(response => {
          if (!response.ok) throw new Error('http-' + response.status);
          return response.text();
        })
        .then(text => {
          try { return text ? JSON.parse(text) : {}; }
          catch { throw new Error('bad-response'); }
        })
        .finally(() => clearTimeout(timer));
    }

    function unwrap(value) {
      let current = value;
      for (let i = 0; i < 6 && current && typeof current === 'object'; i++) {
        if (current.ok === false) throw new Error(current.error?.message || current.error?.code || 'rpc-failed');
        // channel-pack's HTTP reply() uses {type:'server-response', result}, while
        // the in-process rpc bridge uses {reply}. Handle both plus {ok:true,value}.
        if (current.type === 'server-response' && 'result' in current) { current = current.result; continue; }
        if ('reply' in current && current.reply && typeof current.reply === 'object') { current = current.reply; continue; }
        if (current.ok === true && 'value' in current) { current = current.value; continue; }
        break;
      }
      return current;
    }

    async function channelRpc(method, payload, timeoutMs) {
      const body = JSON.stringify({
        type: 'client-request',
        rpcId: 'hms-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8),
        method: 'channel-pack',
        payload: { method, payload },
      });
      let bodyText;
      try {
        bodyText = await requestJson('/api/channel-pack', {
          method: 'POST', headers: { 'content-type': 'application/json' }, body,
        }, timeoutMs);
      } catch (error) {
        // DSH may mount under a path prefix; use the page base as a fallback.
        bodyText = await requestJson(apiBase + '/rpc', {
          method: 'POST', headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ method, payload }),
        }, timeoutMs);
      }
      return unwrap(bodyText);
    }

    function creditTotal(accounts) {
      let sum = 0;
      let known = false;
      for (const row of Array.isArray(accounts) ? accounts : []) {
        const total = row?.balance?.total;
        if (Number.isFinite(total)) { sum += total; known = true; }
      }
      return known ? sum : null;
    }

    function formatCredit(value, unit) {
      if (value === null || !Number.isFinite(value)) return null;
      const zh = String(navigator.language || '').toLowerCase().startsWith('zh');
      let digits = Math.abs(value) >= 100 ? 0 : 2;
      if (unit === 'points') digits = Math.abs(value) >= 100 ? 0 : 2;
      let text;
      try {
        text = value.toLocaleString(zh ? 'zh-CN' : 'en-US',
          { minimumFractionDigits: digits, maximumFractionDigits: digits });
      } catch { text = value.toFixed(digits); }
      return text;
    }

    // 一次积分探测的结果三态化：
    //   ready —— 有账号：值和（或）原因都拿到了，徽章照常显示。
    //   empty —— 上游明确回了 0 个账号。这不是「查询失败」，而是这个平台根本没登录，
    //            它名下的模型一条也调不通，选择器里应当按「不可用」处理。
    //   error —— 网络/上游异常，账号状态未知，绝不能因此把平台判死。
    // 旧实现只有「有值 / 没值」两态，于是空账号平台会永远挂着一个转圈的省略号，
    // 而真正的失败又和「还没查到」长得一模一样。
    function classifyCredit(accounts, error) {
      const rows = Array.isArray(accounts) ? accounts : null;
      if (error) {
        const message = String(error?.message || error);
        if (/unsupported|bad-request|no.?account|not.?found/i.test(message)) return { status: 'empty', value: null, message };
        return { status: 'error', value: null, message };
      }
      if (rows === null) return { status: 'error', value: null, message: 'bad-response' };
      if (rows.length === 0) return { status: 'empty', value: null, message: null };
      const value = creditTotal(rows);
      // 账号在、但上游没给数字（比如 CodeArts 的 token 计费账号）：
      // 平台可用，只是没有「积分」这个概念，徽章显示占位符而不是把平台藏起来。
      const firstError = rows.map(row => row?.error).find(text => typeof text === 'string' && text !== '') || null;
      return { status: 'ready', value, message: firstError };
    }

    function useCredits(props) {
      const { groups, accountUi, accountRefresh } = props;
      const [snapshot, setSnapshot] = useState({});
      const [accountTick, setAccountTick] = useState(0);
      const inflight = useRef(new Set());

      const load = useCallback(async (list, force) => {
        const entries = await Promise.all(list.map(async group => {
          const id = group.id;
          const source = CREDIT_PROVIDERS[id];
          if (!source) return null;
          if (inflight.current.has(id)) return null;
          if (!force) {
            const cached = snapshot[id];
            if (cached && Date.now() - cached.time < 90_000) return null;
          }
          inflight.current.add(id);
          try {
            let data;
            if (source.route === 'meooweb') {
              data = await requestJson(apiBase + '/meooweb/credits', {}, 90_000);
            } else {
              data = await channelRpc('credits.balances', { provider: source.provider }, 90_000);
            }
            const verdict = classifyCredit(data?.accounts, null);
            return { id, ...verdict, accounts: Array.isArray(data?.accounts) ? data.accounts.length : 0, time: Date.now() };
          } catch (error) {
            const verdict = classifyCredit(null, error);
            return { id, ...verdict, accounts: -1, time: Date.now() };
          } finally {
            inflight.current.delete(id);
          }
        }));
        const settled = entries.filter(Boolean);
        if (settled.length) {
          setSnapshot(previous => {
            const next = { ...previous };
            for (const row of settled) next[row.id] = row;
            return next;
          });
        }
      }, [snapshot]);

      const refresh = useCallback(async () => {
        accountRefresh?.();
        setAccountTick(tick => tick + 1);
        await load(groups, true);
      }, [groups, accountRefresh, load]);

      useEffect(() => {
        void load(groups, false);
      }, [groups, load]);

      useEffect(() => {
        if (accountTick === 0) return;
        const timer = setInterval(() => setAccountTick(tick => tick + 1), 90_000);
        return () => clearInterval(timer);
      }, [accountTick]);

      const deepseek = accountUi?.getSnapshot?.()?.details?.balance;
      const deepseekValue = deepseek?.status === 'ready'
        ? (Array.isArray(deepseek.value) ? deepseek.value.reduce((sum, w) => {
            const amount = Number(w?.balance);
            return Number.isFinite(amount) ? sum + amount : sum;
          }, 0) : null)
        : null;
      return { snapshot, deepseekValue, deepseekStatus: deepseek?.status, deepseekMessage: deepseek?.message || deepseek?.error || '', refresh };
    }

    const CLAIM_PROVIDERS = ['codearts', 'buddy', 'lobsterai', 'qodercn', 'trae', 'loomy', 'raccoon', 'minimax', 'zcode'];

    function formatClaimNotice(value, t) {
      const summary = value?.summary ?? value ?? {};
      const claimed = Number(summary.claimed ?? 0);
      const credit = Number(summary.totalCredit ?? 0);
      const results = Array.isArray(value?.results) ? value.results : [];
      const failed = results.filter(row => row?.outcome?.kind === 'failed');
      const ineligible = results.filter(row => row?.outcome?.kind === 'ineligible');
      const parts = [];
      if (claimed > 0) parts.push(t('claim.result', { count: String(claimed), credit: String(credit) }));
      if (ineligible.length > 0) parts.push(t('claim.ineligible', { count: String(ineligible.length) }));
      if (failed.length > 0) {
        const reasons = failed.map(row => row?.outcome?.message).filter(Boolean).join('；');
        parts.push(t('claim.fail', { message: reasons || String(failed.length) }));
      }
      return parts.length > 0 ? parts.join('；') : t('claim.none', {});
    }

    function creditBadge(groupId, credits, t) {
      // Only platforms with a known credit source get a badge; others would
      // otherwise show a permanent "…" that looks like a stuck request.
      const known = groupId === 'deepseek-account' || groupId === 'deepseek-official' || CREDIT_PROVIDERS[groupId];
      if (!known) return null;
      let value = null;
      let status = null;
      let message = '';
      let label = t('credit.balance', {});
      if (groupId === 'deepseek-account' || groupId === 'deepseek-official') {
        value = credits.deepseekValue;
        status = credits.deepseekStatus;
        message = credits.deepseekMessage || '';
      } else {
        const row = credits.snapshot[groupId];
        value = row?.value ?? null;
        status = row?.status ?? null;
        message = row?.message || '';
        label = t('credit.points', {});
      }
      let className = 'dsh-md-credit';
      let text;
      let title = label;
      if (value !== null && value !== undefined && Number.isFinite(value)) {
        text = formatCredit(value, 'points');
        if (message) title += ': ' + message;
      } else if (status === 'error' || status === 'failed') {
        // 真正查失败：保留红色徽章和原因，绝不把自己伪装成「余额为零」。
        className += ' dsh-md-credit-error';
        text = '—';
        title += ': ' + (message || t('credit.partial', {}));
      } else if (status === 'empty') {
        // 明确没账号：平台不可用，但原因与普通网络失败不同。
        className += ' dsh-md-credit-error';
        text = '—';
        title += ': ' + (message || t('credit.noAccount', {}));
      } else if (status === 'ready') {
        // 有账号但上游没给数字（例如按 token 计费的账号）。
        className += ' dsh-md-credit-wait';
        text = '—';
        title += ': ' + (message || t('credit.partial', {}));
      } else {
        className += ' dsh-md-credit-wait';
        text = '…';
      }
      return h('span', { className, title },
        h('span', { className: 'dsh-md-credit-label' }, label),
        h('span', { className: 'dsh-md-credit-value' }, text),
      );
    }

    function HorizontalModelSelector(props) {
      const { directory, load, select, resolveText, locked } = props;
      const t = props.t || ((key, vars) => {
        const text = String(key);
        return vars ? text.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? '')) : text;
      });
      const [open, setOpen] = useState(false);
      const [query, setQuery] = useState('');
      const [provider, setProvider] = useState(null);
      const [showUnavailable, setShowUnavailable] = useState(false);
      const [claimState, setClaimState] = useState({ busy: false, notice: '' });
      const [claimBusy, setClaimBusy] = useState({});
      const [anchor, setAnchor] = useState(null);
      const { accountUi, accountRefresh } = props;
      const triggerRef = useRef(null);
      const panelRef = useRef(null);
      const state = useSyncExternalStore(
        useCallback(cb => directory.subscribe(cb), [directory]),
        useCallback(() => directory.getSnapshot(), [directory]),
      );

      useEffect(() => { load(); }, [load]);

      // 原始分组先留给 useCredits，让积分探测覆盖所有平台；
      // 真正渲染的 groups 再根据探测结果把「没登录账号」的平台收起来。
      const rawGroups = useMemo(() => {
        const list = [...(state.groups || [])]
          .filter(group => group && Array.isArray(group.models) && group.models.length > 0)
          .map(group => ({ ...group, models: group.models.filter(model => !isBlockedModel(group.id, model)) }))
          .filter(group => group.models.length > 0);
        const rankGroup = g => g.id === 'deepseek-account' ? 0 : g.id === 'deepseek-official' ? 1 : 2;
        list.sort((a, b) => rankGroup(a) - rankGroup(b));
        return list.filter(group => group.models.some(model => rank(model, query)))
          .map(group => ({ ...group, models: group.models.filter(model => rank(model, query)) }));
      }, [state.groups, query]);

      const credits = useCredits({ groups: rawGroups, accountUi, accountRefresh });

      const CLAIM_ALIAS = { qoder: 'qodercn' };
      const claimProviderFor = groupId => {
        const provider = CLAIM_ALIAS[groupId] || groupId;
        return CLAIM_PROVIDERS.indexOf(provider) >= 0 ? provider : null;
      };
      const runClaim = useCallback(async provider => {
        setClaimBusy(prev => ({ ...prev, [provider]: true }));
        let notice;
        try {
          const value = await channelRpc('credits.claimAll', { provider }, 180_000);
          notice = provider + ': ' + formatClaimNotice(value, t);
        } catch (error) {
          notice = provider + ': ' + t('claim.fail', { message: error?.message || String(error) });
        }
        setClaimBusy(prev => ({ ...prev, [provider]: false }));
        setClaimState({ busy: false, notice });
        void credits.refresh();
      }, [credits.refresh, t]);

      const claimOne = useCallback(provider => {
        if (!provider || claimBusy[provider]) return;
        void runClaim(provider);
      }, [claimBusy, runClaim]);

      const claimAll = useCallback(async () => {
        if (claimState.busy) return;
        setClaimState({ busy: true, notice: '' });
        const parts = [];
        for (const provider of CLAIM_PROVIDERS) {
          setClaimBusy(prev => ({ ...prev, [provider]: true }));
          try {
            const value = await channelRpc('credits.claimAll', { provider }, 180_000);
            parts.push(provider + ': ' + formatClaimNotice(value, t));
          } catch (error) {
            // 单个渠道失败（未登录 / 不支持 / 上游异常）不中断其余渠道。
            parts.push(provider + ': ' + t('claim.fail', { message: error?.message || String(error) }));
          }
          setClaimBusy(prev => ({ ...prev, [provider]: false }));
        }
        setClaimState({ busy: false, notice: parts.join('；') });
        void credits.refresh();
      }, [claimState.busy, credits.refresh, t]);

      const unavailable = useMemo(() => rawGroups.filter(group => {
        if (!CREDIT_PROVIDERS[group.id]) return false;
        return credits.snapshot[group.id]?.status === 'empty';
      }), [rawGroups, credits.snapshot]);
      const hiddenCount = unavailable.length;
      const groups = showUnavailable ? rawGroups : rawGroups.filter(group => !unavailable.some(item => item.id === group.id));
      const active = groups.find(g => g.id === provider) || groups[0];
      useEffect(() => {
        if (provider && !groups.some(g => g.id === provider)) setProvider(null);
      }, [provider, groups]);
      const allModels = groups.flatMap(g => g.models.map(m => ({ group: g, model: m })));
      const current = state.current;
      const currentChoice = current
        ? allModels.find(({ group, model }) => group.id === current.provider && model.id === current.model)
        : undefined;
      const currentReasoning = currentChoice?.model.reasoning;
      const effectiveEffort = current?.reasoningEffort ?? currentReasoning?.defaultEffort;
      const effortChoices = currentReasoning
        ? [
            ...(currentReasoning.defaultEffort === undefined ? [{ key: 'provider-default', effort: undefined, name: t('effort.providerDefault', {}) }] : []),
            ...(currentReasoning.efforts || []).map(e => ({ key: 'effort:' + e.id, effort: e.id, name: e.name })),
          ]
        : [];
      const effortLabel = effectiveEffort
        ? (effortChoices.find(e => e.effort === effectiveEffort)?.name || effectiveEffort)
        : (currentReasoning ? t('effort.providerDefault', {}) : (state.retainedEffort || ''));
      const label = currentChoice?.model.name || current?.model || t('trigger.fallback', {});

      const dismiss = useCallback(() => {
        setOpen(false);
        triggerRef.current?.focus();
      }, []);
      useEffect(() => {
        if (!open) return;
        const onPointer = ev => {
          if (panelRef.current?.contains(ev.target) || triggerRef.current?.contains(ev.target) || ev.target.closest?.('.dsh-md-backdrop')) return;
          dismiss();
        };
        const onKey = ev => { if (ev.key === 'Escape') dismiss(); };
        document.addEventListener('pointerdown', onPointer, true);
        document.addEventListener('keydown', onKey, true);
        return () => {
          document.removeEventListener('pointerdown', onPointer, true);
          document.removeEventListener('keydown', onKey, true);
        };
      }, [open, dismiss]);

      const openPanel = useCallback(() => {
        if (locked || open) return;
        if (state.current?.provider && groups.some(g => g.id === state.current.provider)) {
          setProvider(state.current.provider);
        } else if (!provider) {
          setProvider(null);
        }
        const rect = triggerRef.current?.getBoundingClientRect();
        if (rect) setAnchor({
          left: Math.max(12, Math.min(rect.left - 80, window.innerWidth - Math.min(940, window.innerWidth - 32) - 12)),
          top: Math.max(12, rect.top - Math.min(window.innerHeight * 0.7, 560) - 10),
        });
        setOpen(true);
      }, [locked, open, state.current?.provider, groups]);

      const dotClass = id => {
        if (id === 'deepseek-account') return 'dsh-md-dot-account';
        if (id === 'deepseek-official') return 'dsh-md-dot-official';
        if (/trae|doubao|byte/i.test(id)) return 'dsh-md-dot-trae';
        if (/kimi|moonshot/i.test(id)) return 'dsh-md-dot-kimi';
        if (/glm|zhipu|bigmodel/i.test(id)) return 'dsh-md-dot-glm';
        if (/spark|讯飞|xf/i.test(id)) return 'dsh-md-dot-spark';
        return '';
      };

      const choose = useCallback((providerId, modelId) => {
        const next = { provider: providerId, model: modelId };
        if (effectiveEffort) next.reasoningEffort = effectiveEffort;
        setOpen(false);
        select(next);
      }, [select, effectiveEffort]);

      let overlay = null;
      if (open && typeof document !== 'undefined') {
        overlay = createPortal(
          h(React.Fragment, null,
            h('div', { className: 'dsh-md-backdrop', onClick: dismiss }),
            h('div', {
              ref: panelRef,
              className: 'dsh-md-panel',
              style: anchor ? { left: anchor.left, top: anchor.top } : undefined,
              role: 'dialog',
              'aria-label': t('menu.model', {}),
            },
              h('div', { className: 'dsh-md-head' },
                h('div', { className: 'dsh-md-brand' },
                  h('span', { className: 'dsh-md-brand-icon' }, '◈'),
                  h('span', null, t('menu.model', {})),
                ),
                h('input', {
                  className: 'dsh-md-search',
                  placeholder: t('search.placeholder', {}),
                  value: query,
                  autoFocus: true,
                  onChange: ev => setQuery(ev.target.value),
                }),
                h('button', { className: 'dsh-md-close', onClick: dismiss, 'aria-label': 'Close' }, '×'),
              ),
              h('div', { className: 'dsh-md-body' },
                h('div', { className: 'dsh-md-rail' },
                  h('div', { className: 'dsh-md-rail-head' },
                    h('div', { className: 'dsh-md-rail-label' }, t('platforms', {})),
                    h('button', {
                      type: 'button',
                      className: 'dsh-md-rail-claim-all',
                      title: t('claim.idle', {}),
                      disabled: claimState.busy,
                      onClick: claimAll,
                    }, claimState.busy ? '⏳' : t('claim.button', {})),
                    h('button', {
                      type: 'button',
                      className: 'dsh-md-credit-refresh',
                      title: t('credit.refresh', {}),
                      'aria-label': t('credit.refresh', {}),
                      onClick: credits.refresh,
                    }, '↻'),
                  ),
                  groups.map(g => {
                    const badge = creditBadge(g.id, credits, t);
                    const unavailablePlatform = unavailable.some(item => item.id === g.id);
                    const claimProvider = claimProviderFor(g.id);
                    return h('div', {
                      key: g.id,
                      className: 'dsh-md-rail-row' + (active && g.id === active.id ? ' dsh-md-rail-row-active' : '') + (unavailablePlatform ? ' dsh-md-rail-unavailable' : ''),
                    },
                      h('button', {
                        type: 'button',
                        className: 'dsh-md-rail-item' + (active && g.id === active.id ? ' dsh-md-rail-active' : ''),
                        title: unavailablePlatform ? t('platform.unavailable', {}) : undefined,
                        onClick: () => setProvider(g.id),
                      },
                        h('span', { className: 'dsh-md-dot ' + dotClass(g.id) }),
                        h('span', { className: 'dsh-md-rail-body' },
                          h('span', { className: 'dsh-md-rail-name' }, resolveText(g.name) || g.id),
                          h('span', { className: 'dsh-md-rail-meta' },
                            h('span', { className: 'dsh-md-rail-count' }, String(g.models.length)),
                            badge,
                          ),
                        ),
                      ),
                      claimProvider ? h('button', {
                        type: 'button',
                        className: 'dsh-md-rail-claim',
                        title: t('claim.one', { name: resolveText(g.name) || g.id }),
                        disabled: !!claimBusy[claimProvider],
                        onClick: event => { event.stopPropagation(); claimOne(claimProvider); },
                      }, claimBusy[claimProvider] ? '⏳' : '⚡') : null,
                    );
                  }),
                  hiddenCount > 0 ? h('button', {
                    key: '__hidden-toggle',
                    type: 'button',
                    className: 'dsh-md-hidden-toggle',
                    onClick: () => setShowUnavailable(value => !value),
                  }, showUnavailable ? t('hidden.hide', {}) : t('hidden.count', { count: hiddenCount })) : null,
                ),
                h('div', { className: 'dsh-md-main' },
                  h('div', { className: 'dsh-md-main-head' },
                    h('span', { className: 'dsh-md-main-title' }, active ? (resolveText(active.name) || active.id) : ''),
                    h('span', { className: 'dsh-md-main-sub' }, active ? active.models.length + ' ' + t('models', {}) : ''),
                  ),
                  h('div', { className: 'dsh-md-grid' },
                    active ? active.models.map(model => {
                      const selected = current?.provider === active.id && current?.model === model.id;
                      return h('button', {
                        key: model.id,
                        type: 'button',
                        role: 'menuitemradio',
                        'aria-checked': selected,
                        className: 'dsh-md-card' + (selected ? ' dsh-md-selected' : ''),
                        onClick: () => choose(active.id, model.id),
                      },
                        h('div', { className: 'dsh-md-card-top' },
                          h('span', { className: 'dsh-md-card-name', title: model.name }, resolveText(model.name) || model.name),
                          selected ? h('span', { className: 'dsh-md-card-check' }, '✓') : null,
                        ),
                        h('div', { className: 'dsh-md-card-desc', title: model.description || '' }, model.description || resolveText(model.name) || model.name),
                        h('div', { className: 'dsh-md-card-meta' },
                          model.badge ? h('span', { className: 'dsh-md-badge' }, resolveText(model.badge.text) || model.badge.text) : null,
                          model.reasoning ? h('span', { className: 'dsh-md-effort-tag' }, '推理') : null,
                        ),
                      );
                    }) : h('div', { className: 'dsh-md-empty' }, t('search.empty', {})),
                  ),
                ),
              ),
              h('div', { className: 'dsh-md-foot' },
                effortChoices.length > 0 ? h('div', { className: 'dsh-md-effort-row' },
                  h('span', { className: 'dsh-md-effort-label' }, '推理等级'),
                  effortChoices.map(e => h('button', {
                    key: e.key,
                    type: 'button',
                    className: 'dsh-md-effort-btn' + (e.effort === effectiveEffort ? ' dsh-md-effort-active' : ''),
                    onClick: () => current && select({ ...current, ...(e.effort === undefined ? { reasoningEffort: undefined } : { reasoningEffort: e.effort }) }),
                  }, e.name)),
                ) : null,
                h('span', { className: 'dsh-md-foot-spacer' }),
                state.status === 'loading' ? h('span', null, t('status.loading', {})) : null,
                (state.failures || []).map(f => h('span', { key: f.id || f.name, className: 'dsh-md-warning' }, t('warning.groupLoad', { name: f.name || f.id, message: f.message || '' }))),
                h('button', { className: 'dsh-md-retry', onClick: load }, t('action.reload', {})),
              ),
            ),
          ),
          document.body,
        );
      }

      return h(React.Fragment, null,
        h('button', {
          ref: triggerRef,
          type: 'button',
          className: 'dsh-md-trigger',
          disabled: locked,
          'aria-haspopup': 'dialog',
          'aria-expanded': open,
          'aria-label': label,
          title: label,
          onClick: openPanel,
        },
          effortLabel ? h('span', { className: 'dsh-md-trigger-effort' }, effortLabel) : null,
          h('span', { className: 'dsh-md-trigger-label' }, label),
          h('span', { className: 'dsh-md-trigger-chevron' }, open ? '▲' : '▼'),
        ),
        claimState.notice ? h('span', { className: 'dsh-md-claim-notice dsh-md-claim-notice-trigger', title: claimState.notice }, claimState.notice.slice(0, 18)) : null,
        overlay,
      );
    }

    return {
      inject: ['slots', 'modelDirectories', 'locale', 'accountUi'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register('modelDeck', dictionaries), 'model-deck: dictionaries');
        ctx.effect(() => {
          const tag = document.createElement('style');
          tag.dataset.plugin = 'dsh-model-deck-ui';
          tag.dataset.pluginCss = 'dsh-model-deck-ui/main';
          tag.textContent = CSS;
          document.head.appendChild(tag);
          return () => { tag.remove(); };
        }, 'model-deck: stylesheet');
        ctx.slots.inject('conversation.input.model', () => {
          const scope = ctx.modelDirectories;
          if (!scope || typeof scope.directoryFor !== 'function') return;
          return ctx.slots.register({
            name: 'conversation.input.model',
            id: 'model-deck',
            locale: 'modelDeck',
            priority: -1,
            inject: sessionId => {
              const directory = scope.directoryFor(sessionId);
              return {
                available: true,
                directory: directory.store,
                load: () => { directory.load().catch(() => {}); },
                resolveText: text => ctx.locale?.resolveText ? ctx.locale.resolveText(text) : text,
                select: selection => directory.select(selection),
                accountUi: ctx.accountUi,
                accountRefresh: () => ctx.emit('account-ui/refresh'),
              };
            },
          }, HorizontalModelSelector);
        });
      },
    };
  },
});
