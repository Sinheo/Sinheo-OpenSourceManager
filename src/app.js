'use strict';
// Note: project.status remains in stored data for compatibility but is not shown in the UI (2.0.1).
const PRESET_CATS = [
  ['AI 工具', '#7c3aed'], ['效率工具', '#2563eb'], ['游戏', '#db2777'],
  ['开发工具', '#059669'], ['影音娱乐', '#d97706'], ['其他', '#64748b'],
];
// ---- i18n: zh-CN (default) / English. Stored data values stay unchanged; only display text switches. ----
const I18N = {
  zh: {
    appTitle:'开源项目收纳管理器', brandSub:'贴 GitHub 链接，自动收成卡片',
    searchPh:'搜索名称、用途、作者、标签…', checkUpdates:'↻ 检查新版本', settings:'设置',
    categories:'分类', newCategory:'＋ 新建分类', favOnly:'只看收藏 ♥',
    exportBackup:'导出备份', importBackup:'导入备份',
    sideHint:'数据保存在这台电脑上。解析走 GitHub 官方接口，不需要 AI。',
    heroTitle:'看到好项目，先收进来',
    heroSub:'粘贴 GitHub 链接，自动填好名称、作者和版本，以后想参考改造时翻出来就能用。',
    collectPh:'github.com/作者/项目', collect:'＋ 收纳', collecting:'收纳中…',
    manualLink:'不是 GitHub 项目？手动建卡',
    emptyTitle:'收纳柜还是空的',
    emptyText:'把 GitHub 链接粘贴到上面的输入框，点「收纳」就行，名称、作者、用途和版本会自动填好。',
    allProjects:'全部项目', catHint:'右键菜单：重命名/移动/换色/删除',
    collectedCount:'已收纳 {n} 个项目', showingCount:'，当前显示 {n} 个', newCountSuffix:'，其中 {n} 个有新版本',
    manualCollected:'手动收纳', noPurpose:'（暂无用途说明）', tutorialsCount:'{n} 个教程',
    newVersion:'有新版本 {tag}', favorite:'收藏',
    addTitle:'收纳项目', tabGithub:'贴 GitHub 链接', tabManual:'手动建卡',
    ghUrlLabel:'GitHub 项目链接', parse:'自动解析', parsing:'解析中…',
    nameReq:'项目名称 *', purposeLabel:'用途', purposePh:'一句话说清它是干什么的',
    authorName:'作者名字', authorAccount:'作者账号', projectLink:'项目链接',
    category:'分类', cancel:'取消', saveToWall:'收进卡片墙',
    fillName:'请先填项目名称', collectedToast:'已收纳「{name}」', dupInCabinet:'这个项目已经在收纳柜里了。',
    author:'作者', versions:'版本', license:'许可', noDesc:'（项目没有填写简介）',
    recentVersions:'最近 {n} 个，最新 {tag}', noReleases:'暂无发布版本，可下载源码包',
    purposeEdit:'用途（可改成自己的话）',
    dupMsg:'「{name}」已经在收纳柜里了。', dupToast:'这个项目已经收纳过了',
    collectedToCat:'已收纳「{name}」到「{cat}」，点卡片可改分类',
    downloading:'正在下载 {name}', cancelDownload:'取消下载', cancelled:'已取消下载', alreadyDownloading:'这个文件正在下载中，先等它下完或取消。', remaining:'剩余约 {s} 秒', remainingMin:'剩余约 {m} 分 {s} 秒', downloadStart:'开始下载 {name}',
    downloadDone:'下载完成：{path}', downloadFail:'下载失败：{msg}',
    openHome:'打开项目主页', myTags:'我的标签（逗号分隔）', githubTags:'GitHub 标签',
    versionsDownload:'版本与下载', tabDownloads:'版本下载', tabTutorials:'教程说明', downloadTo:'下载保存到：', noFolderYet:'（首次下载时会让你选择文件夹）',
    changeFolder:'更换文件夹', noVersions:'暂无发布版本。', latestSource:'最新源码包（{branch} 分支 zip）',
    tutorialsTitle:'视频教程 / 说明', noTutorials:'还没有教程链接。',
    tutPh:'贴 B 站等教程链接 https://…', addTutorial:'添加教程',
    myRecords:'我的记录', deployNotes:'部署说明 / 踩过的坑',
    refIdeas:'参考改造想法（想借鉴什么、想改成什么样）',
    deleteCard:'删除这张卡', refreshProject:'刷新此项目', close:'关闭', saveRecord:'保存记录',
    recordSaved:'记录已保存', cardIcon:'卡片图标', changeIcon:'更换图标', resetIcon:'恢复默认',
    copyAttribution:'复制引用声明', attributionTitle:'引用声明',
    attributionHint:'用到这个项目时，把这段粘到你的说明里做致谢和声明，作者、许可证和原链接都带上了。',
    formatMarkdown:'Markdown', formatPlain:'纯文本', copy:'复制',
    attributionCopied:'引用声明已复制', attributionCopyFail:'复制失败，请手动选中文本复制',
    iconHint:'选一张图片当图标（png/jpg/webp 等），会自动裁成方形小图；改完点底部「保存记录」生效。',
    iconTooBig:'这张图片太大了，请选 10 MB 以内的图片', iconBad:'这张图片读不出来，请换一张试试', iconPicked:'图标已选好，点「保存记录」后生效', confirmDelete:'确定删除「{name}」这张卡吗？教程和记录会一起删掉。',
    deleted:'已删除', tutHttps:'请贴 https 开头的教程链接',
    tutAdded:'教程已添加', refreshed:'已刷新到最新信息',
    prerelease:'预发布', sourceZip:'源码包（zip）', download:'下载', delete:'删除',
    editCat:'编辑分类', name:'名称', color:'颜色', deleteCat:'删除分类', save:'保存',
    renameCat:'重命名', moveUp:'向上移动', moveDown:'向下移动', changeColor:'更改颜色',
    confirmDeleteCat:'删除分类「{name}」？里面的卡片会移到第一个分类，不会被删掉。',
    settingsTitle:'设置', language:'语言 / Language', downloadFolder:'默认下载保存文件夹',
    folderPh:'还没选，下载时会让你选', pickFolder:'选择文件夹',
    folderHint:'比如可以选 F:\\AI\\Muse，下载的版本就直接存到那里。',
    tokenLabel:'GitHub 令牌（可选）',
    tokenSavedPh:'已保存令牌，留空不改；输入新令牌可替换',
    tokenPh:'粘贴你的 GitHub 个人访问令牌',
    tokenHint:'不填也能用，只是 GitHub 未登录访问每小时上限 60 次。填了上限更高，也能解析私密项目。令牌只保存在这台电脑上{enc}，不会上传到任何地方。',
    tokenEnc:'（系统加密存储）', clearToken:'清除令牌', saveSettings:'保存设置',
    tokenCleared:'令牌已清除', settingsSaved:'设置已保存',
    noGh:'还没有 GitHub 项目可检查', checking:'检查中…',
    foundNew:'发现 {n} 个项目有新版本', noNew:'检查完了，暂时没有新版本',
    failedSuffix:'（{n} 个没查成，可能是网络或次数上限）',
    newCatPrompt:'新分类叫什么？',
    importConfirm:'导入会用备份里的卡片替换当前全部卡片，确定吗？',
    imported:'导入完成', importFail:'导入失败：{msg}', exportDone:'备份已导出：{path}',
  },
  en: {
    appTitle:'Open Source Manager', brandSub:'Paste a GitHub link, collect it as a card',
    searchPh:'Search name, purpose, author, tags…', checkUpdates:'↻ Check for updates', settings:'Settings',
    categories:'Categories', newCategory:'＋ New category', favOnly:'Favorites only ♥',
    exportBackup:'Export backup', importBackup:'Import backup',
    sideHint:'Your data stays on this computer. Parsing uses the official GitHub API — no AI needed.',
    heroTitle:'See a good project? Collect it first',
    heroSub:'Paste a GitHub link and the name, author and versions are filled in automatically, ready to reference later.',
    collectPh:'github.com/owner/repo', collect:'＋ Collect', collecting:'Collecting…',
    manualLink:'Not a GitHub project? Add manually',
    emptyTitle:'Your cabinet is empty',
    emptyText:'Paste a GitHub link into the box above and click Collect — name, author, purpose and versions fill in automatically.',
    allProjects:'All projects', catHint:'Right-click menu: rename / move / recolor / delete',
    collectedCount:'{n} projects collected', showingCount:', showing {n}', newCountSuffix:', {n} with new versions',
    manualCollected:'Added manually', noPurpose:'(No description yet)', tutorialsCount:'{n} tutorials',
    newVersion:'New version {tag}', favorite:'Favorite',
    addTitle:'Collect a project', tabGithub:'Paste GitHub link', tabManual:'Add manually',
    ghUrlLabel:'GitHub project link', parse:'Parse automatically', parsing:'Parsing…',
    nameReq:'Project name *', purposeLabel:'Purpose', purposePh:'What it does, in one line',
    authorName:'Author name', authorAccount:'Author account', projectLink:'Project link',
    category:'Category', cancel:'Cancel', saveToWall:'Add to wall',
    fillName:'Please enter a project name first', collectedToast:'Collected "{name}"', dupInCabinet:'This project is already in your cabinet.',
    author:'Author', versions:'Versions', license:'License', noDesc:'(No description provided)',
    recentVersions:'Latest {n}, newest {tag}', noReleases:'No releases yet; source zip available',
    purposeEdit:'Purpose (edit in your own words)',
    dupMsg:'"{name}" is already in your cabinet.', dupToast:'Already collected',
    collectedToCat:'Collected "{name}" into "{cat}" — click the card to change category',
    downloading:'Downloading {name}', cancelDownload:'Cancel download', cancelled:'Download cancelled', alreadyDownloading:'This file is already downloading; wait for it or cancel it first.', remaining:'{s}s left', remainingMin:'{m}m {s}s left', downloadStart:'Downloading {name}',
    downloadDone:'Downloaded: {path}', downloadFail:'Download failed: {msg}',
    openHome:'Open project page', myTags:'My tags (comma-separated)', githubTags:'GitHub topics',
    versionsDownload:'Versions & downloads', tabDownloads:'Downloads', tabTutorials:'Tutorials', downloadTo:'Downloads go to: ', noFolderYet:'(you will pick a folder on first download)',
    changeFolder:'Change folder', noVersions:'No releases yet.', latestSource:'Latest source zip ({branch} branch)',
    tutorialsTitle:'Video tutorials / guides', noTutorials:'No tutorial links yet.',
    tutPh:'Paste a tutorial link https://…', addTutorial:'Add tutorial',
    myRecords:'My notes', deployNotes:'Deployment notes / pitfalls',
    refIdeas:'Reference & customization ideas (what to borrow, what to change)',
    deleteCard:'Delete this card', refreshProject:'Refresh this project', close:'Close', saveRecord:'Save notes',
    recordSaved:'Notes saved', cardIcon:'Card icon', changeIcon:'Change icon', resetIcon:'Reset to default',
    copyAttribution:'Copy attribution', attributionTitle:'Attribution',
    attributionHint:'When you use this project, paste this into your README to credit the author, license and original link.',
    formatMarkdown:'Markdown', formatPlain:'Plain text', copy:'Copy',
    attributionCopied:'Attribution copied', attributionCopyFail:'Copy failed — please select the text and copy it manually',
    iconHint:'Pick an image as the icon (png/jpg/webp etc.); it is cropped to a small square. Click "Save notes" below to apply.',
    iconTooBig:'That image is too large; please pick one under 10 MB', iconBad:'Could not read that image; please try another', iconPicked:'Icon selected — click "Save notes" to apply', confirmDelete:'Delete the card "{name}"? Its tutorials and notes will be deleted too.',
    deleted:'Deleted', tutHttps:'Please paste an https tutorial link',
    tutAdded:'Tutorial added', refreshed:'Refreshed to the latest info',
    prerelease:'Pre-release', sourceZip:'Source zip', download:'Download', delete:'Delete',
    editCat:'Edit category', name:'Name', color:'Color', deleteCat:'Delete category', save:'Save',
    renameCat:'Rename', moveUp:'Move up', moveDown:'Move down', changeColor:'Change color',
    confirmDeleteCat:'Delete category "{name}"? Its cards move to the first category and are not deleted.',
    settingsTitle:'Settings', language:'语言 / Language', downloadFolder:'Default download folder',
    folderPh:'Not chosen yet; you will pick one when downloading', pickFolder:'Choose folder',
    folderHint:'For example F:\\AI\\Muse — downloaded versions will be saved there directly.',
    tokenLabel:'GitHub token (optional)',
    tokenSavedPh:'Token saved; leave blank to keep, or paste a new one to replace',
    tokenPh:'Paste your GitHub personal access token',
    tokenHint:'Optional. Without it, GitHub allows 60 unauthenticated requests per hour. With a token the limit is higher and private repos work. The token stays on this computer{enc} and is never uploaded.',
    tokenEnc:' (encrypted by the system)', clearToken:'Clear token', saveSettings:'Save settings',
    tokenCleared:'Token cleared', settingsSaved:'Settings saved',
    noGh:'No GitHub projects to check yet', checking:'Checking…',
    foundNew:'{n} projects have new versions', noNew:'Checked — no new versions for now',
    failedSuffix:' ({n} could not be checked; network or rate limit)',
    newCatPrompt:'Name for the new category?',
    importConfirm:'Importing replaces all current cards with the backup. Continue?',
    imported:'Import complete', importFail:'Import failed: {msg}', exportDone:'Backup exported: {path}',
  },
};
const PRESET_CAT_EN = { 'AI 工具':'AI Tools', '效率工具':'Productivity', '游戏':'Games', '开发工具':'Dev Tools', '影音娱乐':'Media', '其他':'Other' };
let lang = 'zh';
function t(key, vars) {
  let s = (I18N[lang] && I18N[lang][key]) || I18N.zh[key] || key;
  if (vars) for (const k in vars) s = s.replace('{' + k + '}', vars[k]);
  return s;
}
function catLabel(c) {
  if (!c) return '';
  if (lang === 'en') return PRESET_CAT_EN[c.name] || c.name;
  return c.name;
}
function applyStaticI18n() {
  document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
  document.title = t('appTitle');
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
  const sel = $('#lang-select'); if (sel) sel.value = lang;
}
async function setLanguage(next, persist) {
  lang = next === 'en' ? 'en' : 'zh';
  if (db) { db.settings = db.settings || {}; db.settings.language = lang; if (persist) await save(); }
  if (window.api.setLanguage) window.api.setLanguage(lang);
  applyStaticI18n();
  if (db) render();
}

let db = null;
let currentDownloadId = null;
let detailTab = 'downloads';
let lastProgress = null;
const activeDownloadKeys = new Set();
let filter = { cat: 'all', q: '', fav: false };
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const fmtSize = (n) => !n ? '' : n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
const fmtMB = (n) => (n / 1048576).toFixed(1) + ' MB';
const fmtSpeed = (bps) => !bps ? '' : bps >= 1048576 ? (bps / 1048576).toFixed(1) + ' MB/s' : Math.max(1, Math.round(bps / 1024)) + ' KB/s';
function fmtStars(n) { if (!n) return ''; if (n < 10000) return String(n); return lang === 'en' ? (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k' : (n / 10000).toFixed(1).replace(/\.0$/, '') + '万'; }
// 用户自己打的标签（GitHub topics 单独存在 p.topics 里，不占卡片位置）
function userTags(p) {
  const topics = new Set((p.topics || []).map(t => String(t).toLowerCase()));
  return (p.tags || []).filter(t => !topics.has(String(t).toLowerCase()));
}

// ---- 自定义卡片图标（2.0.2）：图片在前端裁成 128x128 的 data URL 存进卡片记录，
// 随导出/导入备份一起走，不依赖本地文件路径。只接受 data:image/ 形式，
// 避免导入的备份塞进外部链接。 ----
function validCustomIcon(p) {
  const v = p && p.customIcon;
  return (typeof v === 'string' && /^data:image\/(png|jpeg|webp|gif);base64,/.test(v) && v.length <= 400000) ? v : '';
}
function cardIconHtml(p, cls) {
  const custom = validCustomIcon(p);
  const src = custom || p.avatarUrl || '';
  return src ? `<img class="${cls}" src="${esc(src)}" alt="">` : '<span class="logo">▦</span>';
}
function processIconFile(file) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error(t('iconBad')));
    if (file.size > 10 * 1024 * 1024) return reject(new Error(t('iconTooBig')));
    // 用 FileReader 读成 data URL（CSP 的 img-src 允许 data:，不允许 blob:）
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(t('iconBad')));
    reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      try {
        const render = (size, type, quality, bg) => {
          const c = document.createElement('canvas');
          c.width = size; c.height = size;
          const ctx = c.getContext('2d');
          if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, size, size); }
          const side = Math.min(img.naturalWidth, img.naturalHeight);
          if (!side) throw new Error(t('iconBad'));
          ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, size, size);
          return c.toDataURL(type, quality);
        };
        let out = render(128, 'image/png');
        if (out.length > 180000) out = render(128, 'image/jpeg', 0.85, '#ffffff');
        if (out.length > 180000) out = render(96, 'image/jpeg', 0.8, '#ffffff');
        resolve(out);
      } catch (e) { reject(new Error(t('iconBad'))); }
    };
    img.onerror = () => reject(new Error(t('iconBad')));
    img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
// 图标选择行：预览 + 更换/恢复默认。getIcon/setIcon 读写调用方的待保存值，
// onPreview 负责刷新预览（详情里还会同步刷新标题旁的图标）。
function iconPickerHtml(idPrefix) {
  return `<div class="field"><label>${t('cardIcon')}</label>
    <div class="icon-row">
      <span class="icon-preview" id="${idPrefix}-icon-preview"></span>
      <button type="button" class="small" id="${idPrefix}-icon-change">${t('changeIcon')}</button>
      <button type="button" class="small" id="${idPrefix}-icon-reset">${t('resetIcon')}</button>
      <input type="file" id="${idPrefix}-icon-file" accept="image/png,image/jpeg,image/webp,image/gif,image/bmp,image/x-icon,image/vnd.microsoft.icon,image/svg+xml,.ico" class="hidden">
    </div>
    <p class="kv icon-hint">${t('iconHint')}</p></div>`;
}
function wireIconPicker(m, idPrefix, getIcon, setIcon, fallbackHtml, onChange) {
  const preview = m.querySelector(`#${idPrefix}-icon-preview`);
  const fileInput = m.querySelector(`#${idPrefix}-icon-file`);
  const refresh = () => {
    const v = getIcon();
    preview.innerHTML = v ? `<img class="avatar icon-img" src="${esc(v)}" alt="">` : fallbackHtml();
    if (onChange) onChange(v);
  };
  m.querySelector(`#${idPrefix}-icon-change`).onclick = () => fileInput.click();
  m.querySelector(`#${idPrefix}-icon-reset`).onclick = () => { setIcon(''); refresh(); };
  fileInput.onchange = async () => {
    const file = fileInput.files && fileInput.files[0];
    fileInput.value = '';
    if (!file) return;
    try { setIcon(await processIconFile(file)); refresh(); toast(t('iconPicked')); }
    catch (e) { toast(e.message || t('iconBad')); }
  };
  refresh();
  return refresh;
}

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.remove('hidden');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.add('hidden'), 3200);
}
async function save() { await window.api.saveData(db); }
function catOf(p) { return db.categories.find(c => c.id === p.categoryId); }
function hasNew(p) { return p.latestTag && p.seenTag && p.latestTag !== p.seenTag; }

async function init() {
  db = await window.api.loadData();
  if (!db || !Array.isArray(db.projects)) {
    db = {
      projects: [],
      categories: PRESET_CATS.map(([name, color]) => ({ id: uid(), name, color, preset: true })),
      settings: { downloadFolder: '' },
    };
    await save();
  }
  db.settings = db.settings || { downloadFolder: '' };
  lang = db.settings.language === 'en' ? 'en' : 'zh';
  if (window.api.setLanguage) window.api.setLanguage(lang);
  applyStaticI18n();
  render();
  window.api.onDownloadProgress(({ id, done, total, speed, eta, filename }) => {
    currentDownloadId = id;
    lastProgress = { id, done, total, speed, eta, filename };
    const box = $('#progress'); box.classList.remove('hidden');
    const pct = total ? Math.min(100, Math.round(done / total * 100)) : 0;
    $('#progress-bar').style.width = pct + '%';
    let text = t('downloading', { name: filename });
    if (total) text += ' ' + pct + '% · ' + fmtMB(done) + ' / ' + fmtMB(total);
    else text += ' · ' + fmtMB(done);
    if (speed) text += ' · ' + fmtSpeed(speed);
    if (eta != null && eta > 0) {
      text += ' · ' + (eta >= 60
        ? t('remainingMin', { m: Math.floor(eta / 60), s: eta % 60 })
        : t('remaining', { s: eta }));
    }
    $('#progress-text').textContent = text;
    const dBox = $('#d-progress');
    if (dBox) {
      dBox.classList.remove('hidden');
      $('#d-progress-bar').style.width = pct + '%';
      $('#d-progress-text').textContent = text;
      if (total && done >= total) setTimeout(() => dBox.classList.add('hidden'), 900);
    }
    if (total && done >= total) setTimeout(() => box.classList.add('hidden'), 900);
  });
}

function visibleProjects() {
  const q = filter.q.trim().toLowerCase();
  return db.projects.filter(p => {
    if (filter.cat !== 'all' && p.categoryId !== filter.cat) return false;
    if (filter.fav && !p.favorite) return false;
    if (q) {
      const hay = [p.name, p.fullName, p.purpose, p.owner, p.authorName, (p.tags || []).join(' '), (p.topics || []).join(' '), p.language]
        .join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function render() {
  // sidebar
  const catList = $('#cat-list');
  const count = (id) => db.projects.filter(p => p.categoryId === id).length;
  catList.innerHTML =
    `<button class="nav-item ${filter.cat === 'all' ? 'active' : ''}" data-cat="all">${t('allProjects')}<span class="count">${db.projects.length}</span></button>` +
    db.categories.map(c =>
      `<button class="nav-item ${filter.cat === c.id ? 'active' : ''}" data-cat="${c.id}" title="${t('catHint')}">
         <span class="dot" style="background:${esc(c.color)}"></span>${esc(catLabel(c))}<span class="count">${count(c.id)}</span></button>`).join('');
  catList.querySelectorAll('[data-cat]').forEach(el => {
    el.onclick = () => { filter.cat = el.dataset.cat; render(); };
    el.oncontextmenu = (e) => { e.preventDefault(); if (el.dataset.cat !== 'all') showCategoryMenu(e.clientX, e.clientY, el.dataset.cat); };
  });

  const list = visibleProjects();
  const newCount = db.projects.filter(hasNew).length;
  $('#summary').textContent = t('collectedCount', { n: db.projects.length }) +
    (list.length !== db.projects.length ? t('showingCount', { n: list.length }) : '') +
    (newCount ? t('newCountSuffix', { n: newCount }) : '');
  $('#empty').classList.toggle('hidden', db.projects.length !== 0);
  $('#grid').innerHTML = list.map(p => {
    const c = catOf(p);
    const tutCount = (p.tutorials || []).length;
    const firstTag = userTags(p)[0];
    const title = p.fullName || p.name;
    return `<article class="card" data-id="${p.id}">
      <div class="top">
        ${cardIconHtml(p, 'avatar')}
        <div class="title-wrap"><h3>${esc(title)}</h3>
        <div class="author">${p.owner ? '@' + esc(p.owner) : t('manualCollected')}${p.authorName && p.authorName !== p.owner ? ' · ' + esc(p.authorName) : ''}</div></div>
        <button class="heart ${p.favorite ? 'on' : ''}" data-fav="${p.id}" title="${t('favorite')}">${p.favorite ? '♥' : '♡'}</button>
      </div>
      <p class="purpose">${esc(p.purpose || p.description || t('noPurpose'))}</p>
      <div class="meta-line">
        ${p.stars ? `<span>☆ ${fmtStars(p.stars)}</span>` : ''}
        ${p.language ? `<span>${esc(p.language)}</span>` : ''}
        ${p.license ? `<span>${esc(p.license)}</span>` : ''}
        ${tutCount ? `<span>▷ ${t('tutorialsCount', { n: tutCount })}</span>` : ''}
        ${hasNew(p) ? `<span class="badge-new">${t('newVersion', { tag: esc(p.latestTag) })}</span>` : ''}
      </div>
      <div class="chip-row">
        ${c ? `<span class="chip"><span class="dot" style="background:${esc(c.color)}"></span>${esc(catLabel(c))}</span>` : ''}
        ${p.latestTag ? `<span class="chip">${esc(p.latestTag)}</span>` : ''}
        ${firstTag ? `<span class="chip">#${esc(firstTag)}</span>` : ''}
      </div></article>`;
  }).join('');
  $('#grid').querySelectorAll('.card').forEach(el => el.onclick = () => openDetail(el.dataset.id));
  $('#grid').querySelectorAll('[data-fav]').forEach(btn => btn.onclick = async (e) => {
    e.stopPropagation();
    const p = db.projects.find(x => x.id === btn.dataset.fav);
    if (p) { p.favorite = !p.favorite; await save(); render(); }
  });
}

function openModal(html, wide, extraClass) {
  $('#modal-root').innerHTML = `<div class="modal-back"><div class="modal ${wide ? 'wide' : ''} ${extraClass || ''}">${html}</div></div>`;
  $('.modal-back').addEventListener('mousedown', (e) => { if (e.target.classList.contains('modal-back')) closeModal(); });
  return $('.modal');
}
function closeModal() { $('#modal-root').innerHTML = ''; }
function catOptions(sel) {
  return db.categories.map(c => `<option value="${c.id}" ${c.id === sel ? 'selected' : ''} >${esc(catLabel(c))}</option>`).join('');
}

function openAdd(initialTab) {
  const m = openModal(`
    <h2>${t('addTitle')}</h2>
    <div class="tabs">
      <button id="tab-gh" class="active">${t('tabGithub')}</button>
      <button id="tab-manual">${t('tabManual')}</button>
    </div>
    <div id="pane-gh">
      <div class="field"><label>${t('ghUrlLabel')}</label>
        <input id="gh-url" placeholder="https://github.com/owner/repo"></div>
      <button id="gh-parse" class="primary">${t('parse')}</button>
      <div id="gh-err" class="err"></div>
      <div id="gh-preview"></div>
    </div>
    <div id="pane-manual" class="hidden">
      <div class="field"><label>${t('nameReq')}</label><input id="m-name"></div>
      <div class="field"><label>${t('purposeLabel')}</label><input id="m-purpose" placeholder="${t('purposePh')}"></div>
      <div class="row">
        <div class="field"><label>${t('authorName')}</label><input id="m-author"></div>
        <div class="field"><label>${t('authorAccount')}</label><input id="m-owner"></div>
      </div>
      <div class="field"><label>${t('projectLink')}</label><input id="m-url" placeholder="https://…"></div>
      <div class="field"><label>${t('category')}</label><select id="m-cat">${catOptions()}</select></div>
      ${iconPickerHtml('m')}
      <div class="actions"><button id="m-cancel">${t('cancel')}</button><button id="m-save" class="primary">${t('saveToWall')}</button></div>
    </div>`);
  const tab = (gh) => {
    m.querySelector('#tab-gh').classList.toggle('active', gh);
    m.querySelector('#tab-manual').classList.toggle('active', !gh);
    m.querySelector('#pane-gh').classList.toggle('hidden', !gh);
    m.querySelector('#pane-manual').classList.toggle('hidden', gh);
  };
  m.querySelector('#tab-gh').onclick = () => tab(true);
  m.querySelector('#tab-manual').onclick = () => tab(false);
  if (initialTab === 'manual') tab(false);
  let manualIcon = '';
  wireIconPicker(m, 'm', () => manualIcon, (v) => { manualIcon = v; },
    () => '<span class="logo">▦</span>');
  m.querySelector('#m-cancel').onclick = closeModal;
  m.querySelector('#m-save').onclick = async () => {
    const name = m.querySelector('#m-name').value.trim();
    if (!name) return toast(t('fillName'));
    db.projects.unshift({
      id: uid(), source: 'manual', name,
      purpose: m.querySelector('#m-purpose').value.trim(),
      authorName: m.querySelector('#m-author').value.trim(),
      owner: m.querySelector('#m-owner').value.trim(),
      htmlUrl: m.querySelector('#m-url').value.trim(),
      categoryId: m.querySelector('#m-cat').value,
      status: '想试', // kept in data for compatibility; not shown in UI
      customIcon: manualIcon,
      tags: [], tutorials: [], releases: [], favorite: false,
      downloadedVersion: '', localPath: '', notes: '', referenceIdeas: '',
      createdAt: new Date().toISOString(),
    });
    await save(); closeModal(); render(); toast(t('collectedToast', { name }));
  };
  m.querySelector('#gh-parse').onclick = async () => {
    const url = m.querySelector('#gh-url').value.trim();
    const err = m.querySelector('#gh-err'); err.textContent = '';
    const btn = m.querySelector('#gh-parse'); btn.disabled = true; btn.textContent = t('parsing');
    try {
      const info = await window.api.parseGithub(url);
      if (db.projects.some(p => p.fullName && p.fullName.toLowerCase() === info.fullName.toLowerCase())) {
        err.textContent = t('dupInCabinet'); return;
      }
      const pv = m.querySelector('#gh-preview');
      pv.innerHTML = `<div class="preview">
          <b>${esc(info.fullName)}</b>　★ ${info.stars}${info.language ? '　' + esc(info.language) : ''}${info.license ? '　' + t('license') + ' ' + esc(info.license) : ''}<br>
          <span class="kv">${t('author')}:</span>${esc(info.authorName ? info.authorName + '（' + info.owner + '）' : info.owner)}<br>
          <span class="kv">${t('purposeLabel')}:</span>${esc(info.description || t('noDesc'))}<br>
          <span class="kv">${t('versions')}:</span>${info.releases.length ? t('recentVersions', { n: info.releases.length, tag: esc(info.latestTag) }) : t('noReleases')}
        </div>
        <div class="field"><label>${t('category')}</label><select id="gh-cat">${catOptions()}</select></div>
        <div class="field"><label>${t('purposeEdit')}</label><input id="gh-purpose" value="${esc(info.description)}"></div>
        <div class="actions"><button id="gh-cancel">${t('cancel')}</button>
        <button id="gh-save" class="primary">${t('saveToWall')}</button></div>`;
      pv.querySelector('#gh-cancel').onclick = closeModal;
      pv.querySelector('#gh-save').onclick = async () => {
        db.projects.unshift({
          ...info, id: uid(),
          purpose: pv.querySelector('#gh-purpose').value.trim(),
          categoryId: pv.querySelector('#gh-cat').value,
          status: '想试', // kept in data for compatibility; not shown in UI
          tags: [], tutorials: [], favorite: false,
          downloadedVersion: '', localPath: '', notes: '', referenceIdeas: '',
          seenTag: info.latestTag, createdAt: new Date().toISOString(),
        });
        await save(); closeModal(); render(); toast(t('collectedToast', { name: info.name }));
      };
    } catch (e) { err.textContent = e.message || String(e); }
    finally { btn.disabled = false; btn.textContent = t('parse'); }
  };
}


function defaultCategoryId() {
  if (filter.cat !== 'all' && db.categories.some(c => c.id === filter.cat)) return filter.cat;
  const other = db.categories.find(c => c.name === '其他');
  return (other || db.categories[0] || {}).id || '';
}
async function collectFromBar() {
  const input = $('#collect-url');
  const btn = $('#btn-collect');
  const msg = $('#collect-msg');
  const url = input.value.trim();
  msg.textContent = '';
  if (!url) { input.focus(); return; }
  btn.disabled = true; btn.textContent = t('collecting');
  try {
    const info = await window.api.parseGithub(url);
    const dup = db.projects.find(p => p.fullName && info.fullName &&
      p.fullName.toLowerCase() === info.fullName.toLowerCase());
    if (dup) {
      msg.textContent = t('dupMsg', { name: dup.name });
      toast(t('dupToast'));
      input.select();
      return;
    }
    const categoryId = defaultCategoryId();
    db.projects.unshift({
      ...info, id: uid(),
      purpose: info.description || '',
      categoryId, status: '想试',
      tags: [], tutorials: [], favorite: false,
      downloadedVersion: '', localPath: '', notes: '', referenceIdeas: '',
      seenTag: info.latestTag, createdAt: new Date().toISOString(),
    });
    await save();
    input.value = '';
    render();
    const cat = db.categories.find(c => c.id === categoryId);
    toast(cat ? t('collectedToCat', { name: info.name, cat: catLabel(cat) }) : t('collectedToast', { name: info.name }));
    input.focus();
  } catch (e) {
    msg.textContent = e.message || String(e);
  } finally {
    btn.disabled = false; btn.textContent = t('collect');
  }
}

async function ensureFolder() {
  if (db.settings.downloadFolder) return db.settings.downloadFolder;
  const folder = await window.api.pickFolder();
  if (folder) { db.settings.downloadFolder = folder; await save(); }
  return folder;
}
async function downloadInto(p, url, filename, versionTag) {
  const key = url + '|' + filename;
  if (activeDownloadKeys.has(key)) return toast(t('alreadyDownloading'));
  const folder = await ensureFolder();
  if (!folder) return;
  const id = uid();
  activeDownloadKeys.add(key);
  currentDownloadId = id;
  try {
    toast(t('downloadStart', { name: filename }));
    const r = await window.api.download({ id, url, filename, folder });
    // 2.0.3: downloads no longer record downloadedVersion/localPath on the
    // card (user moves files from desktop into his own folders); any legacy
    // values in storage are left untouched. save() persists record edits
    // collected before the download started.
    await save(); render();
    toast(t('downloadDone', { path: r.path }));
    openDetail(p.id, 'downloads');
  } catch (e) {
    $('#progress').classList.add('hidden');
    if (e && /已取消下载|Download cancelled/.test(e.message || '')) toast(t('cancelled'));
    else toast(t('downloadFail', { msg: e.message || e }));
  } finally {
    activeDownloadKeys.delete(key);
    if (currentDownloadId === id) currentDownloadId = null;
  }
}


// ---- 复制引用声明（2.1.0）：用到别人的开源项目时，一键生成致谢/声明文字，
// 带项目名、作者、许可证和原链接，Markdown / 纯文本两种格式，语言跟随界面。 ----
function attributionText(p, format) {
  const name = String(p.name || p.fullName || '').trim() || (lang === 'en' ? 'Untitled project' : '未命名项目');
  const rawUrl = String(p.htmlUrl || '').trim();
  const url = /^https?:\/\//i.test(rawUrl) ? rawUrl : '';
  const authorName = String(p.authorName || '').trim();
  const owner = String(p.owner || '').trim().replace(/^@/, '');
  let license = String(p.license || '').trim();
  if (/^(noassertion|unknown|未知)$/i.test(license)) license = '';
  const mdName = (format === 'md' && url) ? `[${name.replace(/[\[\]]/g, '')}](${url})` : name;
  const plainUrl = (format !== 'md' && url) ? url : '';
  if (lang === 'en') {
    let out = `This project references the open-source project ${mdName}`;
    if (plainUrl) out += ` (${plainUrl})`;
    if (authorName && owner && authorName !== owner) out += ` by ${authorName} (@${owner})`;
    else if (authorName) out += ` by ${authorName}`;
    else if (owner) out += ` by @${owner}`;
    if (license) out += `, licensed under ${license}`;
    out += (authorName || owner) ? '. Thanks to the author.' : '. Acknowledged with thanks.';
    return out;
  }
  let out = `本项目参考了开源项目 ${mdName}`;
  if (plainUrl) out += `（${plainUrl}）`;
  if (authorName && owner && authorName !== owner) out += `，作者 ${authorName}（@${owner}）`;
  else if (authorName) out += `，作者 ${authorName}`;
  else if (owner) out += `，作者 @${owner}`;
  if (license) out += `，许可证 ${license}`;
  out += '，特此致谢。';
  return out;
}
async function copyTextToClipboard(text) {
  // WebView2 里 navigator.clipboard 一般可用；不可用时退回临时 textarea + execCommand。
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* fall through */ }
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.focus(); ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
  ta.remove();
  return ok;
}
// 预览浮层叠在详情弹窗内部，关闭后回到详情，未保存的记录修改不丢。
function openAttribution(m, p) {
  m.querySelectorAll('.attr-overlay').forEach(el => el.remove());
  let format = 'md';
  const overlay = document.createElement('div');
  overlay.className = 'attr-overlay';
  overlay.innerHTML = `<div class="attr-card" role="dialog" aria-label="${esc(t('attributionTitle'))}">
      <h3>${t('attributionTitle')}</h3>
      <p class="kv attr-hint">${t('attributionHint')}</p>
      <div class="tabs attr-tabs">
        <button type="button" data-attr-fmt="md" class="active">${t('formatMarkdown')}</button>
        <button type="button" data-attr-fmt="plain">${t('formatPlain')}</button>
      </div>
      <textarea id="attr-text" readonly rows="4"></textarea>
      <div class="actions">
        <button type="button" id="attr-close">${t('close')}</button>
        <button type="button" id="attr-copy" class="primary">${t('copy')}</button>
      </div>
    </div>`;
  m.appendChild(overlay);
  const textEl = overlay.querySelector('#attr-text');
  const renderText = () => { textEl.value = attributionText(p, format); };
  renderText();
  overlay.querySelectorAll('[data-attr-fmt]').forEach(btn => btn.onclick = () => {
    format = btn.dataset.attrFmt;
    overlay.querySelectorAll('[data-attr-fmt]').forEach(b => b.classList.toggle('active', b === btn));
    renderText();
  });
  const close = () => overlay.remove();
  overlay.querySelector('#attr-close').onclick = close;
  overlay.addEventListener('mousedown', (e) => { if (e.target === overlay) close(); });
  overlay.querySelector('#attr-copy').onclick = async () => {
    if (await copyTextToClipboard(textEl.value)) { close(); toast(t('attributionCopied')); }
    else { textEl.focus(); textEl.select(); toast(t('attributionCopyFail')); }
  };
  textEl.focus(); textEl.select();
}

function openDetail(id, initialTab) {
  const p = db.projects.find(x => x.id === id);
  if (!p) return;
  // Default to 版本下载 (user preference, 2.0.2): opening a card lands on
  // downloads; category/tags/purpose edits are in the 我的记录 tab, and the
  // sticky footer keeps 保存记录 reachable from any tab.
  detailTab = ['downloads', 'tutorials', 'records'].includes(initialTab) ? initialTab : 'downloads';
  const relCount = (p.releases || []).length;
  const tutCount = (p.tutorials || []).length;
  const versions = (p.releases || []).map(r => `
    <div class="version">
      <div class="vtop"><span class="tag">${esc(r.tag)}</span>
        ${r.prerelease ? `<span class="chip">${t('prerelease')}</span>` : ''}
        <span class="date">${esc((r.publishedAt || '').slice(0, 10))}</span></div>
      ${(r.assets || []).map((a, i) => `<div class="asset"><span class="name">${esc(a.name)}</span>
        <span class="size">${fmtSize(a.size)}</span>
        <button class="small" data-dl="${esc(r.tag)}|${i}">${t('download')}</button></div>`).join('')}
      <div class="asset"><span class="name">${t('sourceZip')}</span>
        <button class="small" data-src="${esc(r.tag)}">${t('download')}</button></div>
    </div>`).join('');
  const tuts = (p.tutorials || []).map((tut, i) => `
    <div class="tut"><a data-tut="${i}">${esc(tut.title || tut.url)}</a>
      <button class="small danger" data-tut-del="${i}">${t('delete')}</button></div>`).join('');
  const m = openModal(`
    <div class="detail-head">
      <div class="detail-title-row"><span id="d-head-icon">${cardIconHtml(p, 'avatar detail-avatar')}</span>
      <h2>${p.favorite ? '<span class="fav">♥</span> ' : ''}${esc(p.name)}
        ${hasNew(p) ? `<span class="badge-new" style="position:static">${t('newVersion', { tag: esc(p.latestTag) })}</span>` : ''}</h2>
      <p class="kv">${t('author')}: ${esc(p.authorName ? p.authorName + '（' + p.owner + '）' : (p.owner || '—'))}
        ${p.stars ? '　★ ' + p.stars : ''}${p.language ? '　' + esc(p.language) : ''}${p.license ? '　' + t('license') + ' ' + esc(p.license) : ''}
        ${p.htmlUrl ? `　<a href="#" id="d-open-site">${t('openHome')}</a>` : ''}
        <a href="#" id="d-attr-head">${t('copyAttribution')}</a></p></div>
      <div class="tabs detail-tabs" role="tablist">
        <button type="button" role="tab" data-tab="downloads">${t('tabDownloads')} (${relCount})</button>
        <button type="button" role="tab" data-tab="tutorials">${t('tabTutorials')} (${tutCount})</button>
        <button type="button" role="tab" data-tab="records">${t('myRecords')}</button>
      </div>
    </div>
    <div class="detail-body">
      <div class="detail-pane" data-pane="downloads">
        <p class="kv">${t('downloadTo')}${esc(db.settings.downloadFolder || t('noFolderYet'))}
          <button class="small" id="d-folder">${t('changeFolder')}</button></p>
        <div id="d-progress" class="d-progress hidden">
          <div class="d-progress-track"><div id="d-progress-bar"></div></div>
          <div class="d-progress-row"><span id="d-progress-text"></span>
            <button type="button" class="small danger" id="d-cancel-download">${t('cancelDownload')}</button></div>
        </div>
        ${versions || `<p class="kv">${t('noVersions')}</p>`}
        ${p.sourceZipUrl ? `<div class="asset"><span class="name">${t('latestSource', { branch: esc(p.defaultBranch || 'main') })}</span>
          <button class="small" id="d-src-latest">${t('download')}</button></div>` : ''}
      </div>
      <div class="detail-pane" data-pane="tutorials">
        ${tuts || `<p class="kv">${t('noTutorials')}</p>`}
        <div class="row"><div class="field"><input id="d-tut-url" placeholder="${t('tutPh')}"></div>
          <button id="d-tut-add" style="flex:0 0 auto">${t('addTutorial')}</button></div>
      </div>
      <div class="detail-pane" data-pane="records">
        ${iconPickerHtml('d')}
        <div class="field"><label>${t('category')}</label><select id="d-cat">${catOptions(p.categoryId)}</select></div>
        <div class="field"><label>${t('myTags')}</label><input id="d-tags" value="${esc(userTags(p).join(', '))}"></div>
        <div class="field"><label>${t('purposeLabel')}</label><input id="d-purpose" value="${esc(p.purpose || '')}"></div>
        <label class="check"><input type="checkbox" id="d-fav" ${p.favorite ? 'checked' : ''}> ${t('favorite')} ♥</label>
        ${(p.topics || []).length ? `<p class="kv">${t('githubTags')}: ${p.topics.map(x => '#' + esc(x)).join(' ')}</p>` : ''}
        <div class="field"><label>${t('deployNotes')}</label>
          <textarea id="d-notes">${esc(p.notes || '')}</textarea></div>
        <div class="field"><label>${t('refIdeas')}</label>
          <textarea id="d-ref">${esc(p.referenceIdeas || '')}</textarea></div>
        <div class="field attr-block"><label>${t('attributionTitle')}</label>
          <p class="kv attr-hint">${t('attributionHint')}</p>
          <button type="button" class="small" id="d-attr">📋 ${t('copyAttribution')}</button></div>
      </div>
    </div>
    <div class="actions detail-footer">
      <button id="d-delete" class="danger">${t('deleteCard')}</button>
      ${p.source === 'github' ? `<button id="d-refresh">${t('refreshProject')}</button>` : ''}
      <button id="d-close">${t('close')}</button>
      <button id="d-save" class="primary">${t('saveRecord')}</button>
    </div>`, true, 'detail-modal');
  // Tab switching only toggles pane visibility; all panes stay in the DOM,
  // so unsaved edits in other tabs are preserved.
  const showTab = (name) => {
    detailTab = name;
    m.querySelectorAll('[data-tab]').forEach(b => {
      const on = b.dataset.tab === name;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    m.querySelectorAll('[data-pane]').forEach(pane =>
      pane.classList.toggle('hidden', pane.dataset.pane !== name));
    const body = m.querySelector('.detail-body');
    if (body) body.scrollTop = 0;
  };
  m.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => showTab(b.dataset.tab));
  showTab(detailTab);
  // 图标改动先放在待保存变量里，点「保存记录」（或其它会 collect 的操作）才写进卡片；
  // 直接关闭则不生效，和其它记录字段一致。切标签不丢。
  let pendingIcon = validCustomIcon(p);
  wireIconPicker(m, 'd', () => pendingIcon, (v) => { pendingIcon = v; },
    () => cardIconHtml({ avatarUrl: p.avatarUrl }, 'avatar icon-img'),
    (v) => {
      const head = m.querySelector('#d-head-icon');
      if (head) head.innerHTML = v
        ? `<img class="avatar detail-avatar" src="${esc(v)}" alt="">`
        : cardIconHtml({ avatarUrl: p.avatarUrl }, 'avatar detail-avatar');
    });
  const collect = () => {
    if (pendingIcon) p.customIcon = pendingIcon; else delete p.customIcon;
    p.purpose = m.querySelector('#d-purpose').value.trim();
    p.categoryId = m.querySelector('#d-cat').value;
    // p.status intentionally untouched: hidden from UI, kept for data compatibility.
    p.tags = m.querySelector('#d-tags').value.split(/[,，]/).map(s => s.trim()).filter(Boolean);
    p.favorite = m.querySelector('#d-fav').checked;
    // p.downloadedVersion / p.localPath intentionally untouched (2.0.3):
    // hidden from UI, legacy values preserved for data compatibility.
    p.notes = m.querySelector('#d-notes').value;
    p.referenceIdeas = m.querySelector('#d-ref').value;
    if (p.latestTag) p.seenTag = p.latestTag;
  };
  m.querySelector('#d-close').onclick = closeModal;
  m.querySelector('#d-save').onclick = async () => { collect(); await save(); closeModal(); render(); toast(t('recordSaved')); };
  m.querySelector('#d-delete').onclick = async () => {
    if (!confirm(t('confirmDelete', { name: p.name }))) return;
    db.projects = db.projects.filter(x => x.id !== p.id);
    await save(); closeModal(); render(); toast(t('deleted'));
  };
  const site = m.querySelector('#d-open-site');
  if (site) site.onclick = (e) => { e.preventDefault(); window.api.openExternal(p.htmlUrl); };
  const attrHead = m.querySelector('#d-attr-head');
  if (attrHead) attrHead.onclick = (e) => { e.preventDefault(); openAttribution(m, p); };
  const attrBtn = m.querySelector('#d-attr');
  if (attrBtn) attrBtn.onclick = () => openAttribution(m, p);
  m.querySelector('#d-folder').onclick = async () => {
    const f = await window.api.pickFolder();
    if (f) { db.settings.downloadFolder = f; await save(); collect(); openDetail(p.id, 'downloads'); }
  };
  const cancelBtn = m.querySelector('#d-cancel-download');
  if (cancelBtn) cancelBtn.onclick = async () => {
    if (currentDownloadId && window.api.cancelDownload) {
      cancelBtn.disabled = true;
      await window.api.cancelDownload(currentDownloadId);
      setTimeout(() => { cancelBtn.disabled = false; }, 600);
    }
  };
  m.querySelectorAll('[data-dl]').forEach(btn => btn.onclick = () => {
    const [tag, i] = btn.dataset.dl.split('|');
    const rel = p.releases.find(r => r.tag === tag);
    const asset = rel.assets[Number(i)];
    collect(); downloadInto(p, asset.downloadUrl, asset.name, tag);
  });
  m.querySelectorAll('[data-src]').forEach(btn => btn.onclick = () => {
    const rel = p.releases.find(r => r.tag === btn.dataset.src);
    collect(); downloadInto(p, rel.zipUrl, `${p.name}-${rel.tag}-source.zip`, rel.tag);
  });
  const srcLatest = m.querySelector('#d-src-latest');
  if (srcLatest) srcLatest.onclick = () => { collect(); downloadInto(p, p.sourceZipUrl, `${p.name}-source.zip`, ''); };
  m.querySelectorAll('[data-tut]').forEach(a => a.onclick = () => window.api.openExternal(p.tutorials[Number(a.dataset.tut)].url));
  m.querySelectorAll('[data-tut-del]').forEach(btn => btn.onclick = async () => {
    collect(); p.tutorials.splice(Number(btn.dataset.tutDel), 1);
    await save(); openDetail(p.id, 'tutorials');
  });
  m.querySelector('#d-tut-add').onclick = async () => {
    const url = m.querySelector('#d-tut-url').value.trim();
    if (!/^https:\/\//i.test(url)) return toast(t('tutHttps'));
    collect();
    const title = await window.api.tutorialTitle(url);
    p.tutorials = p.tutorials || [];
    p.tutorials.push({ url, title: title || url });
    await save(); openDetail(p.id, 'tutorials'); toast(t('tutAdded'));
  };
  const refreshBtn = m.querySelector('#d-refresh');
  if (refreshBtn) refreshBtn.onclick = async () => {
    const keepTab = detailTab;
    collect();
    try {
      const info = await window.api.parseGithub(p.htmlUrl || p.fullName);
      Object.assign(p, info, { purpose: p.purpose || info.description });
      await save(); render(); openDetail(p.id, keepTab); toast(t('refreshed'));
    } catch (e) { toast(e.message || String(e)); }
  };
}

// ---- 2.1.1: 分类右键菜单（重命名/向上移动/向下移动/更改颜色/删除分类）----
// 分类顺序就是 db.categories 数组顺序，移动后 save() 落盘，重启保持。
function closeCategoryMenu() {
  const old = document.querySelector('.ctx-menu');
  if (old) old.remove();
  document.removeEventListener('mousedown', onMenuOutside, true);
  document.removeEventListener('keydown', onMenuKey, true);
  window.removeEventListener('resize', closeCategoryMenu);
  window.removeEventListener('scroll', closeCategoryMenu, true);
}
function onMenuOutside(e) {
  if (!e.target.closest('.ctx-menu')) closeCategoryMenu();
}
function onMenuKey(e) {
  if (e.key === 'Escape') closeCategoryMenu();
}
function showCategoryMenu(x, y, id) {
  closeCategoryMenu();
  const c = db.categories.find(v => v.id === id);
  if (!c) return;
  const menu = document.createElement('div');
  menu.className = 'ctx-menu';
  menu.innerHTML = `
    <button data-act="rename">${t('renameCat')}</button>
    <button data-act="up">${t('moveUp')}</button>
    <button data-act="down">${t('moveDown')}</button>
    <button data-act="color">${t('changeColor')}</button>
    <div class="ctx-sep"></div>
    <button data-act="delete" class="danger">${t('deleteCat')}</button>`;
  document.body.appendChild(menu);
  // 贴着鼠标位置弹出，超出窗口边缘时往回收
  const r = menu.getBoundingClientRect();
  menu.style.left = Math.max(4, Math.min(x, window.innerWidth - r.width - 4)) + 'px';
  menu.style.top = Math.max(4, Math.min(y, window.innerHeight - r.height - 4)) + 'px';
  menu.querySelectorAll('button').forEach(btn => {
    btn.onclick = async () => {
      const act = btn.dataset.act;
      closeCategoryMenu();
      if (act === 'rename') editCategory(id, 'name');
      else if (act === 'color') editCategory(id, 'color');
      else if (act === 'up') await moveCategory(id, -1);
      else if (act === 'down') await moveCategory(id, 1);
      else if (act === 'delete') await deleteCategory(id);
    };
  });
  document.addEventListener('mousedown', onMenuOutside, true);
  document.addEventListener('keydown', onMenuKey, true);
  window.addEventListener('resize', closeCategoryMenu);
  window.addEventListener('scroll', closeCategoryMenu, true);
}
// 循环移动：最上面的向上移跑到最下面，最下面的向下移跑到最上面
async function moveCategory(id, dir) {
  const arr = db.categories;
  const i = arr.findIndex(x => x.id === id);
  if (i < 0 || arr.length < 2) return;
  const j = (i + dir + arr.length) % arr.length;
  const [item] = arr.splice(i, 1);
  arr.splice(j, 0, item);
  await save(); render();
}
async function deleteCategory(id) {
  const c = db.categories.find(x => x.id === id);
  if (!c) return;
  if (!confirm(t('confirmDeleteCat', { name: catLabel(c) }))) return;
  const fallback = db.categories.find(x => x.id !== id);
  db.projects.forEach(p => { if (p.categoryId === id) p.categoryId = fallback ? fallback.id : ''; });
  db.categories = db.categories.filter(x => x.id !== id);
  if (filter.cat === id) filter.cat = 'all';
  await save(); closeModal(); render();
}

function editCategory(id, focus) {
  const c = db.categories.find(x => x.id === id);
  if (!c) return;
  const m = openModal(`
    <h2>${t('editCat')}</h2>
    <div class="field"><label>${t('name')}</label><input id="c-name" value="${esc(c.name)}"></div>
    <div class="field"><label>${t('color')}</label><input id="c-color" type="color" value="${esc(c.color)}"></div>
    <div class="actions"><button id="c-del" class="danger">${t('deleteCat')}</button>
      <button id="c-cancel">${t('cancel')}</button><button id="c-save" class="primary">${t('save')}</button></div>`);
  const focusEl = m.querySelector(focus === 'color' ? '#c-color' : '#c-name');
  focusEl.focus();
  if (focus !== 'color') focusEl.select();
  m.querySelector('#c-cancel').onclick = closeModal;
  m.querySelector('#c-save').onclick = async () => {
    c.name = m.querySelector('#c-name').value.trim() || c.name;
    c.color = m.querySelector('#c-color').value;
    await save(); closeModal(); render();
  };
  m.querySelector('#c-del').onclick = () => deleteCategory(id);
}

async function openSettings() {
  const st = await window.api.tokenStatus();
  const m = openModal(`
    <h2>${t('settingsTitle')}</h2>
    <div class="field"><label>${t('language')}</label>
      <select id="s-lang"><option value="zh" ${lang === 'zh' ? 'selected' : ''}>中文</option>
      <option value="en" ${lang === 'en' ? 'selected' : ''}>English</option></select></div>
    <div class="field"><label>${t('downloadFolder')}</label>
      <div class="row"><input id="s-folder" value="${esc(db.settings.downloadFolder || '')}" placeholder="${t('folderPh')}">
      <button id="s-pick" style="flex:0 0 auto">${t('pickFolder')}</button></div>
      <p class="kv">${t('folderHint')}</p></div>
    <div class="field"><label>${t('tokenLabel')}</label>
      <input id="s-token" type="password" placeholder="${st.hasToken ? t('tokenSavedPh') : t('tokenPh')}">
      <p class="kv">${t('tokenHint', { enc: st.encrypted ? t('tokenEnc') : '' })}</p></div>
    <div class="actions">
      ${st.hasToken ? `<button id="s-token-clear" class="danger">${t('clearToken')}</button>` : ''}
      <button id="s-cancel">${t('cancel')}</button><button id="s-save" class="primary">${t('saveSettings')}</button></div>`);
  m.querySelector('#s-cancel').onclick = closeModal;
  m.querySelector('#s-pick').onclick = async () => {
    const f = await window.api.pickFolder();
    if (f) m.querySelector('#s-folder').value = f;
  };
  const clear = m.querySelector('#s-token-clear');
  if (clear) clear.onclick = async () => { await window.api.setToken(''); closeModal(); toast(t('tokenCleared')); };
  m.querySelector('#s-save').onclick = async () => {
    db.settings.downloadFolder = m.querySelector('#s-folder').value.trim();
    const newLang = m.querySelector('#s-lang').value;
    const token = m.querySelector('#s-token').value.trim();
    if (token) await window.api.setToken(token);
    await save(); closeModal(); await setLanguage(newLang, true); toast(t('settingsSaved'));
  };
}

async function refreshAll() {
  const gh = db.projects.filter(p => p.source === 'github');
  if (!gh.length) return toast(t('noGh'));
  const btn = $('#btn-refresh'); btn.disabled = true; btn.textContent = t('checking');
  let updated = 0, failed = 0;
  for (const p of gh) {
    try {
      const info = await window.api.parseGithub(p.htmlUrl || p.fullName);
      const hadNew = info.latestTag && p.seenTag && info.latestTag !== p.seenTag;
      Object.assign(p, info, { purpose: p.purpose || info.description });
      if (hadNew) updated++;
    } catch { failed++; }
  }
  await save(); render();
  btn.disabled = false; btn.textContent = t('checkUpdates');
  toast((updated ? t('foundNew', { n: updated }) : t('noNew')) +
    (failed ? t('failedSuffix', { n: failed }) : ''));
}

document.addEventListener('DOMContentLoaded', () => {
  init();
  $('#search').addEventListener('input', (e) => { filter.q = e.target.value; render(); });
  $('#fav-only').addEventListener('change', (e) => { filter.fav = e.target.checked; render(); });
  $('#btn-collect').onclick = collectFromBar;
  $('#collect-url').addEventListener('keydown', (e) => { if (e.key === 'Enter') collectFromBar(); });
  $('#btn-manual').onclick = () => openAdd('manual');
  $('#btn-refresh').onclick = refreshAll;
  $('#btn-cancel-download').onclick = async () => {
    if (currentDownloadId && window.api.cancelDownload) {
      $('#btn-cancel-download').disabled = true;
      await window.api.cancelDownload(currentDownloadId);
      setTimeout(() => { $('#btn-cancel-download').disabled = false; }, 600);
    }
  };
  $('#btn-settings').onclick = openSettings;
  $('#btn-add-cat').onclick = async () => {
    const name = prompt(t('newCatPrompt'));
    if (!name || !name.trim()) return;
    db.categories.push({ id: uid(), name: name.trim(), color: '#2563eb' });
    await save(); render();
  };
  $('#lang-select').addEventListener('change', (e) => setLanguage(e.target.value, true));
  if (window.api.onLanguageSet) window.api.onLanguageSet((v) => setLanguage(v, true));
  if (window.api.onMenuAction) window.api.onMenuAction((action) => {
    if (action === 'export') $('#btn-export').click();
    else if (action === 'import') $('#btn-import').click();
    else if (action === 'settings') openSettings();
    else if (action === 'collect') $('#collect-url').focus();
  });
  $('#btn-export').onclick = async () => {
    const r = await window.api.exportData(db);
    if (r.ok) toast(t('exportDone', { path: r.path }));
  };
  $('#btn-import').onclick = async () => {
    try {
      const r = await window.api.importData();
      if (!r.ok) return;
      if (!confirm(t('importConfirm'))) return;
      db = r.data; db.settings = db.settings || { downloadFolder: '' };
      await save(); await setLanguage(db.settings.language || lang, false); toast(t('imported'));
    } catch (e) { toast(t('importFail', { msg: e.message || e })); }
  };
});
