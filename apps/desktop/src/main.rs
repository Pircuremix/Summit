// The unprivileged webview receives only the launcher's ephemeral loopback URL.
// No remote IPC capabilities or shell plugin are registered.
use tauri::{Url, WebviewUrl, WebviewWindowBuilder};

fn local(url: &Url) -> bool {
    url.scheme() == "http"
        && url.host_str() == Some("127.0.0.1")
        && url.port().is_some()
        && url.username().is_empty()
        && url.password().is_none()
}

fn main() {
    let endpoint = std::env::args().nth(1).expect("Launch through Summit");
    let url = Url::parse(&endpoint).expect("Invalid address");
    assert!(local(&url));
    let origin = url.origin();
    tauri::Builder::default()
        .plugin(tauri_plugin_window_state::Builder::default().build())
        .setup(move |app| {
            let window = WebviewWindowBuilder::new(app, "main", WebviewUrl::External(url))
                .title("Summit")
                .inner_size(1380., 920.)
                .min_inner_size(740., 530.)
                .on_navigation(move |next| next.origin() == origin)
                .build()?;
            window.show()?;
            window.set_focus()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("Desktop unavailable");
}

#[test]
fn restrict_endpoint() {
    assert!(local(&Url::parse("http://127.0.0.1:5555/token/").unwrap()));
    assert!(!local(&Url::parse("https://example.org").unwrap()));
}
