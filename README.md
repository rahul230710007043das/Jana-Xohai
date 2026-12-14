# JanaXohai for Android with Expo Go

## First run on Windows

1. Install Node.js 22.13 or later and Python 3.12 with the Windows Python launcher. Connect the computer and phone to the same private Wi-Fi. First-time dependency downloads need internet access.
2. Install [Expo Go for SDK 54 on Android](https://expo.dev/go?device=true&platform=android&sdkVersion=54). This project uses SDK 54.
3. Extract the entire ZIP. Double-click **Start-API.cmd**. Wait for Uvicorn to report that it is running. Leave this window open. The first run installs Python dependencies.
4. Double-click **Start-Expo.cmd**. The first run installs JavaScript dependencies. Wait for the QR code, then open Expo Go on the phone and scan it. Keep both windows open during use.
5. Enter a ten-digit mobile number in the citizen app. Read the six-digit development OTP in the API window, verify it on the phone, then create a profile. Try taking a photo, getting your location and submitting a complaint. The default SQLite database stores submissions on the computer.
6. To use the municipal portal, open PowerShell in the extracted project folder and run the two commands below to create your administrator account. On the phone, sign out, open **Municipality Portal**, sign in and create a department before assigning complaints.

```powershell
cd backend
.\.venv\Scripts\python.exe manage.py admin
```

### Camera and pothole detection

Place your original files at `backend/models/neod_pothole.tflite` and `backend/models/neod_labels.txt`. Stop the API with Ctrl+C and restart **Start-API.cmd**. On first start with a model, the launcher installs the LiteRT runtime (Windows x64, Python 3.12). Restart Expo after updating the project.

Open **Report a Problem** and take or select a photograph. The app sends the selected image to the signed-in API for inference and shows the detected label or “No object detected.” The prediction request does not save the photograph. Submitting a complaint is a separate action. This single-class model tests for potholes, so a negative result does not block reports about other issues. Text-to-speech is omitted.

The detector uses a 416 × 416 RGB float32 input, gray letterboxing (114), four CPU threads, objectness times class score above 0.25, and non-maximum suppression at IoU 0.45. It expects float32 output shaped [1, N, 6] and uses the first nonblank label. For a manually started API, install `requirements-detector.txt` in its virtual environment along with the standard requirements.

### If the app opens but cannot sign in

Open `http://<computer-Wi-Fi-IPv4>:8000/health` in the phone browser. It should return `{"ok":true}`. Find the IPv4 address with `ipconfig`. If the page fails, check the Wi-Fi network, guest network isolation, VPN and Windows private-network firewall access for the API. The Expo server also needs private-network access for the QR connection.

The app takes its API hostname from the Expo LAN connection. If Expo selects the wrong interface, set `EXPO_PUBLIC_API_URL=http://<computer-Wi-Fi-IPv4>:8000/api/v1` in `frontend/.env.local`, then restart Expo. For a remote API, use its full HTTPS address ending in `/api/v1`. An Expo tunnel only forwards the JavaScript bundle. Internet access to the API requires a separately reachable API host.

# JanaXohai â€” connected citizen app and municipal portal

The Expo React Native frontend and FastAPI backend run together. Complaints, private photographs, profiles, status history, departments and resolution feedback persist across restarts. Start with an empty database. There is no bundled administrator password, citizen list, sample ward or complaint.

## Run in VS Code on Windows

Install Python 3.12 and Node.js 22.13 or later. Extract the ZIP and open the **JanaXohai** directory (the folder containing both frontend and backend) in VS Code.

### 1. Set up the backend (PowerShell)
From the project root:
```powershell
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe manage.py admin
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```
Choose the administrator email and password when prompted. Password input is hidden. Create this administrator once. On later runs, only the uvicorn command is needed. API documentation is available at http://127.0.0.1:8000/docs.

### 2. Start the frontend in a second terminal
Open a second terminal **at the project root**:
```powershell
cd frontend
npm.cmd ci
npm.cmd run web -- --port 8081
```
Open http://localhost:8081. After both halves have been installed, the root **Run and Debug â†’ JanaXohai Â· API and Web** configuration can launch both processes. Stop any existing servers on those ports before pressing F5.

### 3. Test the complete workflow
1. In the citizen browser, enter a ten-digit Indian mobile number. In local development the **backend terminal** prints a fresh six-digit OTP. Enter it within five minutes, then save your name.
2. Choose Report a Problem, select the category and an actual JPEG/PNG/WebP photo, provide coordinates (device location or manual), enter a description, review, and submit. Keep the complaint reference.
3. In a second browser or private window, choose Municipality Portal and sign in with the credentials you created. Open Departments and add a real department, e.g. Public Works. Then open Complaints, verify the new report, assign it, start work and mark it resolved. Rejection requires a reason.
4. In the citizen window, tracking updates through a 12-second refresh while the app is open. Resolution feedback is saved on the server. After a reload, sign in again to see your records. Sessions use one-hour revocable bearer tokens held in memory.

## Storage and account boundaries

Local startup creates backend/data/janaxohai.sqlite. Keep this directory to preserve records. Rebuilding or redeploying the frontend does not reset it. The API restricts citizen reads and photographs to their owner. All administrators in this package manage **one municipality**. Only administrators can create departments and change status. The API saves an audit event for each status change and rejects stale admin edits. Submissions carry retry keys and preserve a pending draft after an uncertain network result. A browser reload discards an unsent draft.

### PostgreSQL/PostGIS and official wards
Install dependencies with `python -m pip install -r requirements-postgres.txt` in the backend virtual environment. Set `DATABASE_URL` to a PostgreSQL database with PostGIS available. Run `python manage.py init` and `python manage.py admin` against this database before starting the API. The initialization account must be able to install the extension or a DBA must enable it first.

Import an official GeoJSON FeatureCollection of WGS84 Polygon/MultiPolygon features. Each feature must have a unique string or numeric `properties.ward`. From backend/ run:
```powershell
.\.venv\Scripts\python.exe manage.py wards D:\path\official-wards.geojson
```
The server checks ward polygons again on submission. An outside or ambiguous location blocks submission. SQLite mode labels the ward **Awaiting municipal review** and performs no spatial verification. Configure PostGIS for real automatic ward identification. The source ZIP contains no official boundaries.

### Private images and SMS
The default stores normalized JPEG bytes in the same database transaction as the complaint. For private S3-compatible storage, install requirements-storage.txt, configure JX_S3_BUCKET, the optional JX_S3_ENDPOINT, and the provider's AWS-compatible credentials. The API retrieves images after checking authorization. Arrange orphan-object reconciliation and backups before public operation if using external storage.

In local mode OTPs appear only in the API process console. For SMS delivery set JX_OTP_MODE=twilio, TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN and TWILIO_FROM. Use a provider account and sender enabled for your destination. In deployment set JX_ENV=production; startup requires PostgreSQL and SMS mode. See backend/.env.example for variable names. The backend reads **process environment variables**. It does not load the example file.

## Vercel frontend with a separately hosted API
Deploy backend/ to a Python host with a durable PostgreSQL/PostGIS database, configure the secrets there, then start `uvicorn app.main:app --host 0.0.0.0 --port <host-port>`. Set JX_ORIGINS to the exact HTTPS frontend origin (comma-separated if more than one). Enable HTTPS and request size limits at the host. Set EXPO_PUBLIC_API_URL on the Vercel frontend project to the public HTTPS API address ending in /api/v1. The variable is embedded at build time, so redeploy the frontend after changing it. Keep credentials in the API host only.

For Vercel, use **frontend/** as the project root. It contains vercel.json. To reuse your existing project, run from frontend/:
```powershell
npx.cmd --yes vercel@latest link
npx.cmd --yes vercel@latest deploy --prod
```
Choose the existing JanaXohai project when linking. A public frontend cannot reach the API on your laptop's localhost.

## Android
The source also bundles for Android. For an emulator, set EXPO_PUBLIC_API_URL to http://10.0.2.2:8000/api/v1 in frontend/.env.local. For a physical phone use the computer's LAN address and bind the development server to 0.0.0.0 on a trusted network. Restart Expo after setting the URL. Device permission settings and HTTPS requirements vary by build. Web location needs localhost or HTTPS, with manual coordinate entry available.

## Verification
From backend/, install requirements-test.txt in the virtual environment and run `python tests/smoke.py`. The test creates a separate temporary SQLite database. It checks one-use OTPs, protected reads, photo access, repeat submissions, stale writes, admin transitions, feedback and session revocation. From frontend/, run `npm run typecheck` and `npx expo export --platform web --platform android`.

## Pilot scope
Photo checks validate and normalize image files. A municipal administrator decides whether the photograph depicts a supported issue. Trained civic-issue model inference, native push delivery, a public nearby-issues map and rotating refresh sessions remain future integrations. Current notifications are in-app status updates. State reads load the current user's complaints, or the municipal set for administrators, in a single snapshot. Add paginated endpoints and server-side aggregates for a larger deployment.
