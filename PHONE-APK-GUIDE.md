# QUICKCART APK build using only an Android phone

This project is configured to build a **debug APK** in GitHub Actions. You do not need Android Studio or a computer. You do need a GitHub account and an internet connection.

## Steps on your phone

1. Open https://github.com in Chrome and sign in (create an account if needed).
2. Create a new repository named `quickcart-mvp`. Keep it private if you prefer.
3. Upload the contents of this ZIP into the repository. Upload the files and folders themselves; make sure `.github/workflows/android-apk.yml` is included. If GitHub's mobile upload view hides dot-folders, switch Chrome to **Desktop site**.
4. Open the repository's **Actions** tab. If prompted, enable workflows.
5. Choose **Build QUICKCART Android APK** and tap **Run workflow**. Alternatively, pushing the files to the `main` branch should start the workflow automatically.
6. Wait for the workflow to finish with a green check. Open the completed run, scroll to **Artifacts**, and download `QUICKCART-debug-apk`.
7. Extract the downloaded ZIP on your phone. Tap `app-debug.apk` to install. Android may ask you to allow installation from your browser or file manager; only allow it for this APK if you trust the repository and build you just ran.

## Important

- This produces a **debug/testing APK**, not a Play Store release-signed APK.
- The current QUICKCART checkout is a demo. It does not create live orders or collect/process real payments. Do not accept customer payments or promise delivery based on this demo build.
- Supabase configuration is not bundled. The storefront uses demo products unless you configure the backend safely.
- If the workflow fails, open the failed run and share the error text; do not share passwords, API secrets, or private keys.
