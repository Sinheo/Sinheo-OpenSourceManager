fn valid_segment(s: &str) -> bool {
    !s.is_empty() && s.chars().all(|c| c.is_ascii_alphanumeric() || matches!(c, '_' | '.' | '-'))
}

/// Turn a pasted link into (owner, repo). Accepts full URLs,
/// git@github.com:owner/repo.git and owner/repo shorthand.
pub fn parse_github_url(input: &str) -> Option<(String, String)> {
    let s = input.trim();
    if s.is_empty() {
        return None;
    }
    if let Some(rest) = s.to_ascii_lowercase().strip_prefix("git@github.com:").map(|_| &s[15..]) {
        let rest = rest.strip_suffix(".git").unwrap_or(rest);
        let mut it = rest.split('/');
        let (o, r) = (it.next()?, it.next()?);
        if valid_segment(o) && valid_segment(r) {
            return Some((o.to_string(), r.to_string()));
        }
        return None;
    }
    if !s.contains("://") && !s.contains('.') || (!s.contains("://") && s.matches('/').count() == 1 && !s.starts_with("github.com/")) {
        // owner/repo shorthand (repo may contain dots, owner may not start the host check below)
        let mut it = s.split('/');
        if let (Some(o), Some(r), None) = (it.next(), it.next(), it.next()) {
            let r = r.strip_suffix(".git").unwrap_or(r);
            if valid_segment(o) && valid_segment(r) && o != "github.com" {
                return Some((o.to_string(), r.to_string()));
            }
        }
    }
    let lower = s.to_ascii_lowercase();
    let rest = if let Some(r) = lower.strip_prefix("https://") {
        &s[s.len() - r.len()..]
    } else if let Some(r) = lower.strip_prefix("http://") {
        &s[s.len() - r.len()..]
    } else {
        s
    };
    let (host, path) = rest.split_once('/')?;
    let host = host.to_ascii_lowercase();
    if host != "github.com" && !host.ends_with(".github.com") {
        return None;
    }
    let path = path.split(['?', '#']).next().unwrap_or("");
    let parts: Vec<&str> = path.split('/').filter(|p| !p.is_empty()).collect();
    if parts.len() < 2 {
        return None;
    }
    let owner = percent_decode(parts[0]);
    let repo = percent_decode(parts[1]);
    let repo = repo.strip_suffix(".git").unwrap_or(&repo).to_string();
    if valid_segment(&owner) && valid_segment(&repo) {
        Some((owner, repo))
    } else {
        None
    }
}

fn percent_decode(s: &str) -> String {
    let bytes = s.as_bytes();
    let mut out = Vec::with_capacity(bytes.len());
    let mut i = 0;
    while i < bytes.len() {
        if bytes[i] == b'%' && i + 2 < bytes.len() {
            if let Ok(v) = u8::from_str_radix(&s[i + 1..i + 3], 16) {
                out.push(v);
                i += 3;
                continue;
            }
        }
        out.push(bytes[i]);
        i += 1;
    }
    String::from_utf8_lossy(&out).into_owned()
}

pub fn sanitize_filename(name: &str) -> String {
    let cleaned: String = name
        .chars()
        .map(|c| {
            if matches!(c, '<' | '>' | ':' | '"' | '/' | '\\' | '|' | '?' | '*') || (c as u32) < 0x20 {
                '_'
            } else {
                c
            }
        })
        .collect();
    let cleaned = cleaned.trim_start_matches('.').trim().to_string();
    if cleaned.is_empty() { "download".to_string() } else { cleaned }
}

pub fn is_https_url(u: &str) -> bool {
    let lower = u.trim().to_ascii_lowercase();
    match lower.strip_prefix("https://") {
        Some(rest) => {
            let host = rest.split(['/', '?', '#']).next().unwrap_or("");
            !host.is_empty() && !host.contains(char::is_whitespace)
        }
        None => false,
    }
}

/// Rolling-window speed tracker (bytes/sec over the last window).
pub struct SpeedTracker {
    window_ms: u128,
    samples: Vec<(u128, u64)>,
}
impl SpeedTracker {
    pub fn new(window_ms: u128) -> Self {
        Self { window_ms, samples: Vec::new() }
    }
    pub fn push(&mut self, now_ms: u128, done: u64) -> f64 {
        self.samples.push((now_ms, done));
        let cutoff = now_ms.saturating_sub(self.window_ms);
        while self.samples.len() > 2 && self.samples[0].0 < cutoff {
            self.samples.remove(0);
        }
        let (t0, d0) = self.samples[0];
        let dt = (now_ms.saturating_sub(t0)) as f64 / 1000.0;
        if dt < 0.2 {
            return 0.0;
        }
        ((done.saturating_sub(d0)) as f64 / dt).max(0.0)
    }
}
pub fn eta_seconds(done: u64, total: u64, speed: f64) -> Option<u64> {
    if total == 0 || speed <= 0.0 || done >= total {
        None
    } else {
        Some(((total - done) as f64 / speed).ceil() as u64)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_github_links() {
        assert_eq!(
            parse_github_url("https://github.com/Koimsurai/Arke"),
            Some(("Koimsurai".into(), "Arke".into()))
        );
        assert_eq!(
            parse_github_url("github.com/OA-Creation/XL_Translator/releases"),
            Some(("OA-Creation".into(), "XL_Translator".into()))
        );
        assert_eq!(
            parse_github_url("git@github.com:yt-dlp/yt-dlp.git"),
            Some(("yt-dlp".into(), "yt-dlp".into()))
        );
        assert_eq!(
            parse_github_url("KHWLG H/Raptim"),
            None // spaces are not valid in owner/repo
        );
        assert_eq!(
            parse_github_url("yt-dlp/yt-dlp"),
            Some(("yt-dlp".into(), "yt-dlp".into()))
        );
        assert_eq!(parse_github_url("https://example.com/a/b"), None);
        assert_eq!(parse_github_url("https://github.com/onlyowner"), None);
        assert_eq!(parse_github_url(""), None);
    }

    #[test]
    fn sanitizes_filenames() {
        assert_eq!(sanitize_filename("a/b:c*.exe"), "a_b_c_.exe");
        assert_eq!(sanitize_filename("..."), "download");
        assert_eq!(sanitize_filename("Translator_Windows_x64_11.5.2_Setup.exe"),
                   "Translator_Windows_x64_11.5.2_Setup.exe");
    }

    #[test]
    fn https_only() {
        assert!(is_https_url("https://github.com/a/b"));
        assert!(!is_https_url("http://github.com/a/b"));
        assert!(!is_https_url("not a url"));
    }

    #[test]
    fn speed_tracker_steady_and_recent() {
        let mut t = SpeedTracker::new(3000);
        assert_eq!(t.push(0, 0), 0.0);
        // 1 MB per second steady
        let speed = t.push(1000, 1_048_576);
        assert!((speed - 1_048_576.0).abs() < 1.0);
        let speed = t.push(2000, 2_097_152);
        assert!((speed - 1_048_576.0).abs() < 1.0);
        // window slides: after a stall, recent speed drops
        let mut t2 = SpeedTracker::new(3000);
        t2.push(0, 0);
        t2.push(1000, 3_000_000);
        let recent = t2.push(5000, 3_100_000);
        assert!(recent < 100_000.0, "recent speed {recent}");
    }

    #[test]
    fn eta_math() {
        assert_eq!(eta_seconds(0, 100, 10.0), Some(10));
        assert_eq!(eta_seconds(50, 100, 10.0), Some(5));
        assert_eq!(eta_seconds(100, 100, 10.0), None);
        assert_eq!(eta_seconds(0, 0, 10.0), None);
        assert_eq!(eta_seconds(0, 100, 0.0), None);
    }
}
