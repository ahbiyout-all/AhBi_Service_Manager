fn main() {
    // Ensure bin/ahbiyout_core.exe exists at build time for include_bytes! macro
    let bin_dir = std::path::Path::new("bin");
    if !bin_dir.exists() {
        let _ = std::fs::create_dir_all(bin_dir);
    }
    
    let core_path = std::path::Path::new("bin/ahbiyout_core.exe");
    if !core_path.exists() {
        // If precompiled binary from parent exists, copy it
        if std::path::Path::new("../bin/ahbiyout_core.exe").exists() {
            let _ = std::fs::copy("../bin/ahbiyout_core.exe", core_path);
        } else if std::path::Path::new("../ahbiyout_core.exe").exists() {
            let _ = std::fs::copy("../ahbiyout_core.exe", core_path);
        } else {
            // Write placeholder binary bytes so compile succeeds even if C++ compilation was skipped
            let _ = std::fs::write(core_path, b"AHBIYOUT_CORE_STUB");
        }
    }

    if std::env::var("PROFILE").as_deref() == Ok("release") {
        let windows = tauri_build::WindowsAttributes::new()
            .app_manifest(include_str!("admin.manifest"));
        let attributes = tauri_build::Attributes::new().windows_attributes(windows);
        tauri_build::try_build(attributes).expect("failed to run tauri build script");
    } else {
        tauri_build::build();
    }
}
