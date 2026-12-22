/**
 * @fileoverview Frontend bridge for Antigravity sidecars.
 *
 * This script is meant to be injected into the sidecar's Web UI (iframe/webview).
 * It establishes the `window.sidecar` global object, allowing the frontend
 * to securely communicate with the Node.js backend (index.mjs) and
 * interact with the Antigravity Agent API.
 */

(function() {
  // Extract configuration from host-injected bootstrap globals (for example,
  // inside a SafeContentFrame blob: document where window.location.search is
  // empty) before falling back to URL query parameters.
  const config = (function() {
    const injected =
      typeof window.__ANTIGRAVITY_SIDECAR_CONFIG__ === 'object' &&
      window.__ANTIGRAVITY_SIDECAR_CONFIG__ !== null
        ? window.__ANTIGRAVITY_SIDECAR_CONFIG__
        : null;
    const rawSearch =
      typeof window.__ANTIGRAVITY_SIDECAR_SEARCH__ === 'string' &&
      window.__ANTIGRAVITY_SIDECAR_SEARCH__
        ? window.__ANTIGRAVITY_SIDECAR_SEARCH__
        : window.location.search || '';
    const search =
      rawSearch && !rawSearch.startsWith('?') ? `?${rawSearch}` : rawSearch;
    const params = new URLSearchParams(search);
    const token =
      (injected && typeof injected.token === 'string'
        ? injected.token
        : null) ?? params.get('token');
    const conversationId =
      (injected && typeof injected.conversationId === 'string'
        ? injected.conversationId
        : null) ?? params.get('conversationId');
    const isRemoteHost = Boolean(injected && injected.remoteHost === true);
    return { token, conversationId, isRemoteHost };
  })();

  const { token, conversationId, isRemoteHost } = config;

  // The active workspace folders are pushed by the host via `workspace-change`
  // messages (on iframe load and whenever the selection changes) rather than
  // baked into the URL, so they can change without reloading the iframe.
  let currentWorkspaceUris = [];
  let hasInitialWorkspace = false;
  const workspaceListeners = new Set();
  let resolveInitialWorkspace;
  const initialWorkspacePromise = new Promise((resolve) => {
    resolveInitialWorkspace = resolve;
  });

  function areUriArraysEqual(a, b) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) return false;
    }
    return true;
  }

  function notifyWorkspaceListener(listener) {
    try {
      listener([...currentWorkspaceUris]);
    } catch (err) {
      console.error('workspace-change listener failed:', err);
    }
  }

  // Listeners for `artifact-comment-removed`, which the host posts when a
  // pending comment this sidecar added with an `id` leaves the composer
  // (deleted from the composer, sent, or removed via `removeArtifactComment`).
  const artifactCommentRemovedListeners = new Set();

  // Listen for events sent by the parent window.
  // - `theme-change`: the host theme changed; apply the new CSS variables
  //   (colors, fonts) to the iframe's root element to keep the UI in sync.
  // - `workspace-change`: the active workspace changed; record it and notify
  //   subscribers.
  // - `artifact-comment-removed`: a pending comment this sidecar added with an
  //   `id` left the composer (deleted, sent, or removed via
  //   `removeArtifactComment`); notify subscribers with the `id`.
  window.addEventListener('message', (event) => {
    if (event.data?.type === 'theme-change') {
      const vars = event.data.payload.cssVariables;
      for (const [key, value] of Object.entries(vars)) {
        document.documentElement.style.setProperty(key, value);
      }
    } else if (event.data?.type === 'workspace-change') {
      const payload = event.data.payload ?? {};
      const nextWorkspaceUris = Array.isArray(payload.workspaceUris)
        ? [...payload.workspaceUris]
        : [];
      const isFirstPush = !hasInitialWorkspace;
      const hasChanged =
        isFirstPush ||
        !areUriArraysEqual(currentWorkspaceUris, nextWorkspaceUris);
      currentWorkspaceUris = nextWorkspaceUris;
      hasInitialWorkspace = true;
      resolveInitialWorkspace();
      if (hasChanged) {
        for (const listener of workspaceListeners) {
          notifyWorkspaceListener(listener);
        }
      }
    } else if (
      event.data?.type === 'artifact-comment-removed' &&
      event.source === window.parent
    ) {
      const id = event.data.payload?.id;
      if (typeof id !== 'string') return;
      for (const listener of [...artifactCommentRemovedListeners]) {
        try {
          listener(id);
        } catch (err) {
          console.error('artifact-comment-removed listener failed:', err);
        }
      }
    }
  });

  // Apply theme-aware styles to the body element.
  // This ensures the iframe body matches the host's background, foreground,
  // and font family, preventing jarring white flashes on load. The tokens come
  // from the `theme-change` payload above; the literal fallbacks only apply
  // when the page is opened outside the host (e.g. directly in a browser).
  const applyBodyStyles = () => {
    if (document.body) {
      document.body.style.margin = '0';
      document.body.style.padding = '0';
      document.body.style.background = 'var(--background, #fafafa)';
      document.body.style.color = 'var(--foreground, #333)';
      document.body.style.fontFamily =
        '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyBodyStyles);
  } else {
    applyBodyStyles();
  }

  // Retry failed same-origin stylesheet loads in place so hosted frames that
  // stay cached across view switches recover from transient network drops.
  const STYLESHEET_RETRY_PROTOCOLS = new Set(['http:', 'https:', 'plugin:']);
  const LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);
  if (
    typeof document.querySelectorAll === 'function' &&
    typeof document.addEventListener === 'function' &&
    typeof window.addEventListener === 'function' &&
    typeof URL === 'function' &&
    typeof WeakMap === 'function' &&
    window.location &&
    STYLESHEET_RETRY_PROTOCOLS.has(window.location.protocol) &&
    (window.location.protocol === 'plugin:'
      ? Boolean(window.location.host)
      : window.location.origin !== 'null')
  ) {
    const STYLESHEET_RETRY_DELAYS_MS = [500, 1500, 3000];
    const STYLESHEET_RETRY_PARAM = '_sidecar_retry';
    const stylesheetRetryAttempts = new WeakMap();
    const pendingStylesheetRetries = new WeakMap();

    const isSameOriginUrl = (parsed) => {
      if (parsed.protocol !== window.location.protocol) {
        return false;
      }
      if (window.location.origin !== 'null' && parsed.origin !== 'null') {
        return parsed.origin === window.location.origin;
      }
      return (
        window.location.protocol === 'plugin:' &&
        Boolean(window.location.host) &&
        parsed.host === window.location.host
      );
    };

    const isLinkElement = (node) =>
      Boolean(node && node.nodeType === 1 && node.tagName === 'LINK');

    const parseSameOriginStylesheetUrl = (link) => {
      if (
        !isLinkElement(link) ||
        link.disabled ||
        typeof link.rel !== 'string' ||
        link.rel.trim().toLowerCase() !== 'stylesheet'
      ) {
        return null;
      }
      const rawHref = link.getAttribute('href');
      if (!rawHref) {
        return null;
      }
      try {
        const baseUrl =
          typeof document.baseURI === 'string' && document.baseURI
            ? document.baseURI
            : window.location.href;
        const parsed = new URL(rawHref, baseUrl);
        return isSameOriginUrl(parsed) ? parsed : null;
      } catch {
        return null;
      }
    };

    const canonicalStylesheetKey = (url) => {
      const canonical = new URL(url.href);
      canonical.searchParams.delete(STYLESHEET_RETRY_PARAM);
      return canonical.href;
    };

    const isStylesheetLoaded = (link) => {
      try {
        if (link.sheet) {
          void link.sheet.cssRules;
          return true;
        }
      } catch {
        return false;
      }
      return false;
    };

    const isAlwaysLocalOrigin = () =>
      window.location.protocol === 'plugin:' ||
      LOOPBACK_HOSTS.has(window.location.hostname);

    const cancelPendingRetry = (link) => {
      if (!isLinkElement(link)) {
        return;
      }
      const pending = pendingStylesheetRetries.get(link);
      if (pending) {
        pendingStylesheetRetries.delete(link);
        pending.cancel();
      }
    };

    const retryStylesheet = (link) => {
      const parsed = parseSameOriginStylesheetUrl(link);
      if (!parsed) {
        cancelPendingRetry(link);
        return;
      }
      const key = canonicalStylesheetKey(parsed);
      const existing = pendingStylesheetRetries.get(link);
      if (existing && existing.key === key) {
        return;
      }
      cancelPendingRetry(link);
      const prev = stylesheetRetryAttempts.get(link);
      const attempt = prev && prev.key === key ? prev.attempt + 1 : 1;
      if (attempt > STYLESHEET_RETRY_DELAYS_MS.length) {
        return;
      }

      let entry;
      const replaceLink = () => {
        if (pendingStylesheetRetries.get(link) !== entry) {
          return;
        }
        pendingStylesheetRetries.delete(link);
        if (!link.isConnected) {
          return;
        }
        const current = parseSameOriginStylesheetUrl(link);
        if (!current || canonicalStylesheetKey(current) !== key) {
          return;
        }
        const nextUrl = new URL(key);
        nextUrl.searchParams.set(STYLESHEET_RETRY_PARAM, String(attempt));
        const next = link.cloneNode(false);
        next.setAttribute('href', nextUrl.href);
        if (link.nonce) {
          next.nonce = link.nonce;
        }
        stylesheetRetryAttempts.set(next, { key, attempt });
        link.replaceWith(next);
      };

      if (
        typeof navigator !== 'undefined' &&
        navigator.onLine === false &&
        !isAlwaysLocalOrigin()
      ) {
        window.addEventListener('online', replaceLink, { once: true });
        entry = {
          key,
          cancel: () => window.removeEventListener('online', replaceLink),
        };
      } else {
        const timerId = setTimeout(
          replaceLink,
          STYLESHEET_RETRY_DELAYS_MS[attempt - 1],
        );
        entry = { key, cancel: () => clearTimeout(timerId) };
      }
      pendingStylesheetRetries.set(link, entry);
    };

    const preExistingLinks = Array.from(document.querySelectorAll('link[href]'));
    document.addEventListener(
      'error',
      (event) => {
        retryStylesheet(event.target);
      },
      true,
    );
    document.addEventListener(
      'load',
      (event) => {
        if (isLinkElement(event.target)) {
          cancelPendingRetry(event.target);
          stylesheetRetryAttempts.delete(event.target);
        }
      },
      true,
    );

    // Stylesheets parsed before preload.js ran could have errored prior to the
    // capture listener above; inspect only those pre-existing elements at load.
    const retryPreExistingFailedStylesheets = () => {
      for (const link of preExistingLinks) {
        if (
          !link.isConnected ||
          pendingStylesheetRetries.has(link) ||
          !parseSameOriginStylesheetUrl(link)
        ) {
          continue;
        }
        if (!isStylesheetLoaded(link)) {
          retryStylesheet(link);
        }
      }
      preExistingLinks.length = 0;
    };

    if (document.readyState === 'complete') {
      retryPreExistingFailedStylesheets();
    } else {
      window.addEventListener('load', retryPreExistingFailedStylesheets, {
        once: true,
      });
    }
  }

  // Forward modifier shortcut chords to the host window so global product
  // shortcuts (e.g. Cmd/Ctrl+B to toggle the sidebar) continue to work when
  // focus is inside a cross-origin sidecar iframe, without exposing plain
  // typing or hijacking native text-editing chords inside form controls and
  // rich-text editors.
  const PURE_MODIFIER_KEYS = new Set([
    'Control',
    'Meta',
    'Alt',
    'Shift',
    'AltGraph',
  ]);
  const EDITABLE_NAVIGATION_KEYS = new Set([
    'arrowleft',
    'arrowright',
    'arrowup',
    'arrowdown',
    'home',
    'end',
  ]);
  const NON_TEXT_INPUT_TYPES = new Set([
    'button',
    'checkbox',
    'color',
    'file',
    'hidden',
    'image',
    'radio',
    'range',
    'reset',
    'submit',
  ]);

  function isContentEditableTarget(target) {
    if (!target || typeof target !== 'object') {
      return false;
    }
    if (target.isContentEditable) {
      return true;
    }
    if (typeof target.closest !== 'function') {
      return false;
    }
    const ce = target.closest('[contenteditable]');
    return Boolean(ce && ce.getAttribute('contenteditable') !== 'false');
  }

  function isEditableTarget(target) {
    if (!target || typeof target !== 'object') {
      return false;
    }
    const tagName =
      typeof target.tagName === 'string' ? target.tagName.toUpperCase() : '';
    if (tagName === 'TEXTAREA' || tagName === 'SELECT') {
      return !target.disabled && !target.readOnly;
    }
    if (tagName === 'INPUT') {
      const inputType =
        typeof target.type === 'string' ? target.type.toLowerCase() : 'text';
      return (
        !NON_TEXT_INPUT_TYPES.has(inputType) &&
        !target.disabled &&
        !target.readOnly
      );
    }
    if (isContentEditableTarget(target)) {
      return true;
    }
    if (typeof target.closest === 'function') {
      const textbox = target.closest('[role="textbox"]');
      if (textbox && textbox.getAttribute('aria-disabled') !== 'true') {
        return true;
      }
    }
    return false;
  }

  function isNativeClipboardChord(e, keyLower) {
    return (
      (e.ctrlKey || e.metaKey) &&
      !e.altKey &&
      ((!e.shiftKey && (keyLower === 'c' || keyLower === 'x')) ||
        keyLower === 'v')
    );
  }

  function isEditableTextChord(e, keyLower) {
    // Option/Alt + printable character (e.g. macOS Option+c -> 'ç') produces
    // text input and must not trigger global Alt shortcuts.
    if (!e.ctrlKey && !e.metaKey) {
      if (!e.altKey || (typeof e.key === 'string' && e.key.length <= 1)) {
        return true;
      }
    }
    if (EDITABLE_NAVIGATION_KEYS.has(keyLower)) {
      return true;
    }
    if (!e.shiftKey && (keyLower === 'backspace' || keyLower === 'delete')) {
      return true;
    }
    if ((e.ctrlKey || e.metaKey) && !e.altKey) {
      // Keep select-all, undo/redo, and Cmd/Ctrl(+Shift)+Enter (form submit /
      // line insertion) local to editable controls.
      if (
        (!e.shiftKey && (keyLower === 'a' || keyLower === 'y')) ||
        keyLower === 'z' ||
        keyLower === 'enter'
      ) {
        return true;
      }
    }
    return false;
  }

  // Cmd/Ctrl+B, Cmd/Ctrl+I and Cmd/Ctrl+U toggle bold, italic and underline in
  // rich-text (contenteditable) editors. Plain <input>/<textarea> controls have
  // no native formatting, so these chords are still forwarded from them.
  function isRichTextFormattingChord(e, keyLower) {
    return (
      (e.ctrlKey || e.metaKey) &&
      !e.altKey &&
      !e.shiftKey &&
      (keyLower === 'b' || keyLower === 'i' || keyLower === 'u')
    );
  }

  function shouldForwardKeyDown(e) {
    if (e.defaultPrevented || e.isComposing || e.keyCode === 229) {
      return false;
    }
    if (typeof e.key !== 'string' || PURE_MODIFIER_KEYS.has(e.key)) {
      return false;
    }
    if (!e.ctrlKey && !e.metaKey && !e.altKey) {
      return false;
    }
    if (
      typeof e.getModifierState === 'function' &&
      e.getModifierState('AltGraph')
    ) {
      return false;
    }
    const keyLower = e.key.toLowerCase();
    if (isNativeClipboardChord(e, keyLower)) {
      return false;
    }
    const rawTarget =
      (typeof e.composedPath === 'function' && e.composedPath()[0]) || e.target;
    if (isEditableTarget(rawTarget) && isEditableTextChord(e, keyLower)) {
      return false;
    }
    if (
      isContentEditableTarget(rawTarget) &&
      isRichTextFormattingChord(e, keyLower)
    ) {
      return false;
    }
    return true;
  }

  if (window.parent && window.parent !== window) {
    const forwardedKeyIds = new Set();
    let syncedHostKeybindings = null;

    // Key descriptors match `e.key` so non-QWERTY layouts (e.g. Dvorak,
    // Colemak) follow the layout's character mapping; physical-key bindings
    // (e.g. macOS Option chords) match `e.code`. The host pre-expands shifted
    // symbol and macOS Option fallback variants so this stays a direct check.
    const matchesSyncedHostKeybinding = (e, kb) => {
      if (!kb || typeof kb !== 'object') {
        return false;
      }
      if (typeof kb.key === 'string' && kb.key) {
        const eventKey = e.key === ' ' ? 'space' : e.key.toLowerCase();
        if (eventKey !== kb.key) {
          return false;
        }
      } else if (typeof kb.code === 'string' && kb.code) {
        if (e.code !== kb.code) {
          return false;
        }
      } else {
        return false;
      }

      if (kb.looseMatch) {
        return (
          (!kb.ctrl || Boolean(e.ctrlKey)) &&
          (!kb.shift || Boolean(e.shiftKey)) &&
          (!kb.alt || Boolean(e.altKey)) &&
          (!kb.meta || Boolean(e.metaKey))
        );
      }

      return (
        Boolean(e.ctrlKey) === Boolean(kb.ctrl) &&
        Boolean(e.shiftKey) === Boolean(kb.shift) &&
        Boolean(e.altKey) === Boolean(kb.alt) &&
        Boolean(e.metaKey) === Boolean(kb.meta)
      );
    };

    const matchesAnySyncedHostKeybinding = (e) => {
      if (!Array.isArray(syncedHostKeybindings)) {
        return false;
      }
      for (let i = 0; i < syncedHostKeybindings.length; i++) {
        if (matchesSyncedHostKeybinding(e, syncedHostKeybindings[i])) {
          return true;
        }
      }
      return false;
    };

    window.addEventListener('message', (event) => {
      if (
        event.source !== window.parent ||
        event.data?.type !== 'host-keybindings-change'
      ) {
        return;
      }
      const payload = event.data.payload;
      if (!payload || !Array.isArray(payload.keybindings)) {
        return;
      }
      syncedHostKeybindings = payload.keybindings;
    });

    const getKeyTrackingId = (e) =>
      e.code || (typeof e.key === 'string' ? e.key.toLowerCase() : '');

    const postKeyEvent = (e) => {
      window.parent.postMessage(
        {
          type: 'sidecar-key-event',
          payload: {
            eventType: e.type,
            key: e.key,
            code: e.code || '',
            ctrlKey: Boolean(e.ctrlKey),
            metaKey: Boolean(e.metaKey),
            altKey: Boolean(e.altKey),
            shiftKey: Boolean(e.shiftKey),
            repeat: Boolean(e.repeat),
          },
        },
        '*',
      );
    };

    window.addEventListener('keydown', (e) => {
      if (!shouldForwardKeyDown(e)) {
        return;
      }
      if (matchesAnySyncedHostKeybinding(e)) {
        e.preventDefault();
      }
      const trackingId = getKeyTrackingId(e);
      if (trackingId) {
        forwardedKeyIds.add(trackingId);
      }
      postKeyEvent(e);
    });

    window.addEventListener('keyup', (e) => {
      if (e.isComposing || e.keyCode === 229 || typeof e.key !== 'string') {
        return;
      }
      const trackingId = getKeyTrackingId(e);
      const wasForwarded = trackingId && forwardedKeyIds.delete(trackingId);
      if (wasForwarded || (forwardedKeyIds.size > 0 && e.key === 'Meta')) {
        if (e.key === 'Meta') {
          forwardedKeyIds.clear();
        }
        postKeyEvent(e);
      }
    });

    window.addEventListener('blur', () => {
      forwardedKeyIds.clear();
    });
  }

  // secureFetch helper automatically injects the security token
  // for requests to the sidecar backend.
  function secureFetch(url, options = {}) {
    const headers = new Headers(options.headers || {});
    headers.set('Content-Type', 'application/json');
    if (token) {
      headers.set('X-Sidecar-Token', token);
    }
    return fetch(url, { ...options, headers });
  }

  // Defer project metadata lookup until the first Agent API write on remote
  // hosts; keep the eager boot lookup on local hosts.
  async function fetchProjectId() {
    if (conversationId) {
      try {
        const res = await secureFetch('/_sidecar/get-conversation-metadata', {
          method: 'POST',
          body: JSON.stringify({ conversationId })
        });
        if (!res.ok) {
          console.error('Failed to resolve project ID for conversation ' + conversationId + ':', await res.text());
          return null;
        }
        const data = await res.json();
        if (data && data.error) {
          console.error('agentapi returned error resolving project ID:', data.error);
          return null;
        }
        const metaEvent = data?.response?.conversationMetadata || data?.response?.conversation_metadata;
        const meta = metaEvent?.metadata;
        const resolvedId = meta?.projectId || meta?.project_id || '';
        return resolvedId;
      } catch (err) {
        console.error('Failed to resolve project ID for conversation ' + conversationId + ':', err);
        return null;
      }
    }
    return '';
  }
  let projectIdPromise = null;
  function resolveProjectId() {
    if (projectIdPromise === null) {
      const attempt = fetchProjectId().then((id) => {
        if (id !== null) return id;
        if (projectIdPromise === attempt) projectIdPromise = null;
        return '';
      });
      projectIdPromise = attempt;
    }
    return projectIdPromise;
  }
  if (!isRemoteHost && conversationId) resolveProjectId();

  async function getWorkspaceUris() {
    if (window.parent === window) {
      return [];
    }
    await initialWorkspacePromise;
    return [...currentWorkspaceUris];
  }

  const MAX_EXTERNAL_URL_LENGTH = 8192;

  function normalizeExternalHttpUrl(rawUrl) {
    if (typeof rawUrl !== 'string') {
      return null;
    }
    const trimmed = rawUrl.trim();
    if (!trimmed || trimmed.length > MAX_EXTERNAL_URL_LENGTH) {
      return null;
    }
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        return null;
      }
      if (parsed.username || parsed.password || parsed.href.length > MAX_EXTERNAL_URL_LENGTH) {
        return null;
      }
      return parsed.href;
    } catch {
      return null;
    }
  }

  function openExternal(url) {
    const normalized = normalizeExternalHttpUrl(url);
    if (!normalized) {
      return;
    }
    if (window.parent && window.parent !== window) {
      window.parent.postMessage(
        {
          type: 'open-external',
          payload: { url: normalized },
        },
        '*',
      );
      return;
    }
    window.open(normalized, '_blank', 'noopener,noreferrer');
  }

  const CONNECT_PLUGIN_ID_RE = /^[a-z0-9][a-z0-9_-]{0,63}$/;
  const MAX_CONNECT_PLUGIN_IDS = 4;

  function normalizeConnectPluginIds(raw) {
    const candidates =
      typeof raw === 'string' ? [raw] : Array.isArray(raw) ? raw : [];
    const seen = new Set();
    const out = [];
    for (const item of candidates) {
      if (typeof item !== 'string') continue;
      const id = item.trim();
      if (!CONNECT_PLUGIN_ID_RE.test(id) || seen.has(id)) continue;
      seen.add(id);
      out.push(id);
      if (out.length >= MAX_CONNECT_PLUGIN_IDS) break;
    }
    return out;
  }

  function connectPlugin(pluginIds) {
    const normalized = normalizeConnectPluginIds(pluginIds);
    if (normalized.length === 0) {
      return;
    }
    if (window.parent && window.parent !== window) {
      window.parent.postMessage(
        {
          type: 'connect-plugin',
          payload: { pluginIds: normalized },
        },
        '*',
      );
    }
  }

  const MAX_HOST_ROUTE_PATH_LENGTH = 8192;
  const OPEN_HOST_ROUTE_TIMEOUT_MS = 400;
  const FORBIDDEN_HOST_ROUTE_CHARS_RE = /[#\\\x00-\x1f\x7f]/;
  let openHostRouteSeq = 0;

  function normalizeHostRoutePath(raw) {
    if (
      typeof raw !== 'string' ||
      raw.length === 0 ||
      raw.length > MAX_HOST_ROUTE_PATH_LENGTH
    ) {
      return null;
    }
    if (raw !== raw.trim()) {
      return null;
    }
    if (!raw.startsWith('/') || raw.startsWith('//')) {
      return null;
    }
    if (FORBIDDEN_HOST_ROUTE_CHARS_RE.test(raw)) {
      return null;
    }
    return raw;
  }

  function openHostRoute(path) {
    const normalized = normalizeHostRoutePath(path);
    if (!normalized || !window.parent || window.parent === window) {
      return Promise.resolve(false);
    }
    const requestId = `ohr-${++openHostRouteSeq}-${Math.random().toString(36).slice(2, 10)}`;
    return new Promise((resolve) => {
      let settled = false;
      let timerId = null;

      function finish(handled) {
        if (settled) {
          return;
        }
        settled = true;
        if (timerId !== null) {
          clearTimeout(timerId);
          timerId = null;
        }
        window.removeEventListener('message', onMessage);
        resolve(handled === true);
      }

      function onMessage(event) {
        if (event.source !== window.parent) {
          return;
        }
        const data = event.data;
        if (
          !data ||
          typeof data !== 'object' ||
          data.type !== 'open-host-route-result'
        ) {
          return;
        }
        const payload = data.payload;
        if (
          !payload ||
          typeof payload !== 'object' ||
          payload.requestId !== requestId
        ) {
          return;
        }
        finish(payload.handled === true);
      }

      window.addEventListener('message', onMessage);
      timerId = setTimeout(() => finish(false), OPEN_HOST_ROUTE_TIMEOUT_MS);
      try {
        window.parent.postMessage(
          {
            type: 'open-host-route',
            payload: { requestId, path: normalized },
          },
          '*',
        );
      } catch {
        finish(false);
      }
    });
  }

  // Expose the sidecar API to the frontend window.
  window.sidecar = {
    conversationId,
    fetch: secureFetch, // Secure fetch wrapper that includes the sidecar token.
    // Resolves to all workspace folder URIs of the conversation (a project can
    // have several); empty if no workspace is open. Waits for the host's first
    // push, so it is safe to call as early as script load. Outside a host (e.g.
    // the page is opened directly in a browser) it resolves to [] immediately.
    getWorkspaceUris,
    // Subscribe to workspace changes. The listener receives the list of
    // workspace folder URIs (`string[]`). If the initial workspace has already
    // been pushed, the listener is invoked asynchronously via microtask with
    // the current state. Returns an unsubscribe function.
    onWorkspaceChange(listener) {
      if (typeof listener !== 'function') {
        return () => {};
      }
      workspaceListeners.add(listener);
      if (hasInitialWorkspace) {
        queueMicrotask(() => {
          if (workspaceListeners.has(listener)) {
            notifyWorkspaceListener(listener);
          }
        });
      }
      return () => {
        workspaceListeners.delete(listener);
      };
    },
    // Agent API interactions.
    agent: {
      // Send a message to a conversation.
      async sendMessage(message, convId) {
        const resolvedProjectId = await resolveProjectId();
        const res = await secureFetch('/_sidecar/send-message', {
          method: 'POST',
          body: JSON.stringify({
            conversationId: convId || conversationId,
            message,
            projectId: resolvedProjectId
          })
        });
        if (!res.ok) throw new Error(await res.text());
        return res.json();
      },
      // Start a new conversation.
      async startConversation(message, title) {
        const resolvedProjectId = await resolveProjectId();
        const res = await secureFetch('/_sidecar/new-conversation', {
          method: 'POST',
          body: JSON.stringify({ message, title, projectId: resolvedProjectId })
        });
        if (!res.ok) throw new Error(await res.text());
        return res.json();
      },
      // Retrieve metadata for a conversation.
      async getConversationMetadata(conversationId) {
        const res = await secureFetch('/_sidecar/get-conversation-metadata', {
          method: 'POST',
          body: JSON.stringify({ conversationId })
        });
        if (!res.ok) throw new Error(await res.text());
        return res.json();
      }
    },
    // UI control methods.
    ui: {
      toggleAuxPane(request) {
        window.parent.postMessage({
          type: 'toggle-aux-pane',
          payload: request
        }, '*');
      },
      toggleConversation(conversationId, options) {
        const payload =
          options && typeof options === 'object'
            ? { conversationId, ...options }
            : { conversationId };
        window.parent.postMessage({
          type: 'toggle-conversation',
          payload
        }, '*');
      },
      // Closes the conversation pane split beside this full-page plugin view.
      // Fire-and-forget: the host ignores it from other views, and hosts
      // without this feature ignore it. See sidecar.d.ts.
      closeConversation() {
        window.parent.postMessage({ type: 'close-conversation' }, '*');
      },
      // Adds a pending comment on a document this sidecar renders, sent with
      // the user's next message. See sidecar.d.ts for the fields.
      addArtifactComment({ id, uri, comment, selection, pageTitle, sidecarViewLink, fallbackConversationId } = {}) {
        window.parent.postMessage({
          type: 'add-artifact-comment',
          payload: {
            ...(id !== undefined ? { id } : {}),
            uri,
            comment,
            selection,
            pageTitle,
            ...(sidecarViewLink !== undefined ? { sidecarViewLink } : {}),
            ...(fallbackConversationId !== undefined ? { fallbackConversationId } : {})
          }
        }, '*');
      },
      // Replaces a pending comment this sidecar added with the same `id`. The
      // host ignores it if that comment was already deleted or sent (and hosts
      // that predate it ignore it entirely). See sidecar.d.ts for the fields.
      replaceArtifactComment({ id, uri, comment, selection, pageTitle, sidecarViewLink } = {}) {
        window.parent.postMessage({
          type: 'replace-artifact-comment',
          payload: {
            id,
            uri,
            comment,
            selection,
            pageTitle,
            ...(sidecarViewLink !== undefined ? { sidecarViewLink } : {})
          }
        }, '*');
      },
      // Removes a pending comment this sidecar added with `id`. The host
      // ignores it if that comment was already deleted or sent (and hosts that
      // predate it ignore it entirely). See sidecar.d.ts.
      removeArtifactComment(id) {
        if (typeof id !== 'string' || !id.trim()) {
          return;
        }
        window.parent.postMessage({
          type: 'remove-artifact-comment',
          payload: { id }
        }, '*');
      },
      // Subscribes to the removal (deleted from the composer, sent, or removed
      // via `removeArtifactComment`) of pending comments this sidecar added
      // with an `id`. The listener receives the `id`. Returns an unsubscribe
      // function.
      onArtifactCommentRemoved(listener) {
        if (typeof listener !== 'function') {
          return () => {};
        }
        artifactCommentRemovedListeners.add(listener);
        return () => {
          artifactCommentRemovedListeners.delete(listener);
        };
      },
      // Updates the host auxiliary pane tab title for this sidecar view while
      // keeping the plugin's tab icon unchanged. Pass null or an empty string
      // to restore the view's default title from sidecar.json.
      setTabTitle(title) {
        window.parent.postMessage({
          type: 'set-tab-title',
          payload: { title: typeof title === 'string' ? title : null }
        }, '*');
      },
      // Opens an external http(s) URL through the host window.
      openExternal,
      // Navigates the host window to an allowlisted host route path.
      openHostRoute,
      // Opens the host's remote plugin OAuth connect flow for the first
      // matching plugin ID.
      connectPlugin
    },
    // Credential helpers.
    auth: {
      // Asks the host to show its credential refresh flow. Use it when the
      // sidecar detects expired or invalid credentials that the host does not
      // track directly. Fire-and-forget: hosts with no interactive credential
      // refresh flow ignore it.
      requestCredentialRefresh() {
        window.parent.postMessage({ type: 'request-credential-refresh' }, '*');
      }
    }
  };
})();

