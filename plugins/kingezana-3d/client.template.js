/**
 * kingezana-3d — a walkable 3D gallery of kingezana.com.
 *
 * The whole client surface lives here: one left-sidebar panel row (its icon),
 * and the main panel that renders the gallery. No client package import, no
 * globals beyond `window.__ModuleLoader__`, no network beyond the site itself.
 *
 * Layout of the world: a straight open-air gallery. Each page section owns one
 * bay of the corridor — its heading floats above the floor, its images hang as
 * posters, and its links stand as doors you can click.
 */

window.__ModuleLoader__.load({
  id: 'kingezana-3d',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const NS = 'kingezana3d';
    const PANEL_ID = 'kingezana-3d';
    const SITE = 'https://kingezana.com/';

    /* ------------------------------------------------------------------ */
    /* baked page snapshot — replaced by tools/build-snapshot.py           */
    /* ------------------------------------------------------------------ */

    const SNAPSHOT = __SNAPSHOT__;
    const META = __META__;

    /* ------------------------------------------------------------------ */
    /* locale strings                                                     */
    /* ------------------------------------------------------------------ */

    const STRINGS = {
      en: {
        panel: '3D site',
        title: 'kingezana.com',
        subtitle: '3D walkthrough',
        back: 'Back to 2D site',
        modeOrbit: 'Orbit',
        modeWalk: 'Walk',
        reset: 'Reset view',
        paste: 'Paste HTML',
        live: 'Live page read',
        baked: 'Baked snapshot',
        pasted: 'From pasted HTML',
        blocked: 'Live fetch blocked — showing the baked snapshot',
        bakeNote: 'Baked {date} from kingezana.com',
        room: 'Room {n} of {total}',
        hintOrbit: 'Drag to orbit · scroll to zoom · click a door to open it',
        hintWalk: 'Click to walk · WASD or arrows to move · Shift to run · Esc to release the mouse',
        locked: 'Mouse captured — Esc releases it',
        doorHint: 'Opens {host}',
        pasteTitle: 'Paste the page HTML',
        pasteHelp: 'Open kingezana.com, press Ctrl+U (⌘⌥U on a Mac), copy the whole page, and paste it below. The gallery is rebuilt from the headings, images and links it finds.',
        pasteBuild: 'Build world',
        pasteReset: 'Use baked snapshot',
        pasteCancel: 'Cancel',
        pasteEmpty: 'Paste some HTML first.',
        pasteFailed: 'That HTML has no sections, headings, images or links I can build from. Check you copied the whole page.',
        countSections: '{n} rooms',
      },
      zh: {
        panel: '3D 网站',
        title: 'kingezana.com',
        subtitle: '3D 漫游',
        back: '返回二维网站',
        modeOrbit: '环绕',
        modeWalk: '行走',
        reset: '重置视角',
        paste: '粘贴 HTML',
        live: '已读取线上页面',
        baked: '内置快照',
        pasted: '来自粘贴的 HTML',
        blocked: '线上抓取被浏览器阻止 — 显示内置快照',
        bakeNote: '内置快照，{date} 取自 kingezana.com',
        room: '第 {n} 个房间，共 {total} 个',
        hintOrbit: '拖动环绕 · 滚轮缩放 · 点击门打开网页',
        hintWalk: '点击开始行走 · WASD 或方向键移动 · Shift 加速 · Esc 释放鼠标',
        locked: '鼠标已被捕获 — 按 Esc 释放',
        doorHint: '打开 {host}',
        pasteTitle: '粘贴页面 HTML',
        pasteHelp: '打开 kingezana.com，按 Ctrl+U（Mac 上为 ⌘⌥U），复制整页源码并粘贴到下面。展厅会用其中的标题、图片和链接重新搭建。',
        pasteBuild: '搭建展厅',
        pasteReset: '使用内置快照',
        pasteCancel: '取消',
        pasteEmpty: '请先粘贴 HTML。',
        pasteFailed: '这份 HTML 里没有可以搭建展厅的版块、标题、图片或链接。请确认复制了完整页面。',
        countSections: '{n} 个房间',
      },
    };

    /* ------------------------------------------------------------------ */
    /* small helpers                                                      */
    /* ------------------------------------------------------------------ */

    const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
    const isBlank = (v) => v === null || v === undefined || String(v).trim() === '';

    function fmt(template, vars) {
      return String(template).replace(/\{(\w+)\}/g, (m, key) =>
        vars && Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : m,
      );
    }

    function tidyText(value) {
      return String(value || '')
        .replace(/\s+/g, ' ')
        .replace(/\s+([.,;:!?])/g, '$1')
        .trim();
    }

    function trimTo(value, max) {
      const s = tidyText(value);
      if (s.length <= max) return s;
      return s.slice(0, max - 1).replace(/[\s,;:.-]+$/, '') + '…';
    }

    function hexRgb(hex) {
      const v = String(hex).replace('#', '');
      const n = parseInt(v.length === 3 ? v.replace(/(.)/g, '$1$1') : v, 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }

    function mixHex(a, b, t) {
      const A = hexRgb(a);
      const B = hexRgb(b);
      const k = clamp(t, 0, 1);
      return `rgb(${Math.round(A[0] + (B[0] - A[0]) * k)},${Math.round(
        A[1] + (B[1] - A[1]) * k,
      )},${Math.round(A[2] + (B[2] - A[2]) * k)})`;
    }

    function prefersDark() {
      try {
        const scheme = getComputedStyle(document.documentElement).colorScheme || '';
        if (/dark/i.test(scheme) && !/light/i.test(scheme)) return true;
        if (/light/i.test(scheme) && !/dark/i.test(scheme)) return false;
      } catch (e) {
        /* fall through to the media query */
      }
      return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }

    const PALETTES = {
      light: {
        sky: '#f8f5ef',
        skyLow: '#efe9de',
        floor: '#e8e2d6',
        floorEdge: '#d9d2c3',
        grid: '#dcd4c5',
        wall: '#f1ece3',
        wallSide: '#e7e1d6',
        edge: '#d3ccbd',
        ink: '#241f1a',
        muted: '#6d665b',
        door: '#8f2a2a',
        doorHover: '#b23a36',
        doorInk: '#fdf6ec',
        posterBg: '#fbf8f2',
        posterEdge: '#d7d0c1',
        shade: 'rgba(52,41,28,0.06)',
      },
      dark: {
        sky: '#121110',
        skyLow: '#1b1816',
        floor: '#1e1a17',
        floorEdge: '#2a2521',
        grid: '#2b2621',
        wall: '#231f1b',
        wallSide: '#1d1a17',
        edge: '#332d27',
        ink: '#f4eee4',
        muted: '#a89f92',
        door: '#7f2a26',
        doorHover: '#a8453c',
        doorInk: '#fff6ec',
        posterBg: '#2a2520',
        posterEdge: '#3b342c',
        shade: 'rgba(0,0,0,0.18)',
      },
    };

    function fontSerif(px, weight) {
      return `${weight || 600} ${Math.max(1, Math.round(px))}px "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, "Times New Roman", ui-serif, serif`;
    }

    function fontSans(px, weight) {
      return `${weight || 500} ${Math.max(1, Math.round(px))}px ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif`;
    }

    function roundRectPath(c, x, y, w, hh, r) {
      const rr = Math.max(0, Math.min(r, Math.min(w, hh) / 2));
      c.beginPath();
      c.moveTo(x + rr, y);
      c.lineTo(x + w - rr, y);
      c.quadraticCurveTo(x + w, y, x + w, y + rr);
      c.lineTo(x + w, y + hh - rr);
      c.quadraticCurveTo(x + w, y + hh, x + w - rr, y + hh);
      c.lineTo(x + rr, y + hh);
      c.quadraticCurveTo(x, y + hh, x, y + hh - rr);
      c.lineTo(x, y + rr);
      c.quadraticCurveTo(x, y, x + rr, y);
      c.closePath();
    }

    function wrapLines(c, text, maxWidth, maxLines) {
      const words = tidyText(text).split(' ').filter(Boolean);
      const lines = [];
      let line = '';
      for (const word of words) {
        const candidate = line ? line + ' ' + word : word;
        if (line && c.measureText(candidate).width > maxWidth) {
          lines.push(line);
          line = word;
          if (lines.length >= maxLines) break;
        } else {
          line = candidate;
        }
      }
      if (lines.length < maxLines && line) lines.push(line);
      if (lines.length > maxLines) lines.length = maxLines;
      const consumed = lines.join(' ').split(' ').length;
      if (consumed < words.length) {
        const last = lines[lines.length - 1] || '';
        lines[lines.length - 1] = trimTo(last + ' …', Math.ceil(last.length * 1.6) + 2);
      }
      return lines;
    }

    function absoluteHref(href, base) {
      const raw = String(href || '').trim();
      if (!raw) return '';
      if (/^mailto:|^tel:/i.test(raw)) return raw;
      if (raw.startsWith('#')) return base + raw;
      try {
        return new URL(raw, base).href;
      } catch (e) {
        return '';
      }
    }

    function hostOf(href) {
      try {
        const url = new URL(href);
        if (url.protocol === 'mailto:') return url.pathname || 'your mail app';
        return url.host.replace(/^www\./, '');
      } catch (e) {
        return 'the site';
      }
    }

    function openExternal(href) {
      if (!href) return;
      try {
        const win = window.open(href, '_blank', 'noopener,noreferrer');
        if (win) win.opener = null;
      } catch (e) {
        /* a blocked popup must not break the gallery */
      }
    }

    /* ------------------------------------------------------------------ */
    /* reading a page: the baked snapshot and any HTML the user supplies   */
    /* ------------------------------------------------------------------ */

    function parseSiteHtml(html, base) {
      const source = String(html || '');
      if (!source.trim()) return [];
      let doc = null;
      try {
        doc = new DOMParser().parseFromString(source, 'text/html');
      } catch (e) {
        return [];
      }
      if (!doc) return [];
      const html5 = doc.documentElement;
      if (!html5) return [];
      const candidates = html5.querySelectorAll('header, section, footer, article');
      const sections = [];
      const seen = new Set();

      const push = (raw) => {
        const key = `${raw.id}|${raw.title}`;
        if (seen.has(key)) return;
        if (!raw.title && !raw.images.length && !raw.links.length) return;
        seen.add(key);
        sections.push(raw);
      };

      for (const el of candidates) {
        const id = el.getAttribute('id') || '';
        const heads = Array.from(el.querySelectorAll('h1, h2, h3'))
          .map((node) => tidyText(node.textContent))
          .filter(Boolean);
        const paragraphs = Array.from(el.querySelectorAll('p'))
          .map((node) => tidyText(node.textContent))
          .filter((text) => text.length > 30);
        const images = [];
        for (const img of el.querySelectorAll('img')) {
          const src = absoluteHref(img.getAttribute('src'), base);
          if (!src) continue;
          images.push({ src, alt: trimTo(img.getAttribute('alt') || '', 120) });
          if (images.length >= 3) break;
        }
        const links = [];
        const used = new Set();
        for (const a of el.querySelectorAll('a[href]')) {
          const href = absoluteHref(a.getAttribute('href'), base);
          const label = trimTo(a.textContent, 46);
          if (!href || !label) continue;
          if (href === base || href === base + '#') continue;
          if (used.has(href)) continue;
          used.add(href);
          links.push({ label, href });
          if (links.length >= 3) break;
        }
        push({
          id,
          title: trimTo(heads[0] || '', 90),
          subtitle: trimTo(heads.length > 1 ? heads[1] : paragraphs[0] || '', 190),
          images,
          links,
        });
        if (sections.length >= 12) break;
      }

      if (sections.length === 0) {
        // A page without semantic landmarks still gets one room, from the top of the document.
        const heads = Array.from(html5.querySelectorAll('h1')).map((n) => tidyText(n.textContent));
        const images = Array.from(html5.querySelectorAll('img'))
          .slice(0, 2)
          .map((img) => ({
            src: absoluteHref(img.getAttribute('src'), base),
            alt: trimTo(img.getAttribute('alt') || '', 120),
          }))
          .filter((img) => img.src);
        const links = Array.from(html5.querySelectorAll('a[href]'))
          .slice(0, 3)
          .map((a) => ({
            label: trimTo(a.textContent, 46) || 'Open link',
            href: absoluteHref(a.getAttribute('href'), base),
          }))
          .filter((l) => l.href && l.href !== base);
        if (heads[0] || images.length || links.length) {
          push({ id: 'page', title: trimTo(heads[0] || 'kingezana.com', 90), subtitle: '', images, links });
        }
      }
      return sections;
    }

    /* ------------------------------------------------------------------ */
    /* the world                                                           */
    /* ------------------------------------------------------------------ */

    const BAY = 7;
    const HALF = 4.4;
    const WALL_H = 3.5;
    const EYE = 1.62;
    const DOOR_W = 1.3;
    const DOOR_H = 2.34;
    const NEAR = 0.12;

    function buildWorld(sections) {
      const list = Array.isArray(sections) && sections.length ? sections : SNAPSHOT.sections;
      const rooms = list.map((section, index) => {
        const z0 = index * BAY;
        const z1 = z0 + BAY;
        const zc = (z0 + z1) / 2;
        const postersLeft = index % 2 === 0;
        const posterX = postersLeft ? -(HALF - 0.62) : HALF - 0.62;
        const doorX = postersLeft ? HALF - 0.04 : -(HALF - 0.04);
        const images = (section.images || []).slice(0, 2).map((img, k) => ({
          src: img.src,
          alt: img.alt || 'Cover image',
          x: posterX + (k === 1 ? (postersLeft ? 0.16 : -0.16) : 0),
          y: k === 0 ? 1.92 : 1.72,
          z: zc + (k === 0 ? 1.12 : -1.12),
          w: k === 0 ? 1.62 : 1.3,
          hh: k === 0 ? 2.26 : 1.82,
        }));
        const links = (section.links || []).slice(0, 3);
        const doors = links.map((link, k) => ({
          label: trimTo(link.label, 44),
          href: link.href,
          x: doorX,
          z: zc + (k - (links.length - 1) / 2) * 2.12,
        }));
        return {
          index,
          id: section.id || '',
          title: section.title || `Section ${index + 1}`,
          subtitle: section.subtitle || '',
          z0,
          z1,
          zc,
          postersLeft,
          images,
          doors,
        };
      });
      return { rooms, length: Math.max(1, rooms.length) * BAY, count: rooms.length };
    }

    /* ------------------------------------------------------------------ */
    /* the renderer + controls                                             */
    /* ------------------------------------------------------------------ */

    class Engine {
      constructor(canvas, handlers) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d', { alpha: false });
        this.handlers = handlers || {};
        this.world = buildWorld(SNAPSHOT.sections);
        this.mode = 'orbit';

        this.w = 1;
        this.hh = 1;
        this.dpr = 1;
        this.f = 1;

        this.cam = {
          yaw: 0.42,
          pitch: -0.5,
          x: 0,
          z: 2.6,
          dist: 48,
          target: [0, 1.4, this.world.length * 0.45],
        };

        this.keys = new Set();
        this.imgCache = new Map();
        this.hover = null;
        this.hoverLabel = '';
        this.roomIndex = -1;
        this.locked = false;
        this.dragging = false;
        this.dragMoved = 0;
        this.downAt = null;
        this.pointer = { x: 0, y: 0, inside: false };
        this.raf = 0;
        this.lastTime = 0;
        this.dark = prefersDark();
        this.schemeTick = 0;
        this.disposed = false;

        this._b = null;
        this._o = [0, 0, 0];
        this._pal = PALETTES.light;

        this.resetOrbit();
        this._bind();
      }

      /* ---- lifecycle ---- */

      start() {
        if (this.raf) return;
        this.observe();
        this.resize();
        const loop = (time) => {
          if (this.disposed) return;
          this.raf = requestAnimationFrame(loop);
          const dt = this.lastTime ? Math.min(0.05, (time - this.lastTime) / 1000) : 0;
          this.lastTime = time;
          this.tick(dt);
          this.draw();
        };
        this.raf = requestAnimationFrame(loop);
      }

      stop() {
        this.disposed = true;
        if (this.raf) cancelAnimationFrame(this.raf);
        this.raf = 0;
        if (this.resizeObserver) this.resizeObserver.disconnect();
        this.resizeObserver = null;
        this._unbind();
        if (this.locked && document.exitPointerLock) {
          try {
            document.exitPointerLock();
          } catch (e) {
            /* ignore */
          }
        }
      }

      observe() {
        if (typeof ResizeObserver === 'function') {
          this.resizeObserver = new ResizeObserver(() => this.resize());
          this.resizeObserver.observe(this.canvas.parentElement || this.canvas);
        }
      }

      resize() {
        const host = this.canvas.parentElement || this.canvas;
        const rect = host.getBoundingClientRect();
        const w = Math.max(1, Math.round(rect.width));
        const hh = Math.max(1, Math.round(rect.height));
        const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
        this.w = w;
        this.hh = hh;
        this.dpr = dpr;
        this.canvas.width = Math.round(w * dpr);
        this.canvas.height = Math.round(hh * dpr);
        this.canvas.style.width = w + 'px';
        this.canvas.style.height = hh + 'px';
        this.f = (0.5 * hh) / Math.tan(((this.mode === 'walk' ? 62 : 46) * Math.PI) / 360);
      }

      setWorld(world) {
        this.world = world;
        this.resetOrbit();
        this.roomIndex = -1;
      }

      setMode(mode) {
        if (mode === this.mode) return;
        this.mode = mode;
        if (mode === 'walk') {
          this.cam.x = 0;
          this.cam.z = 2.6;
          this.cam.yaw = 0;
          this.cam.pitch = 0;
        } else {
          this.releaseLock();
          this.resetOrbit();
        }
        this.resize();
      }

      resetOrbit() {
        this.cam.target = [0, 1.4, this.world.length * 0.45];
        this.cam.dist = clamp(this.world.length * 1.35, 34, 120);
        this.cam.yaw = 0.42;
        this.cam.pitch = -0.5;
      }

      resetView() {
        if (this.mode === 'walk') {
          this.cam.x = 0;
          this.cam.z = 2.6;
          this.cam.yaw = 0;
          this.cam.pitch = 0;
        } else {
          this.resetOrbit();
        }
      }

      /* ---- camera ---- */

      basis() {
        const cy = Math.cos(this.cam.yaw);
        const sy = Math.sin(this.cam.yaw);
        const cp = Math.cos(this.cam.pitch);
        const sp = Math.sin(this.cam.pitch);
        const fwd = [sy * cp, sp, cy * cp];
        const right = [cy, 0, -sy];
        const up = [
          fwd[1] * right[2] - fwd[2] * right[1],
          fwd[2] * right[0] - fwd[0] * right[2],
          fwd[0] * right[1] - fwd[1] * right[0],
        ];
        return { fwd, right, up };
      }

      eye() {
        if (this.mode === 'walk') return [this.cam.x, EYE, this.cam.z];
        const b = this.basis();
        const t = this.cam.target;
        const d = this.cam.dist;
        return [t[0] - b.fwd[0] * d, t[1] - b.fwd[1] * d, t[2] - b.fwd[2] * d];
      }

      toCam(p, b, o) {
        const dx = p[0] - o[0];
        const dy = p[1] - o[1];
        const dz = p[2] - o[2];
        return [
          dx * b.right[0] + dy * b.right[1] + dz * b.right[2],
          dx * b.up[0] + dy * b.up[1] + dz * b.up[2],
          dx * b.fwd[0] + dy * b.fwd[1] + dz * b.fwd[2],
        ];
      }

      project(p, b, o) {
        const q = this.toCam(p, b, o);
        if (q[2] <= NEAR) return null;
        const s = this.f / q[2];
        return { x: this.w / 2 + q[0] * s, y: this.hh / 2 - q[1] * s, z: q[2], s };
      }

      clipNear(points) {
        const out = [];
        for (let i = 0; i < points.length; i += 1) {
          const a = points[i];
          const b = points[(i + 1) % points.length];
          const aIn = a[2] >= NEAR;
          const bIn = b[2] >= NEAR;
          if (aIn) out.push(a);
          if (aIn !== bIn) {
            const k = (NEAR - a[2]) / (b[2] - a[2]);
            out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, NEAR]);
          }
        }
        return out;
      }

      /* ---- paint ---- */

      drawPolygon(points, fill, stroke, lineWidth) {
        const camPoints = points.map((p) => this.toCam(p, this._b, this._o));
        const poly = this.clipNear(camPoints);
        if (poly.length < 3) return;
        const c = this.ctx;
        c.beginPath();
        for (let i = 0; i < poly.length; i += 1) {
          const q = poly[i];
          const s = this.f / q[2];
          const sx = this.w / 2 + q[0] * s;
          const sy = this.hh / 2 - q[1] * s;
          if (i === 0) c.moveTo(sx, sy);
          else c.lineTo(sx, sy);
        }
        c.closePath();
        if (fill) {
          c.fillStyle = fill;
          c.fill();
        }
        if (stroke) {
          c.strokeStyle = stroke;
          c.lineWidth = lineWidth || 1;
          c.stroke();
        }
      }

      imageFor(src) {
        if (!src) return { ok: false, img: null };
        let record = this.imgCache.get(src);
        if (record) return record;
        record = { ok: false, failed: false, img: null };
        try {
          const img = new Image();
          if (!/^data:/i.test(src)) img.crossOrigin = 'anonymous';
          img.decoding = 'async';
          img.onload = () => {
            record.ok = true;
          };
          img.onerror = () => {
            record.failed = true;
          };
          img.src = src;
          record.img = img;
        } catch (e) {
          record.failed = true;
        }
        this.imgCache.set(src, record);
        return record;
      }

      drawPoster(item, pal, fog) {
        const p = this.project([item.x, item.y, item.z], this._b, this._o);
        if (!p) return;
        const c = this.ctx;
        const w = item.w * p.s;
        const hh = item.hh * p.s;
        if (w < 9 || hh < 9) return;
        const x = p.x - w / 2;
        const y = p.y - hh / 2;
        const radius = Math.min(w, hh) * 0.035;

        c.save();
        c.shadowColor = pal.shade;
        c.shadowBlur = Math.min(26, w * 0.12);
        c.shadowOffsetY = Math.min(10, hh * 0.03);
        roundRectPath(c, x - 2, y - 2, w + 4, hh + 4, radius + 2);
        c.fillStyle = mixHex(pal.posterBg, pal.sky, fog);
        c.fill();
        c.restore();

        roundRectPath(c, x - 2, y - 2, w + 4, hh + 4, radius + 2);
        c.strokeStyle = mixHex(pal.posterEdge, pal.sky, fog);
        c.lineWidth = 1;
        c.stroke();

        c.save();
        roundRectPath(c, x, y, w, hh, radius);
        c.clip();
        const record = this.imageFor(item.src);
        if (record.ok && record.img && record.img.naturalWidth) {
          const iw = record.img.naturalWidth;
          const ih = record.img.naturalHeight;
          const scale = Math.max(w / iw, hh / ih);
          const dw = iw * scale;
          const dh = ih * scale;
          c.drawImage(record.img, x + (w - dw) / 2, y + (hh - dh) / 2, dw, dh);
        } else {
          c.fillStyle = mixHex(pal.posterBg, pal.sky, fog);
          c.fillRect(x, y, w, hh);
          const size = Math.max(9, Math.min(w * 0.075, 15));
          c.font = fontSans(size, 500);
          c.fillStyle = mixHex(pal.muted, pal.sky, fog);
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          const lines = wrapLines(c, item.alt || 'Cover', w * 0.78, 5);
          const step = size * 1.35;
          const top = y + hh / 2 - ((lines.length - 1) * step) / 2;
          for (let i = 0; i < lines.length; i += 1) c.fillText(lines[i], x + w / 2, top + i * step);
        }
        c.restore();
      }

      drawDoor(door, pal, fog) {
        const x = door.x;
        const z0 = door.z - DOOR_W / 2;
        const z1 = door.z + DOOR_W / 2;
        const active = this.hover && this.hover.kind === 'door' && this.hover.door === door;
        const body = active ? pal.doorHover : pal.door;

        this.drawPolygon(
          [
            [x, 0.01, z0],
            [x, DOOR_H, z0],
            [x, DOOR_H, z1],
            [x, 0.01, z1],
          ],
          mixHex(body, pal.sky, fog),
          null,
          0,
        );

        // The jambs give the door a frame without a texture.
        const jamb = 0.045;
        this.drawPolygon(
          [
            [x, 0.01, z0],
            [x, DOOR_H, z0],
            [x, DOOR_H, z0 + jamb],
            [x, 0.01, z0 + jamb],
          ],
          mixHex(active ? pal.doorInk : pal.edge, pal.sky, fog + 0.1),
          null,
          0,
        );
        this.drawPolygon(
          [
            [x, 0.01, z1 - jamb],
            [x, DOOR_H, z1 - jamb],
            [x, DOOR_H, z1],
            [x, 0.01, z1],
          ],
          mixHex(active ? pal.doorInk : pal.edge, pal.sky, fog + 0.1),
          null,
          0,
        );

        const inward = -Math.sign(door.x) || 1;
        const p = this.project([x + inward * 0.5, DOOR_H * 0.52, door.z], this._b, this._o);
        if (!p) return;
        const size = clamp(0.105 * p.s, 8, 14);
        const c = this.ctx;
        c.font = fontSans(size, 600);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        const maxWidth = Math.min(p.s * DOOR_W * 2.4, 190);
        const lines = wrapLines(c, door.label || 'Open', maxWidth, 2);
        const step = size * 1.28;
        let widest = 0;
        for (const line of lines) widest = Math.max(widest, c.measureText(line).width);
        const padX = size * 0.55;
        const padY = size * 0.42;
        const plaqueW = Math.min(maxWidth + padX * 2, widest + padX * 2);
        const plaqueH = lines.length * step + padY * 2;
        const cx = p.x;
        const cy = p.y;
        roundRectPath(c, cx - plaqueW / 2, cy - plaqueH / 2, plaqueW, plaqueH, Math.min(plaqueH / 2, size * 0.7));
        c.fillStyle = active ? pal.doorInk : mixHex(pal.door, pal.sky, fog);
        c.fill();
        c.fillStyle = active ? mixHex(pal.door, pal.sky, 0) : pal.doorInk;
        for (let i = 0; i < lines.length; i += 1) {
          c.fillText(lines[i], cx, cy - plaqueH / 2 + padY + step * (i + 0.5));
        }
      }

      drawHeading(room, pal, fog) {
        const p = this.project([0, 2.62, room.zc], this._b, this._o);
        if (!p) return;
        const c = this.ctx;
        c.textAlign = 'center';
        c.textBaseline = 'top';

        const size = clamp(0.34 * p.s, 11, 38);
        const maxWidth = Math.min(this.w * 0.74, p.s * 6.4);
        c.font = fontSerif(size, 600);
        const lines = wrapLines(c, room.title, maxWidth, 2);
        let y = p.y;

        c.fillStyle = 'rgba(0,0,0,0)';
        let widest = 0;
        for (const line of lines) widest = Math.max(widest, c.measureText(line).width);
        const padX = Math.max(10, size * 0.6);
        const padY = Math.max(7, size * 0.42);
        const boxW = Math.min(maxWidth, widest) + padX * 2;
        const boxH = lines.length * size * 1.18 + padY * 2;

        roundRectPath(c, p.x - boxW / 2, y - padY, boxW, boxH, Math.min(12, size * 0.4));
        c.fillStyle = mixHex(pal.sky, pal.skyLow, 0.45);
        c.globalAlpha = 0.82;
        c.fill();
        c.globalAlpha = 1;

        c.fillStyle = mixHex(pal.ink, pal.sky, fog);
        for (const line of lines) {
          c.fillText(line, p.x, y);
          y += size * 1.18;
        }

        if (room.subtitle) {
          const size2 = Math.max(9, size * 0.5);
          c.font = fontSans(size2, 450);
          const subtitleLines = wrapLines(c, room.subtitle, maxWidth * 0.94, 2);
          y += size * 0.16;
          for (const line of subtitleLines) {
            c.fillStyle = mixHex(pal.muted, pal.sky, fog);
            c.fillText(line, p.x, y);
            y += size2 * 1.4;
          }
        }

        const idxSize = Math.max(8, size * 0.32);
        c.font = fontSans(idxSize, 700);
        c.fillStyle = mixHex(pal.muted, pal.sky, Math.min(0.55, fog + 0.2));
        c.fillText(String(room.index + 1).padStart(2, '0'), p.x, p.y - padY - idxSize * 2.1);
      }

      drawEndWall(pal) {
        const z = this.world.length;
        this.drawPolygon(
          [
            [-HALF, 0, z],
            [HALF, 0, z],
            [HALF, WALL_H, z],
            [-HALF, WALL_H, z],
          ],
          mixHex(pal.wall, pal.sky, 0.12),
          null,
          0,
        );
        const p = this.project([0, 1.6, z - 0.05], this._b, this._o);
        if (!p) return;
        const c = this.ctx;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        const size = clamp(0.3 * p.s, 11, 30);
        c.font = fontSerif(size, 600);
        c.fillStyle = pal.ink;
        c.fillText('kingezana.com', p.x, p.y - size * 0.7);
        c.font = fontSans(Math.max(9, size * 0.4), 500);
        c.fillStyle = pal.muted;
        c.fillText('the real site is one click away', p.x, p.y + size * 0.55);
      }

      draw() {
        const c = this.ctx;
        const dark = this.dark;
        const pal = dark ? PALETTES.dark : PALETTES.light;
        this._pal = pal;
        this._b = this.basis();
        this._o = this.eye();

        c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
        const sky = c.createLinearGradient(0, 0, 0, this.hh);
        sky.addColorStop(0, pal.sky);
        sky.addColorStop(1, pal.skyLow);
        c.fillStyle = sky;
        c.fillRect(0, 0, this.w, this.hh);

        const eye = this._o;
        const rooms = this.world.rooms
          .map((room) => {
            const dx = room.zc - eye[2];
            return { room, d: Math.sqrt(dx * dx + eye[0] * eye[0] + 0.0001) };
          })
          .sort((a, b) => b.d - a.d);

        for (const entry of rooms) {
          const room = entry.room;
          const fog = clamp((entry.d - 14) / 120, 0, 0.62);

          this.drawPolygon(
            [
              [-HALF, 0, room.z0],
              [HALF, 0, room.z0],
              [HALF, 0, room.z1],
              [-HALF, 0, room.z1],
            ],
            mixHex(pal.floor, pal.sky, fog),
            null,
            0,
          );

          // Floor seams and the aisle lines keep the depth readable.
          const seam = 0.035;
          this.drawPolygon(
            [
              [-HALF, 0.004, room.z1 - seam],
              [HALF, 0.004, room.z1 - seam],
              [HALF, 0.004, room.z1],
              [-HALF, 0.004, room.z1],
            ],
            mixHex(pal.grid, pal.sky, fog),
            null,
            0,
          );
          for (const lx of [-2.2, 0, 2.2]) {
            this.drawPolygon(
              [
                [lx - 0.012, 0.004, room.z0],
                [lx + 0.012, 0.004, room.z0],
                [lx + 0.012, 0.004, room.z1],
                [lx - 0.012, 0.004, room.z1],
              ],
              mixHex(pal.grid, pal.sky, fog + 0.15),
              null,
              0,
            );
          }

          const wallShade = mixHex(pal.wall, pal.sky, fog);
          const wallSideShade = mixHex(pal.wallSide, pal.sky, fog);
          this.drawPolygon(
            [
              [-HALF, 0, room.z0],
              [-HALF, WALL_H, room.z0],
              [-HALF, WALL_H, room.z1],
              [-HALF, 0, room.z1],
            ],
            wallSideShade,
            mixHex(pal.edge, pal.sky, fog),
            0.6,
          );
          this.drawPolygon(
            [
              [HALF, 0, room.z0],
              [HALF, WALL_H, room.z0],
              [HALF, WALL_H, room.z1],
              [HALF, 0, room.z1],
            ],
            wallShade,
            mixHex(pal.edge, pal.sky, fog),
            0.6,
          );

          // Baseboard.
          for (const sx of [-HALF, HALF]) {
            this.drawPolygon(
              [
                [sx, 0, room.z0],
                [sx, 0.09, room.z0],
                [sx, 0.09, room.z1],
                [sx, 0, room.z1],
              ],
              mixHex(pal.edge, pal.sky, fog),
              null,
              0,
            );
          }

          for (const door of room.doors) this.drawDoor(door, pal, fog);
          for (const poster of room.images) this.drawPoster(poster, pal, fog);
          this.drawHeading(room, pal, fog);
        }

        this.drawEndWall(pal);
      }

      /* ---- movement + state ---- */

      tick(dt) {
        this.schemeTick += 1;
        if (this.schemeTick % 45 === 0) this.dark = prefersDark();
        if (this.mode !== 'walk') {
          this.updateHover();
          return;
        }
        const keys = this.keys;
        const speed = keys.has('ShiftLeft') || keys.has('ShiftRight') ? 7 : 3.8;
        let forward = 0;
        let strafe = 0;
        if (keys.has('KeyW') || keys.has('ArrowUp')) forward += 1;
        if (keys.has('KeyS') || keys.has('ArrowDown')) forward -= 1;
        if (keys.has('KeyA')) strafe -= 1;
        if (keys.has('KeyD')) strafe += 1;
        if (keys.has('ArrowLeft')) this.cam.yaw += dt * 1.6;
        if (keys.has('ArrowRight')) this.cam.yaw -= dt * 1.6;
        if (forward || strafe) {
          const sy = Math.sin(this.cam.yaw);
          const cy = Math.cos(this.cam.yaw);
          const step = speed * dt;
          this.cam.x += (sy * forward + cy * strafe) * step;
          this.cam.z += (cy * forward - sy * strafe) * step;
        }
        this.cam.x = clamp(this.cam.x, -HALF + 0.45, HALF - 0.45);
        this.cam.z = clamp(this.cam.z, 0.9, this.world.length - 1.1);
        this.updateHover();
        this.updateRoom();
      }

      updateRoom() {
        const z = this.mode === 'walk' ? this.cam.z : this.cam.target[2];
        const index = clamp(Math.floor(z / BAY), 0, this.world.rooms.length - 1);
        if (index !== this.roomIndex) {
          this.roomIndex = index;
          const room = this.world.rooms[index];
          if (this.handlers.onRoom) {
            this.handlers.onRoom(room ? { index, total: this.world.rooms.length, title: room.title } : null);
          }
        }
      }

      hoverTarget() {
        let sx = this.pointer.x;
        let sy = this.pointer.y;
        if (this.mode === 'walk' && this.locked) {
          sx = this.w / 2;
          sy = this.hh / 2;
        } else if (!this.pointer.inside) {
          return null;
        }
        const b = this._b || this.basis();
        const o = this._o || this.eye();
        let best = null;
        for (const room of this.world.rooms) {
          for (const door of room.doors) {
            const inward = -Math.sign(door.x) || 1;
            const p = this.project([door.x + inward * 0.35, DOOR_H * 0.55, door.z], b, o);
            if (!p) continue;
            const radius = Math.max(15, p.s * 0.72);
            const distance = Math.hypot(p.x - sx, p.y - sy);
            if (distance <= radius && (!best || p.z < best.z)) best = { kind: 'door', door, z: p.z, href: door.href };
          }
        }
        return best;
      }

      updateHover() {
        const target = this.hoverTarget();
        const changed =
          (!!target !== !!this.hover) ||
          (target && this.hover && (target.kind !== this.hover.kind || target.href !== this.hover.href || target.door !== this.hover.door));
        this.hover = target;
        this.canvas.style.cursor =
          this.mode === 'walk' ? (this.locked ? 'none' : 'crosshair') : target ? 'pointer' : 'grab';
        if (changed && this.handlers.onHover) {
          if (target && target.door) {
            this.handlers.onHover({ label: target.door.label, href: target.door.href, host: hostOf(target.door.href) });
          } else {
            this.handlers.onHover(null);
          }
        }
      }

      /* ---- input ---- */

      _bind() {
        const canvas = this.canvas;
        this.onPointerDown = (event) => {
          if (event.button !== 0) return;
          canvas.focus();
          this.dragging = true;
          this.dragMoved = 0;
          this.downAt = { x: event.clientX, y: event.clientY };
          this.pointer.x = event.offsetX;
          this.pointer.y = event.offsetY;
          this.pointer.inside = true;
          try {
            canvas.setPointerCapture(event.pointerId);
          } catch (e) {
            /* ignore */
          }
        };
        this.onPointerMove = (event) => {
          this.pointer.x = event.offsetX;
          this.pointer.y = event.offsetY;
          this.pointer.inside = true;
          if (this.dragging) {
            const dx = event.movementX || 0;
            const dy = event.movementY || 0;
            this.dragMoved += Math.abs(dx) + Math.abs(dy);
            if (this.downAt) {
              this.dragMoved = Math.max(this.dragMoved, Math.hypot(event.clientX - this.downAt.x, event.clientY - this.downAt.y));
            }
            this.cam.yaw -= dx * 0.0045;
            this.cam.pitch = clamp(this.cam.pitch - dy * 0.004, -1.35, 0.35);
          }
        };
        this.onPointerUp = (event) => {
          const wasDragging = this.dragging;
          this.dragging = false;
          if (!wasDragging) return;
          const moved = this.dragMoved;
          this.dragMoved = 0;
          this.downAt = null;
          if (moved > 5) return;
          if (this.mode === 'walk') {
            if (!this.locked) {
              this.requestLock();
              return;
            }
            const hit = this.hover || this.hoverTarget();
            if (hit) openExternal(hit.href);
            return;
          }
          const hit = this.hoverTarget();
          if (hit) openExternal(hit.href);
        };
        this.onPointerLeave = () => {
          this.pointer.inside = false;
          this.updateHover();
        };
        this.onWheel = (event) => {
          if (this.mode !== 'orbit') return;
          event.preventDefault();
          const factor = Math.exp(clamp(event.deltaY, -160, 160) * 0.0016);
          this.cam.dist = clamp(this.cam.dist * factor, 12, 140);
        };
        this.onLockChange = () => {
          const locked = document.pointerLockElement === canvas;
          this.locked = locked;
          this.canvas.classList.toggle('is-locked', locked);
          if (this.handlers.onLockChange) this.handlers.onLockChange(locked);
        };
        this.onLockMove = (event) => {
          if (!this.locked) return;
          this.cam.yaw -= (event.movementX || 0) * 0.0024;
          this.cam.pitch = clamp(this.cam.pitch - (event.movementY || 0) * 0.0022, -1.2, 1.2);
        };
        this.onKeyDown = (event) => {
          if (this.mode !== 'walk') return;
          if (event.target && /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName || '')) return;
          const code = event.code || '';
          if (/^(KeyW|KeyA|KeyS|KeyD|ArrowUp|ArrowDown|ArrowLeft|ArrowRight|Space)$/.test(code)) {
            this.keys.add(code);
            event.preventDefault();
          } else if (code === 'ShiftLeft' || code === 'ShiftRight') {
            this.keys.add(code);
          }
        };
        this.onKeyUp = (event) => {
          this.keys.delete(event.code || '');
        };
        this.onBlur = () => this.keys.clear();
        this.onClick = (event) => {
          if (this.mode !== 'walk' || this.locked) return;
          event.preventDefault();
        };

        canvas.addEventListener('pointerdown', this.onPointerDown);
        canvas.addEventListener('pointermove', this.onPointerMove);
        canvas.addEventListener('pointerup', this.onPointerUp);
        canvas.addEventListener('pointerleave', this.onPointerLeave);
        canvas.addEventListener('wheel', this.onWheel, { passive: false });
        canvas.addEventListener('click', this.onClick);
        document.addEventListener('pointerlockchange', this.onLockChange);
        document.addEventListener('mousemove', this.onLockMove);
        window.addEventListener('keydown', this.onKeyDown);
        window.addEventListener('keyup', this.onKeyUp);
        window.addEventListener('blur', this.onBlur);
      }

      _unbind() {
        const canvas = this.canvas;
        canvas.removeEventListener('pointerdown', this.onPointerDown);
        canvas.removeEventListener('pointermove', this.onPointerMove);
        canvas.removeEventListener('pointerup', this.onPointerUp);
        canvas.removeEventListener('pointerleave', this.onPointerLeave);
        canvas.removeEventListener('wheel', this.onWheel);
        canvas.removeEventListener('click', this.onClick);
        document.removeEventListener('pointerlockchange', this.onLockChange);
        document.removeEventListener('mousemove', this.onLockMove);
        window.removeEventListener('keydown', this.onKeyDown);
        window.removeEventListener('keyup', this.onKeyUp);
        window.removeEventListener('blur', this.onBlur);
      }

      requestLock() {
        if (!this.canvas.requestPointerLock) return;
        try {
          const result = this.canvas.requestPointerLock();
          if (result && typeof result.catch === 'function') result.catch(() => {});
        } catch (e) {
          /* pointer lock can be refused; drag-to-look still works */
        }
      }

      releaseLock() {
        if (document.pointerLockElement && document.exitPointerLock) {
          try {
            document.exitPointerLock();
          } catch (e) {
            /* ignore */
          }
        }
      }
    }

    /* ------------------------------------------------------------------ */
    /* styles                                                              */
    /* ------------------------------------------------------------------ */

    const CSS = `
.kz-root { position: relative; width: 100%; height: 100%; min-height: 480px; overflow: hidden;
  background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
.kz-canvas { position: absolute; inset: 0; display: block; width: 100%; height: 100%; touch-action: none; outline: none; cursor: grab; }
.kz-canvas.is-walk { cursor: crosshair; }
.kz-canvas.is-locked { cursor: none; }
.kz-layer { position: absolute; inset: 0; pointer-events: none; }
.kz-top { position: absolute; left: 0; right: 0; top: 0; display: flex; gap: 10px; justify-content: space-between; align-items: flex-start;
  padding: calc(var(--dsh-frame-top-clearance, 0px) + 12px) 14px 0; pointer-events: none; }
.kz-stack { display: flex; flex-direction: column; gap: 8px; align-items: flex-start; }
.kz-row { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.kz-card { pointer-events: auto; background: var(--dsw-alias-bg-overlay); border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 12px; box-shadow: 0 8px 26px rgba(0,0,0,.10); }
.kz-brand { padding: 9px 12px; display: flex; flex-direction: column; gap: 2px; }
.kz-brand-title { font-size: 13px; font-weight: 650; letter-spacing: .01em; }
.kz-brand-sub { font-size: 11px; color: var(--dsw-alias-label-secondary); }
.kz-pill { pointer-events: auto; padding: 5px 9px; border-radius: 999px; font-size: 11px; line-height: 1.2;
  background: var(--dsw-alias-bg-layer-1); border: 1px solid var(--dsw-alias-border-l1); color: var(--dsw-alias-label-secondary); }
.kz-pill.is-accent { color: var(--dsw-alias-brand-primary); border-color: var(--dsw-alias-brand-primary); }
.kz-btn { pointer-events: auto; font: 500 12px/1.25 inherit; color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-1);
  border: 1px solid var(--dsw-alias-border-l1); border-radius: 9px; padding: 7px 10px; cursor: pointer; white-space: nowrap; }
.kz-btn:hover { border-color: var(--dsw-alias-border-l2); }
.kz-btn[aria-pressed="true"] { border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-brand-primary); }
.kz-btn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.kz-seg { display: flex; gap: 0; }
.kz-seg .kz-btn { border-radius: 0; }
.kz-seg .kz-btn:first-child { border-top-left-radius: 9px; border-bottom-left-radius: 9px; }
.kz-seg .kz-btn:last-child { border-top-right-radius: 9px; border-bottom-right-radius: 9px; }
.kz-bottom { position: absolute; left: 14px; right: 14px; bottom: 12px; display: flex; justify-content: space-between; align-items: flex-end; gap: 10px; }
.kz-hint { pointer-events: auto; max-width: 56ch; padding: 7px 10px; border-radius: 10px; font-size: 11.5px; line-height: 1.35;
  background: var(--dsw-alias-bg-overlay); border: 1px solid var(--dsw-alias-border-l1); color: var(--dsw-alias-label-secondary); }
.kz-hint b { color: var(--dsw-alias-label-primary); font-weight: 600; }
.kz-doorpad { pointer-events: none; padding: 7px 11px; border-radius: 10px; font-size: 11.5px;
  background: var(--dsw-alias-bg-overlay); border: 1px solid var(--dsw-alias-brand-primary); color: var(--dsw-alias-label-primary); }
.kz-crosshair { position: absolute; left: 50%; top: 50%; width: 7px; height: 7px; margin: -3.5px 0 0 -3.5px; border-radius: 50%;
  background: var(--dsw-alias-label-primary); opacity: .55; pointer-events: none; }
.kz-paste { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; padding: 20px;
  background: rgba(0,0,0,.32); pointer-events: auto; }
.kz-paste-card { width: min(720px, 100%); max-height: 100%; display: flex; flex-direction: column; gap: 10px; padding: 16px; border-radius: 14px;
  background: var(--dsw-alias-bg-overlay); border: 1px solid var(--dsw-alias-border-l2); box-shadow: 0 20px 60px rgba(0,0,0,.28); }
.kz-paste-title { font-size: 13.5px; font-weight: 650; }
.kz-paste-help { font-size: 12px; line-height: 1.45; color: var(--dsw-alias-label-secondary); }
.kz-paste-area { min-height: 220px; resize: vertical; padding: 10px; border-radius: 10px; font: 12px/1.4 ui-monospace, SFMono-Regular, Menlo, monospace;
  color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-1); border: 1px solid var(--dsw-alias-border-l1); }
.kz-paste-err { font-size: 12px; color: var(--dsw-alias-state-error-primary); }
.kz-paste-actions { display: flex; gap: 8px; justify-content: flex-end; flex-wrap: wrap; }
.kz-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
`;

    /* ------------------------------------------------------------------ */
    /* the panel                                                           */
    /* ------------------------------------------------------------------ */

    const SIDEBAR_ICON = {
      size: 16,
    };

    function PanelIcon({ size }) {
      const s = typeof size === 'number' ? size : SIDEBAR_ICON.size;
      return h(
        'svg',
        {
          viewBox: '0 0 64 64',
          width: s,
          height: s,
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 5,
          strokeLinejoin: 'round',
          strokeLinecap: 'round',
          'aria-hidden': true,
          style: { display: 'block' },
        },
        h('path', { d: 'M32 7 L55 20 L32 33 L9 20 Z' }),
        h('path', { d: 'M9 20 L9 45 L32 58 L32 33' }),
        h('path', { d: 'M55 20 L55 45 L32 58' }),
      );
    }

    function Scene(props) {
      const t = props && typeof props.t === 'function' ? props.t : (key) => key;
      const canvasRef = React.useRef(null);
      const engineRef = React.useRef(null);
      const [sections, setSections] = React.useState(SNAPSHOT.sections);
      const [mode, setMode] = React.useState('orbit');
      const [status, setStatus] = React.useState({ kind: 'baked', detail: '' });
      const [hover, setHover] = React.useState(null);
      const [room, setRoom] = React.useState(null);
      const [locked, setLocked] = React.useState(false);
      const [pasteOpen, setPasteOpen] = React.useState(false);
      const [pasteText, setPasteText] = React.useState('');
      const [pasteError, setPasteError] = React.useState('');
      const textareaRef = React.useRef(null);

      const openSite = React.useCallback(() => openExternal(SITE), []);

      React.useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return undefined;
        const engine = new Engine(canvas, {
          onHover: (next) => setHover(next),
          onRoom: (next) => setRoom(next),
          onLockChange: (next) => setLocked(next),
        });
        engineRef.current = engine;
        engine.start();
        return () => {
          engine.stop();
          engineRef.current = null;
        };
      }, []);

      React.useEffect(() => {
        const engine = engineRef.current;
        if (engine) engine.setWorld(buildWorld(sections));
      }, [sections]);

      React.useEffect(() => {
        const engine = engineRef.current;
        if (engine) engine.setMode(mode);
      }, [mode]);

      // Try the live page once. A cross-origin fetch is refused by the browser on
      // most sites; the baked snapshot is the answer, and the paste box is the fallback.
      React.useEffect(() => {
        let alive = true;
        const controller = typeof AbortController === 'function' ? new AbortController() : null;
        const timer = setTimeout(() => {
          if (controller) controller.abort();
        }, 7000);
        (async () => {
          try {
            const response = await fetch(SITE, {
              mode: 'cors',
              credentials: 'omit',
              signal: controller ? controller.signal : undefined,
            });
            if (!response.ok) throw new Error('HTTP ' + response.status);
            const html = await response.text();
            const parsed = parseSiteHtml(html, SITE);
            if (!parsed.length) throw new Error('no sections');
            if (!alive) return;
            setSections(parsed);
            setStatus({ kind: 'live', detail: '' });
          } catch (error) {
            if (!alive) return;
            setStatus({ kind: 'baked', detail: String(error && error.message ? error.message : 'blocked') });
          } finally {
            clearTimeout(timer);
          }
        })();
        return () => {
          alive = false;
          clearTimeout(timer);
          if (controller) controller.abort();
        };
      }, []);

      React.useEffect(() => {
        if (!pasteOpen) return undefined;
        const onKey = (event) => {
          if (event.key === 'Escape') {
            event.stopPropagation();
            setPasteOpen(false);
          }
        };
        window.addEventListener('keydown', onKey, true);
        const id = setTimeout(() => {
          if (textareaRef.current) textareaRef.current.focus();
        }, 30);
        return () => {
          clearTimeout(id);
          window.removeEventListener('keydown', onKey, true);
        };
      }, [pasteOpen]);

      const handleBuild = React.useCallback(() => {
        if (isBlank(pasteText)) {
          setPasteError(t('pasteEmpty'));
          return;
        }
        const parsed = parseSiteHtml(pasteText, SITE);
        if (!parsed.length) {
          setPasteError(t('pasteFailed'));
          return;
        }
        setPasteError('');
        setSections(parsed);
        setStatus({ kind: 'pasted', detail: '' });
        setPasteOpen(false);
        setPasteText('');
      }, [pasteText, t]);

      const handleReset = React.useCallback(() => {
        setSections(SNAPSHOT.sections);
        setStatus({ kind: 'baked', detail: '' });
        setPasteError('');
        setPasteText('');
        setPasteOpen(false);
      }, []);

      const statusText =
        status.kind === 'live'
          ? t('live')
          : status.kind === 'pasted'
            ? t('pasted')
            : t('blocked');

      const hint = mode === 'walk' ? (locked ? t('locked') : t('hintWalk')) : t('hintOrbit');

      const brandSub = fmt(t('bakeNote'), { date: META.fetchedLabel });

      return h(
        'div',
        { className: 'kz-root', 'data-panel': PANEL_ID },
        h('style', { key: 'kz-css', dangerouslySetInnerHTML: { __html: CSS } }),
        h('canvas', {
          key: 'kz-canvas',
          ref: canvasRef,
          className: 'kz-canvas' + (mode === 'walk' ? ' is-walk' : '') + (locked ? ' is-locked' : ''),
          tabIndex: 0,
          role: 'img',
          'aria-label': 'A 3D gallery of kingezana.com. Each page section is a room; links are doors that open the real page.',
        }),
        mode === 'walk' && locked
          ? h('div', { key: 'kz-cross', className: 'kz-crosshair' })
          : null,
        h(
          'div',
          { key: 'kz-layer', className: 'kz-layer' },
          h(
            'div',
            { className: 'kz-top' },
            h(
              'div',
              { className: 'kz-stack' },
              h(
                'div',
                { className: 'kz-card kz-brand' },
                h('span', { className: 'kz-brand-title' }, t('title')),
                h('span', { className: 'kz-brand-sub' }, t('subtitle')),
              ),
              h(
                'div',
                { className: 'kz-row' },
                h('span', { className: 'kz-pill' + (status.kind === 'live' ? ' is-accent' : '') }, statusText),
                h('span', { className: 'kz-pill' }, fmt(t('countSections'), { n: sections.length })),
                room ? h('span', { className: 'kz-pill' }, fmt(t('room'), { n: room.index + 1, total: room.total })) : null,
              ),
            ),
            h(
              'div',
              { className: 'kz-row' },
              h(
                'div',
                { className: 'kz-seg', role: 'group', 'aria-label': t('modeOrbit') + ' / ' + t('modeWalk') },
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'kz-btn',
                    'aria-pressed': mode === 'orbit' ? 'true' : 'false',
                    onClick: () => setMode('orbit'),
                  },
                  t('modeOrbit'),
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'kz-btn',
                    'aria-pressed': mode === 'walk' ? 'true' : 'false',
                    onClick: () => setMode('walk'),
                  },
                  t('modeWalk'),
                ),
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'kz-btn',
                  onClick: () => {
                    if (engineRef.current) engineRef.current.resetView();
                    setMode((current) => current);
                  },
                },
                t('reset'),
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'kz-btn',
                  onClick: () => {
                    setPasteError('');
                    setPasteOpen(true);
                  },
                },
                t('paste'),
              ),
              h(
                'button',
                { type: 'button', className: 'kz-btn', onClick: openSite },
                t('back'),
              ),
            ),
          ),
          h(
            'div',
            { className: 'kz-bottom' },
            h('div', { className: 'kz-hint', dangerouslySetInnerHTML: { __html: hint.replace(/&/g, '&amp;').replace(/</g, '&lt;') } }),
            hover ? h('div', { className: 'kz-doorpad' }, hover.label + ' · ' + fmt(t('doorHint'), { host: hover.host })) : null,
          ),
          pasteOpen
            ? h(
                'div',
                { className: 'kz-paste' },
                h(
                  'div',
                  { className: 'kz-paste-card' },
                  h('div', { className: 'kz-paste-title' }, t('pasteTitle')),
                  h('div', { className: 'kz-paste-help' }, t('pasteHelp')),
                  h('textarea', {
                    ref: textareaRef,
                    className: 'kz-paste-area',
                    value: pasteText,
                    spellCheck: false,
                    onChange: (event) => setPasteText(event.target.value),
                  }),
                  pasteError ? h('div', { className: 'kz-paste-err', role: 'alert' }, pasteError) : null,
                  h(
                    'div',
                    { className: 'kz-paste-actions' },
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'kz-btn',
                        onClick: () => {
                          setPasteOpen(false);
                          setPasteError('');
                        },
                      },
                      t('pasteCancel'),
                    ),
                    h('button', { type: 'button', className: 'kz-btn', onClick: handleReset }, t('pasteReset')),
                    h('button', { type: 'button', className: 'kz-btn', onClick: handleBuild }, t('pasteBuild')),
                  ),
                ),
              )
            : null,
        ),
        h('span', { key: 'kz-sr', className: 'kz-sr' }, brandSub),
      );
    }

    /* ------------------------------------------------------------------ */
    /* client plugin body                                                  */
    /* ------------------------------------------------------------------ */

    function apply(ctx) {
      const locale = ctx && ctx.locale ? ctx.locale : null;
      let t = (key) => key;
      if (locale) {
        try {
          if (typeof locale.register === 'function') {
            ctx.effect(() => {
              const dispose = locale.register(NS, STRINGS);
              return typeof dispose === 'function' ? dispose : () => {};
            }, 'kingezana-3d: locale');
          }
          if (typeof locale.bind === 'function') t = locale.bind(NS);
        } catch (error) {
          t = (key) => key;
        }
      }

      if (!ctx || !ctx.slots || typeof ctx.slots.inject !== 'function') return;

      ctx.slots.inject('sidebar.panellist', () =>
        ctx.slots.register(
          {
            name: 'sidebar.panellist',
            id: PANEL_ID,
            order: 30,
            label: () => t('panel'),
            locale: NS,
          },
          PanelIcon,
        ),
      );

      ctx.slots.inject('main', function* mainPanel() {
        yield ctx.slots.register(
          {
            name: 'main',
            key: PANEL_ID,
            locale: NS,
            inject: () => ({ t }),
          },
          Scene,
        );
      });
    }

    const api = {
      inject: ['slots', 'locale'],
      apply,
    };

    // A debug seam: node:test can exercise the geometry and the painter without a
    // browser by setting globalThis.__KZ3D_TEST__ before the module loads.
    if (typeof globalThis !== 'undefined' && globalThis.__KZ3D_TEST__) {
      api.__test = { Engine, buildWorld, parseSiteHtml, SNAPSHOT, META };
    }

    return api;
  },
});
