// 开源项目收纳管理器 — Rust/Tauri edition (2.1.0), by Sinheo.
// Interface is rendered by Windows' built-in WebView2 component (no
// bundled browser engine, no Chrome, no console window). All real work
// — GitHub API parsing, downloads, data files, token storage — is Rust.
// Parsing uses GitHub's official REST API; no AI anywhere.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use futures_util::StreamExt;
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::collections::HashMap;
use std::io::Write;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};
use tauri::menu::{CheckMenuItem, Menu, MenuItem, PredefinedMenuItem, Submenu};
use tauri::{AppHandle, Emitter, Manager, State};

mod helpers;
use helpers::{eta_seconds, is_https_url, parse_github_url, sanitize_filename, SpeedTracker};

// ---------------------------------------------------------------- state
pub struct AppState {
    lang: Mutex<String>,
    downloads: Mutex<HashMap<String, DownloadState>>,
    zoom: Mutex<f64>,
}
struct DownloadState {
    url: String,
    cancelled: Arc<AtomicBool>,
}
impl AppState {
    fn lang(&self) -> String {
        self.lang.lock().unwrap().clone()
    }
}

// ---------------------------------------------------------------- i18n (native side)
struct Mt {
    title: &'static str, file: &'static str, collect: &'static str, export: &'static str,
    import: &'static str, settings: &'static str, quit: &'static str, edit: &'static str,
    undo: &'static str, redo: &'static str, cut: &'static str, copy: &'static str,
    paste: &'static str, select_all: &'static str, view: &'static str, reload: &'static str,
    zoom_in: &'static str, zoom_out: &'static str, zoom_reset: &'static str,
    fullscreen: &'static str, window: &'static str, minimize: &'static str, close: &'static str,
    language: &'static str, help: &'static str, about: &'static str, about_text: &'static str, author_home: &'static str,
    export_title: &'static str, import_title: &'static str, backup_name: &'static str,
    backup_filter: &'static str, invalid_backup: &'static str, pick_folder: &'static str,
    not_github: &'static str, https_only: &'static str, https_download: &'static str,
    download_http: &'static str, no_folder: &'static str, cancelled: &'static str,
    already_downloading: &'static str,
}
fn mt(lang: &str) -> Mt {
    if lang == "en" {
        Mt {
            title: "Open Source Manager", file: "File", collect: "Collect a project",
            export: "Export backup", import: "Import backup", settings: "Settings", quit: "Quit",
            edit: "Edit", undo: "Undo", redo: "Redo", cut: "Cut", copy: "Copy", paste: "Paste",
            select_all: "Select All", view: "View", reload: "Reload", zoom_in: "Zoom In",
            zoom_out: "Zoom Out", zoom_reset: "Actual Size", fullscreen: "Full Screen",
            window: "Window", minimize: "Minimize", close: "Close", language: "Language",
            help: "Help", about: "About",
            about_text: "Open Source Manager 2.1.0\nCollect GitHub open-source projects as categorized cards. Parsing uses the official GitHub API — no AI needed.\n\nAuthor: Sinheo\nGitHub: https://github.com/Sinheo/Sinheo-OpenSourceManager\n© 2026 Sinheo · MIT License",
            author_home: "Project on GitHub",
            export_title: "Export backup", import_title: "Import backup",
            backup_name: "open-source-manager-backup.json", backup_filter: "JSON backup",
            invalid_backup: "This file is not a valid backup.", pick_folder: "Choose download folder",
            not_github: "That does not look like a GitHub project link. Paste a link like https://github.com/owner/repo.",
            https_only: "Only https links can be opened.",
            https_download: "Only https download links are allowed.",
            download_http: "Download failed, server returned ",
            no_folder: "Please choose a download folder first.",
            cancelled: "Download cancelled",
            already_downloading: "This file is already downloading.",
        }
    } else {
        Mt {
            title: "开源项目收纳管理器", file: "文件", collect: "收纳项目",
            export: "导出备份", import: "导入备份", settings: "设置", quit: "退出",
            edit: "编辑", undo: "撤销", redo: "重做", cut: "剪切", copy: "复制", paste: "粘贴",
            select_all: "全选", view: "查看", reload: "重新加载", zoom_in: "放大",
            zoom_out: "缩小", zoom_reset: "实际大小", fullscreen: "全屏",
            window: "窗口", minimize: "最小化", close: "关闭", language: "语言",
            help: "帮助", about: "关于",
            about_text: "开源项目收纳管理器 2.1.0\n把 GitHub 开源项目收成可分类的卡片。解析走 GitHub 官方接口，不需要 AI。\n\n作者：Sinheo（楚星河）\nGitHub：https://github.com/Sinheo/Sinheo-OpenSourceManager\n© 2026 Sinheo · MIT 许可证",
            author_home: "项目 GitHub 仓库",
            export_title: "导出备份", import_title: "导入备份",
            backup_name: "开源项目收纳备份.json", backup_filter: "JSON 备份",
            invalid_backup: "这个文件不是有效的收纳备份。", pick_folder: "选择下载保存文件夹",
            not_github: "没有认出这是 GitHub 项目链接，请粘贴形如 https://github.com/作者/项目 的链接。",
            https_only: "只打开 https 链接。",
            https_download: "只允许 https 下载链接。",
            download_http: "下载失败，服务器返回 ",
            no_folder: "请先选择下载保存文件夹。",
            cancelled: "已取消下载",
            already_downloading: "这个文件正在下载中。",
        }
    }
}

fn now_iso() -> String {
    let secs = SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_secs()).unwrap_or(0) as i64;
    let (days, rem) = (secs.div_euclid(86400), secs.rem_euclid(86400));
    // civil-from-days (Howard Hinnant's algorithm)
    let z = days + 719468;
    let era = z.div_euclid(146097);
    let doe = z.rem_euclid(146097);
    let yoe = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365;
    let y = yoe + era * 400;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153;
    let d = doy - (153 * mp + 2) / 5 + 1;
    let m = if mp < 10 { mp + 3 } else { mp - 9 };
    let y = if m <= 2 { y + 1 } else { y };
    format!(
        "{y:04}-{m:02}-{d:02}T{:02}:{:02}:{:02}.000Z",
        rem / 3600,
        (rem % 3600) / 60,
        rem % 60
    )
}

// ---------------------------------------------------------------- data + migration
fn data_file(app: &AppHandle) -> PathBuf {
    app.path()
        .app_data_dir()
        .unwrap_or_else(|_| PathBuf::from("."))
        .join("data.json")
}

/// Electron edition kept data.json in its userData dir:
/// %APPDATA%\开源项目收纳管理器\data.json (productName), with a few
/// plausible variants depending on how it was packaged.
fn electron_data_candidates() -> Vec<PathBuf> {
    let mut out = Vec::new();
    if let Ok(appdata) = std::env::var("APPDATA") {
        for name in ["开源项目收纳管理器", "open-source-manager", "Open Source Manager"] {
            out.push(PathBuf::from(&appdata).join(name).join("data.json"));
        }
    }
    out
}

fn read_json_file(p: &Path) -> Option<Value> {
    let text = std::fs::read_to_string(p).ok()?;
    serde_json::from_str(&text).ok()
}
fn project_count(v: &Value) -> usize {
    v.get("projects").and_then(|p| p.as_array()).map(|a| a.len()).unwrap_or(0)
}

fn write_data_file(app: &AppHandle, data: &Value) -> Result<(), String> {
    let file = data_file(app);
    if let Some(dir) = file.parent() {
        std::fs::create_dir_all(dir).map_err(|e| e.to_string())?;
    }
    let tmp = file.with_extension("json.tmp");
    std::fs::write(&tmp, serde_json::to_string_pretty(data).map_err(|e| e.to_string())?)
        .map_err(|e| e.to_string())?;
    std::fs::rename(&tmp, &file).map_err(|e| e.to_string())
}

#[tauri::command]
fn load_data(app: AppHandle) -> Option<Value> {
    let own = read_json_file(&data_file(&app));
    let own_count = own.as_ref().map(project_count).unwrap_or(0);
    if own_count > 0 {
        return own;
    }
    // First run (or empty cabinet): migrate the Electron edition's data
    // if it has projects. The old file is copied, never deleted.
    for cand in electron_data_candidates() {
        if let Some(old) = read_json_file(&cand) {
            if project_count(&old) > 0 {
                let _ = write_data_file(&app, &old);
                migrate_token(&cand);
                return Some(old);
            }
        }
    }
    own
}

#[tauri::command]
fn save_data(app: AppHandle, data: Value) -> Result<bool, String> {
    write_data_file(&app, &data)?;
    Ok(true)
}

#[derive(Serialize)]
struct ExportResult {
    ok: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    path: Option<String>,
}
#[derive(Serialize)]
struct ImportResult {
    ok: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    data: Option<Value>,
}

#[tauri::command]
async fn export_data(app: AppHandle, state: State<'_, AppState>, data: Value) -> Result<ExportResult, String> {
    let l = mt(&state.lang());
    let _ = &app;
    let picked = tauri::async_runtime::spawn_blocking(move || {
        rfd::FileDialog::new()
            .set_title(l.export_title)
            .set_file_name(l.backup_name)
            .add_filter(l.backup_filter, &["json"])
            .save_file()
    })
    .await
    .map_err(|e| e.to_string())?;
    match picked {
        Some(path) => {
            std::fs::write(&path, serde_json::to_string_pretty(&data).map_err(|e| e.to_string())?)
                .map_err(|e| e.to_string())?;
            Ok(ExportResult { ok: true, path: Some(path.to_string_lossy().into_owned()) })
        }
        None => Ok(ExportResult { ok: false, path: None }),
    }
}

#[tauri::command]
async fn import_data(app: AppHandle, state: State<'_, AppState>) -> Result<ImportResult, String> {
    let l = mt(&state.lang());
    let _ = &app;
    let picked = tauri::async_runtime::spawn_blocking(move || {
        rfd::FileDialog::new()
            .set_title(l.import_title)
            .add_filter(l.backup_filter, &["json"])
            .pick_file()
    })
    .await
    .map_err(|e| e.to_string())?;
    match picked {
        Some(path) => {
            let data = read_json_file(&path).ok_or_else(|| l.invalid_backup.to_string())?;
            let valid = data.get("projects").map(|v| v.is_array()).unwrap_or(false)
                && data.get("categories").map(|v| v.is_array()).unwrap_or(false);
            if !valid {
                return Err(l.invalid_backup.to_string());
            }
            Ok(ImportResult { ok: true, data: Some(data) })
        }
        None => Ok(ImportResult { ok: false, data: None }),
    }
}

// ---------------------------------------------------------------- token (Windows Credential Manager)
const TOKEN_SERVICE: &str = "com.opensourcemanager.app";
const TOKEN_USER: &str = "github-token";
fn token_entry() -> Result<keyring::Entry, String> {
    keyring::Entry::new(TOKEN_SERVICE, TOKEN_USER).map_err(|e| e.to_string())
}
fn read_token() -> String {
    token_entry()
        .and_then(|e| e.get_password().map_err(|e| e.to_string()))
        .unwrap_or_default()
}

/// Best-effort: Electron stored the token DPAPI-encrypted in
/// github-token.bin next to data.json. Try to decrypt and move it into
/// the Credential Manager. Failure just means re-entering it in Settings.
fn migrate_token(electron_data_file: &Path) {
    if !read_token().is_empty() {
        return;
    }
    let Some(dir) = electron_data_file.parent() else { return };
    let Ok(blob) = std::fs::read(dir.join("github-token.bin")) else { return };
    if let Some(token) = dpapi_decrypt(&blob) {
        let token = token.trim().to_string();
        if !token.is_empty() {
            if let Ok(entry) = token_entry() {
                let _ = entry.set_password(&token);
            }
        }
    }
}

#[cfg(windows)]
fn dpapi_decrypt(blob: &[u8]) -> Option<String> {
    use windows_sys::Win32::Foundation::LocalFree;
    use windows_sys::Win32::Security::Cryptography::{CryptUnprotectData, CRYPT_INTEGER_BLOB};
    for candidate in [blob, blob.strip_prefix(b"v10").unwrap_or(blob)] {
        if candidate.is_empty() {
            continue;
        }
        unsafe {
            let input = CRYPT_INTEGER_BLOB {
                cbData: candidate.len() as u32,
                pbData: candidate.as_ptr() as *mut u8,
            };
            let mut output = CRYPT_INTEGER_BLOB { cbData: 0, pbData: std::ptr::null_mut() };
            let ok = CryptUnprotectData(
                &input,
                std::ptr::null_mut(),
                std::ptr::null(),
                std::ptr::null(),
                std::ptr::null(),
                0,
                &mut output,
            );
            if ok != 0 && !output.pbData.is_null() {
                let slice = std::slice::from_raw_parts(output.pbData, output.cbData as usize);
                let text = String::from_utf8_lossy(slice).into_owned();
                LocalFree(output.pbData as _);
                if !text.trim().is_empty() {
                    return Some(text);
                }
            }
        }
    }
    None
}
#[cfg(not(windows))]
fn dpapi_decrypt(_blob: &[u8]) -> Option<String> {
    None
}

#[derive(Serialize)]
struct TokenStatus {
    #[serde(rename = "hasToken")]
    has_token: bool,
    encrypted: bool,
}
#[tauri::command]
fn token_status() -> TokenStatus {
    TokenStatus { has_token: !read_token().is_empty(), encrypted: true }
}
#[tauri::command]
fn set_token(token: String) -> Result<bool, String> {
    let entry = token_entry()?;
    let token = token.trim();
    if token.is_empty() {
        let _ = entry.delete_credential();
    } else {
        entry.set_password(token).map_err(|e| e.to_string())?;
    }
    Ok(true)
}

// ---------------------------------------------------------------- GitHub (official API, no AI)
struct GhError {
    code: &'static str,
    message: String,
}
fn gh_err(lang: &str, code: &'static str, arg: Option<u16>) -> GhError {
    let message = match (lang, code) {
        ("en", "rate") => "GitHub API rate limit reached (60 unauthenticated requests per hour). Wait a while, or add your own GitHub token in Settings to raise the limit.".into(),
        ("en", "forbidden") => "GitHub refused this request (403). For a private project, add a GitHub token with access in Settings.".into(),
        ("en", "notFound") => "This project was not found on GitHub. The link may be wrong, or it is private (token required).".into(),
        ("en", "fallback") => "GitHub API rate limit reached and the fallback parsing also failed. Wait a while, or add your own GitHub token in Settings.".into(),
        ("en", _) => format!("GitHub API returned an error ({}). Please try again later.", arg.unwrap_or(0)),
        (_, "rate") => "GitHub 接口访问次数已达上限（未登录每小时 60 次）。可以等一会儿再试，或在设置里填入自己的 GitHub 令牌提高上限。".into(),
        (_, "forbidden") => "GitHub 拒绝了这次访问（403）。如果是私密项目，需要在设置里填入有权限的 GitHub 令牌。".into(),
        (_, "notFound") => "在 GitHub 上找不到这个项目。链接可能写错了，或者这是私密项目（需要令牌）。".into(),
        (_, "fallback") => "GitHub 接口访问次数已达上限，且备用解析也失败了。可以等一会儿再试，或在设置里填入自己的 GitHub 令牌。".into(),
        _ => format!("GitHub 接口返回错误（{}），请稍后再试。", arg.unwrap_or(0)),
    };
    GhError { code, message }
}

fn http_client() -> Result<reqwest::Client, String> {
    reqwest::Client::builder()
        .user_agent("open-source-manager-windows")
        .build()
        .map_err(|e| e.to_string())
}

async fn gh_fetch(
    client: &reqwest::Client,
    path: &str,
    token: &str,
    lang: &str,
) -> Result<Value, GhError> {
    let mut req = client
        .get(format!("https://api.github.com{path}"))
        .header("Accept", "application/vnd.github+json")
        .header("X-GitHub-Api-Version", "2022-11-28");
    if !token.is_empty() {
        req = req.bearer_auth(token);
    }
    let res = req.send().await.map_err(|e| GhError { code: "api", message: e.to_string() })?;
    let status = res.status().as_u16();
    if status == 403 || status == 429 {
        let remaining = res
            .headers()
            .get("x-ratelimit-remaining")
            .and_then(|v| v.to_str().ok())
            .unwrap_or("");
        if remaining == "0" || status == 429 {
            return Err(gh_err(lang, "rate", None));
        }
        return Err(gh_err(lang, "forbidden", None));
    }
    if status == 404 {
        return Err(gh_err(lang, "notFound", None));
    }
    if !res.status().is_success() {
        return Err(gh_err(lang, "api", Some(status)));
    }
    res.json::<Value>()
        .await
        .map_err(|e| GhError { code: "api", message: e.to_string() })
}

fn html_unescape(s: &str) -> String {
    s.replace("&amp;", "&").replace("&quot;", "\"").replace("&#39;", "'")
}
fn meta_content(html: &str, property: &str) -> String {
    let needle = format!("<meta property=\"{property}\" content=\"");
    if let Some(start) = html.find(&needle) {
        let rest = &html[start + needle.len()..];
        if let Some(end) = rest.find('"') {
            return html_unescape(rest[..end].trim());
        }
    }
    String::new()
}

/// Fallback when the API rate limit is hit: public repo page + releases
/// Atom feed. Still no AI, just GitHub's own published pages.
async fn fallback_parse(
    client: &reqwest::Client,
    owner: &str,
    repo: &str,
    lang: &str,
) -> Result<Value, GhError> {
    let page = client
        .get(format!("https://github.com/{owner}/{repo}"))
        .header("User-Agent", "Mozilla/5.0")
        .send()
        .await
        .map_err(|_| gh_err(lang, "fallback", None))?;
    if !page.status().is_success() {
        return Err(gh_err(lang, "fallback", None));
    }
    let html = page.text().await.unwrap_or_default();
    let html = &html[..html.len().min(400_000)];
    let description = meta_content(html, "og:description");
    let avatar = meta_content(html, "og:image");
    let mut releases: Vec<Value> = Vec::new();
    if let Ok(atom) = client
        .get(format!("https://github.com/{owner}/{repo}/releases.atom"))
        .header("User-Agent", "Mozilla/5.0")
        .send()
        .await
    {
        if atom.status().is_success() {
            let xml = atom.text().await.unwrap_or_default();
            let mut seen: Vec<String> = Vec::new();
            for part in xml.split("/Repository/").skip(1) {
                if let Some(end) = part.find("</id>") {
                    if let Some(slash) = part[..end].find('/') {
                        let tag = part[slash + 1..end].to_string();
                        if !seen.contains(&tag) {
                            seen.push(tag);
                        }
                    }
                }
            }
            releases = seen
                .into_iter()
                .take(10)
                .map(|tag| {
                    json!({
                        "tag": tag, "name": tag, "publishedAt": "", "prerelease": false,
                        "htmlUrl": format!("https://github.com/{owner}/{repo}/releases/tag/{tag}"),
                        "zipUrl": format!("https://github.com/{owner}/{repo}/archive/refs/tags/{tag}.zip"),
                        "assets": []
                    })
                })
                .collect();
        }
    }
    let latest = releases
        .first()
        .and_then(|r| r["tag"].as_str())
        .unwrap_or("")
        .to_string();
    Ok(json!({
        "source": "github", "name": repo, "fullName": format!("{owner}/{repo}"),
        "owner": owner, "authorName": "", "authorUrl": format!("https://github.com/{owner}"),
        "avatarUrl": avatar, "description": description, "purpose": description,
        "htmlUrl": format!("https://github.com/{owner}/{repo}"),
        "stars": 0, "forks": 0, "language": "", "license": "", "topics": [],
        "defaultBranch": "main",
        "sourceZipUrl": format!("https://github.com/{owner}/{repo}/archive/refs/heads/main.zip"),
        "releases": releases, "latestTag": latest, "pushedAt": "",
        "fetchedAt": now_iso(), "limited": true
    }))
}

async fn parse_repo(owner: &str, repo: &str, token: &str, lang: &str) -> Result<Value, String> {
    let client = http_client()?;
    let info = match gh_fetch(&client, &format!("/repos/{owner}/{repo}"), token, lang).await {
        Ok(v) => v,
        Err(e) if e.code == "rate" => {
            return fallback_parse(&client, owner, repo, lang).await.map_err(|e| e.message)
        }
        Err(e) => return Err(e.message),
    };
    let owner_login = info["owner"]["login"].as_str().unwrap_or(owner).to_string();
    let author_name = gh_fetch(&client, &format!("/users/{owner_login}"), token, lang)
        .await
        .ok()
        .and_then(|u| u["name"].as_str().map(|s| s.to_string()))
        .unwrap_or_default();
    let mut releases: Vec<Value> = Vec::new();
    match gh_fetch(&client, &format!("/repos/{owner}/{repo}/releases?per_page=10"), token, lang).await {
        Ok(Value::Array(rel)) => {
            releases = rel
                .iter()
                .map(|r| {
                    let assets: Vec<Value> = r["assets"]
                        .as_array()
                        .map(|arr| {
                            arr.iter()
                                .map(|a| {
                                    json!({
                                        "name": a["name"], "size": a["size"],
                                        "downloadUrl": a["browser_download_url"]
                                    })
                                })
                                .collect()
                        })
                        .unwrap_or_default();
                    json!({
                        "tag": r["tag_name"],
                        "name": if r["name"].as_str().unwrap_or("").is_empty() { r["tag_name"].clone() } else { r["name"].clone() },
                        "publishedAt": r["published_at"].as_str().unwrap_or(""),
                        "prerelease": r["prerelease"].as_bool().unwrap_or(false),
                        "htmlUrl": r["html_url"], "zipUrl": r["zipball_url"],
                        "assets": assets
                    })
                })
                .collect();
        }
        Ok(_) => {}
        Err(e) if e.code == "notFound" => {}
        Err(e) => return Err(e.message),
    }
    let default_branch = info["default_branch"].as_str().unwrap_or("main");
    let license = info["license"]["spdx_id"]
        .as_str()
        .filter(|s| !s.is_empty() && *s != "NOASSERTION")
        .or_else(|| info["license"]["name"].as_str())
        .unwrap_or("");
    let latest_tag = releases
        .first()
        .and_then(|r| r["tag"].as_str())
        .unwrap_or("")
        .to_string();
    Ok(json!({
        "source": "github",
        "name": info["name"],
        "fullName": info["full_name"],
        "owner": owner_login,
        "authorName": author_name,
        "authorUrl": info["owner"]["html_url"],
        "avatarUrl": info["owner"]["avatar_url"].as_str().unwrap_or(""),
        "description": info["description"].as_str().unwrap_or(""),
        "purpose": info["description"].as_str().unwrap_or(""),
        "htmlUrl": info["html_url"],
        "stars": info["stargazers_count"].as_u64().unwrap_or(0),
        "forks": info["forks_count"].as_u64().unwrap_or(0),
        "language": info["language"].as_str().unwrap_or(""),
        "license": license,
        "topics": info["topics"].clone(),
        "defaultBranch": default_branch,
        "sourceZipUrl": format!("https://github.com/{owner}/{repo}/archive/refs/heads/{default_branch}.zip"),
        "releases": releases,
        "latestTag": latest_tag,
        "pushedAt": info["pushed_at"].as_str().unwrap_or(""),
        "fetchedAt": now_iso()
    }))
}

#[tauri::command]
async fn parse_github(state: State<'_, AppState>, input: String) -> Result<Value, String> {
    let lang = state.lang();
    let (owner, repo) =
        parse_github_url(&input).ok_or_else(|| mt(&lang).not_github.to_string())?;
    parse_repo(&owner, &repo, &read_token(), &lang).await
}

// ---------------------------------------------------------------- folders / external / tutorial title
#[tauri::command]
async fn pick_folder(app: AppHandle, state: State<'_, AppState>) -> Result<String, String> {
    let title = mt(&state.lang()).pick_folder;
    let _ = &app;
    let picked = tauri::async_runtime::spawn_blocking(move || {
        rfd::FileDialog::new().set_title(title).pick_folder()
    })
    .await
    .map_err(|e| e.to_string())?;
    Ok(picked
        .map(|p| p.to_string_lossy().into_owned())
        .unwrap_or_default())
}

#[tauri::command]
fn open_path(_app: AppHandle, path: String) -> Result<bool, String> {
    if path.is_empty() {
        return Ok(false);
    }
    let p = Path::new(&path);
    if p.is_dir() {
        open::that(&path).map_err(|e| e.to_string())?;
    } else if p.exists() {
        open::that(p.parent().unwrap_or(p)).map_err(|e| e.to_string())?;
    } else if let Some(parent) = p.parent() {
        open::that(parent)
            .map_err(|e| e.to_string())?;
    }
    Ok(true)
}

#[tauri::command]
fn open_external(_app: AppHandle, state: State<'_, AppState>, url: String) -> Result<bool, String> {
    if !is_https_url(&url) {
        return Err(mt(&state.lang()).https_only.to_string());
    }
    open::that(&url).map_err(|e| e.to_string())?;
    Ok(true)
}

#[tauri::command]
async fn tutorial_title(url: String) -> String {
    if !is_https_url(&url) {
        return String::new();
    }
    let Ok(client) = http_client() else { return String::new() };
    let Ok(res) = client
        .get(&url)
        .header("User-Agent", "Mozilla/5.0")
        .send()
        .await
    else {
        return String::new();
    };
    let mut stream = res.bytes_stream();
    let mut buf: Vec<u8> = Vec::new();
    while let Some(chunk) = stream.next().await {
        match chunk {
            Ok(c) => {
                buf.extend_from_slice(&c);
                if buf.len() > 200_000 {
                    break;
                }
            }
            Err(_) => break,
        }
    }
    let html = String::from_utf8_lossy(&buf);
    let lower = html.to_ascii_lowercase();
    if let Some(start) = lower.find("<title") {
        if let Some(gt) = lower[start..].find('>') {
            let rest = &html[start + gt + 1..];
            if let Some(end) = rest.to_ascii_lowercase().find("</title>") {
                let title = html_unescape(rest[..end].trim());
                let title = title.split_whitespace().collect::<Vec<_>>().join(" ");
                return title.chars().take(120).collect();
            }
        }
    }
    String::new()
}

// ---------------------------------------------------------------- download (streaming, cancellable, speed + ETA)
#[derive(Deserialize)]
struct DownloadOpts {
    id: Option<String>,
    url: String,
    filename: String,
    folder: String,
}
#[derive(Serialize, Clone)]
struct Progress {
    id: String,
    done: u64,
    total: u64,
    speed: f64,
    eta: Option<u64>,
    filename: String,
}
#[derive(Serialize)]
struct DownloadResult {
    path: String,
    folder: String,
}

#[tauri::command]
fn cancel_download(state: State<'_, AppState>, id: String) -> bool {
    if let Some(d) = state.downloads.lock().unwrap().get(&id) {
        d.cancelled.store(true, Ordering::SeqCst);
        true
    } else {
        false
    }
}

#[tauri::command]
async fn download_file(
    app: AppHandle,
    state: State<'_, AppState>,
    opts: DownloadOpts,
) -> Result<DownloadResult, String> {
    let lang = state.lang();
    let l = mt(&lang);
    if opts.folder.is_empty() {
        return Err(l.no_folder.to_string());
    }
    if !is_https_url(&opts.url) {
        return Err(l.https_download.to_string());
    }
    let id = opts.id.clone().unwrap_or_else(|| {
        format!(
            "dl{}",
            SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_millis()).unwrap_or(0)
        )
    });
    let cancelled = Arc::new(AtomicBool::new(false));
    {
        let mut map = state.downloads.lock().unwrap();
        if map.values().any(|d| d.url == opts.url) {
            return Err(l.already_downloading.to_string());
        }
        map.insert(id.clone(), DownloadState { url: opts.url.clone(), cancelled: cancelled.clone() });
    }
    let result = download_inner(&app, &id, &opts, &cancelled, &lang).await;
    state.downloads.lock().unwrap().remove(&id);
    result
}

async fn download_inner(
    app: &AppHandle,
    id: &str,
    opts: &DownloadOpts,
    cancelled: &Arc<AtomicBool>,
    lang: &str,
) -> Result<DownloadResult, String> {
    let l = mt(lang);
    let folder = PathBuf::from(&opts.folder);
    std::fs::create_dir_all(&folder).map_err(|e| e.to_string())?;
    let filename = sanitize_filename(&opts.filename);
    let mut dest = folder.join(&filename);
    if dest.exists() {
        let ext = dest.extension().map(|e| format!(".{}", e.to_string_lossy())).unwrap_or_default();
        let stem = filename.strip_suffix(&ext).unwrap_or(&filename).to_string();
        let mut i = 1;
        loop {
            let cand = folder.join(format!("{stem} ({i}){ext}"));
            if !cand.exists() {
                dest = cand;
                break;
            }
            i += 1;
        }
    }
    let client = http_client()?;
    let res = client
        .get(&opts.url)
        .send()
        .await
        .map_err(|e| if cancelled.load(Ordering::SeqCst) { l.cancelled.to_string() } else { e.to_string() })?;
    if !res.status().is_success() {
        return Err(format!("{}{}", l.download_http, res.status().as_u16()));
    }
    let total = res.content_length().unwrap_or(0);
    let dest_name = dest.file_name().unwrap_or_default().to_string_lossy().into_owned();
    let mut file = std::io::BufWriter::with_capacity(
        1024 * 1024,
        std::fs::File::create(&dest).map_err(|e| e.to_string())?,
    );
    let mut stream = res.bytes_stream();
    let mut done: u64 = 0;
    let mut tracker = SpeedTracker::new(3000);
    let started = Instant::now();
    let mut last_sent = Instant::now() - Duration::from_millis(300);
    let mut failure: Option<String> = None;
    while let Some(chunk) = stream.next().await {
        if cancelled.load(Ordering::SeqCst) {
            failure = Some(l.cancelled.to_string());
            break;
        }
        match chunk {
            Ok(bytes) => {
                if let Err(e) = file.write_all(&bytes) {
                    failure = Some(e.to_string());
                    break;
                }
                done += bytes.len() as u64;
                let now = Instant::now();
                let speed = tracker.push(started.elapsed().as_millis(), done);
                if now.duration_since(last_sent) >= Duration::from_millis(250)
                    || (total > 0 && done >= total)
                {
                    last_sent = now;
                    let _ = app.emit(
                        "download:progress",
                        Progress {
                            id: id.to_string(),
                            done,
                            total,
                            speed,
                            eta: eta_seconds(done, total, speed),
                            filename: dest_name.clone(),
                        },
                    );
                }
            }
            Err(e) => {
                failure = Some(if cancelled.load(Ordering::SeqCst) {
                    l.cancelled.to_string()
                } else {
                    e.to_string()
                });
                break;
            }
        }
    }
    drop(file);
    if let Some(err) = failure {
        // Never leave a partial file looking complete.
        let _ = std::fs::remove_file(&dest);
        return Err(err);
    }
    if cancelled.load(Ordering::SeqCst) {
        let _ = std::fs::remove_file(&dest);
        return Err(l.cancelled.to_string());
    }
    Ok(DownloadResult {
        path: dest.to_string_lossy().into_owned(),
        folder: opts.folder.clone(),
    })
}

// ---------------------------------------------------------------- native menu + language
fn build_menu(app: &AppHandle, lang: &str) -> tauri::Result<Menu<tauri::Wry>> {
    let l = mt(lang);
    let item = |id: &str, label: &str, accel: Option<&str>| {
        MenuItem::with_id(app, id, label, true, accel)
    };
    let file = Submenu::with_items(
        app,
        l.file,
        true,
        &[
            &item("collect", l.collect, Some("CmdOrCtrl+N"))?,
            &PredefinedMenuItem::separator(app)?,
            &item("export", l.export, None)?,
            &item("import", l.import, None)?,
            &PredefinedMenuItem::separator(app)?,
            &item("settings", l.settings, Some("CmdOrCtrl+,"))?,
            &PredefinedMenuItem::separator(app)?,
            &PredefinedMenuItem::quit(app, Some(l.quit))?,
        ],
    )?;
    let edit = Submenu::with_items(
        app,
        l.edit,
        true,
        &[
            &PredefinedMenuItem::undo(app, Some(l.undo))?,
            &PredefinedMenuItem::redo(app, Some(l.redo))?,
            &PredefinedMenuItem::separator(app)?,
            &PredefinedMenuItem::cut(app, Some(l.cut))?,
            &PredefinedMenuItem::copy(app, Some(l.copy))?,
            &PredefinedMenuItem::paste(app, Some(l.paste))?,
            &PredefinedMenuItem::select_all(app, Some(l.select_all))?,
        ],
    )?;
    let view = Submenu::with_items(
        app,
        l.view,
        true,
        &[
            &item("reload", l.reload, Some("CmdOrCtrl+R"))?,
            &PredefinedMenuItem::separator(app)?,
            &item("zoom-reset", l.zoom_reset, Some("CmdOrCtrl+0"))?,
            &item("zoom-in", l.zoom_in, Some("CmdOrCtrl+="))?,
            &item("zoom-out", l.zoom_out, Some("CmdOrCtrl+-"))?,
            &PredefinedMenuItem::separator(app)?,
            &PredefinedMenuItem::fullscreen(app, Some(l.fullscreen))?,
        ],
    )?;
    let window = Submenu::with_items(
        app,
        l.window,
        true,
        &[
            &PredefinedMenuItem::minimize(app, Some(l.minimize))?,
            &PredefinedMenuItem::close_window(app, Some(l.close))?,
        ],
    )?;
    let language = Submenu::with_items(
        app,
        l.language,
        true,
        &[
            &CheckMenuItem::with_id(app, "lang-zh", "中文", true, lang != "en", None::<&str>)?,
            &CheckMenuItem::with_id(app, "lang-en", "English", true, lang == "en", None::<&str>)?,
        ],
    )?;
    let help = Submenu::with_items(
        app,
        l.help,
        true,
        &[
            &item("author-home", l.author_home, None)?,
            &PredefinedMenuItem::separator(app)?,
            &item("about", l.about, None)?,
        ],
    )?;
    Menu::with_items(app, &[&file, &edit, &view, &window, &language, &help])
}

fn apply_language(app: &AppHandle, lang: &str) {
    if let Ok(menu) = build_menu(app, lang) {
        let _ = app.set_menu(menu);
    }
    if let Some(win) = app.get_webview_window("main") {
        let _ = win.set_title(mt(lang).title);
    }
}

#[tauri::command]
fn set_language(app: AppHandle, state: State<'_, AppState>, lang: String) -> String {
    let lang = if lang == "en" { "en" } else { "zh" }.to_string();
    *state.lang.lock().unwrap() = lang.clone();
    apply_language(&app, &lang);
    lang
}

fn initial_language(app: &AppHandle) -> String {
    let from = |v: &Value| {
        v.get("settings")
            .and_then(|s| s.get("language"))
            .and_then(|l| l.as_str())
            .map(|s| s.to_string())
    };
    if let Some(v) = read_json_file(&data_file(app)) {
        if let Some(l) = from(&v) {
            return if l == "en" { "en".into() } else { "zh".into() };
        }
    }
    for cand in electron_data_candidates() {
        if let Some(v) = read_json_file(&cand) {
            if let Some(l) = from(&v) {
                return if l == "en" { "en".into() } else { "zh".into() };
            }
        }
    }
    "zh".into()
}

pub fn run() {
    tauri::Builder::default()
        .manage(AppState {
            lang: Mutex::new("zh".into()),
            downloads: Mutex::new(HashMap::new()),
            zoom: Mutex::new(1.0),
        })
        .setup(|app| {
            let lang = initial_language(app.handle());
            *app.state::<AppState>().lang.lock().unwrap() = lang.clone();
            apply_language(app.handle(), &lang);
            Ok(())
        })
        .on_menu_event(|app, event| {
            let id = event.id().as_ref();
            match id {
                "collect" | "export" | "import" | "settings" => {
                    let _ = app.emit("menu:action", id);
                }
                "lang-zh" | "lang-en" => {
                    let lang = if id == "lang-en" { "en" } else { "zh" };
                    *app.state::<AppState>().lang.lock().unwrap() = lang.to_string();
                    apply_language(app, lang);
                    let _ = app.emit("language:set", lang);
                }
                "reload" => {
                    if let Some(win) = app.get_webview_window("main") {
                        let _ = win.eval("location.reload()");
                    }
                }
                "zoom-in" | "zoom-out" | "zoom-reset" => {
                    let state = app.state::<AppState>();
                    let mut zoom = state.zoom.lock().unwrap();
                    *zoom = match id {
                        "zoom-in" => (*zoom + 0.1).min(2.0),
                        "zoom-out" => (*zoom - 0.1).max(0.5),
                        _ => 1.0,
                    };
                    if let Some(win) = app.get_webview_window("main") {
                        let _ = win.set_zoom(*zoom);
                    }
                }
                "author-home" => {
                    let _ = open::that("https://github.com/Sinheo/Sinheo-OpenSourceManager");
                }
                "about" => {
                    let lang = app.state::<AppState>().lang();
                    let l = mt(&lang);
                    let (title, text) = (l.about.to_string(), l.about_text.to_string());
                    std::thread::spawn(move || {
                        rfd::MessageDialog::new()
                            .set_title(title)
                            .set_description(text)
                            .set_level(rfd::MessageLevel::Info)
                            .show();
                    });
                }
                _ => {}
            }
        })
        .invoke_handler(tauri::generate_handler![
            load_data,
            save_data,
            export_data,
            import_data,
            parse_github,
            token_status,
            set_token,
            pick_folder,
            open_path,
            open_external,
            tutorial_title,
            download_file,
            cancel_download,
            set_language
        ])
        .run(tauri::generate_context!())
        .expect("error while running 开源项目收纳管理器");
}

// ---------------------------------------------------------------- tests
