# Mobile starter
This repository contains Flutter source files but **not generated Android/iOS platform folders**.
Install Flutter SDK, then run from repository root:
```bash
cd mobile
flutter create --platforms android,ios .
flutter pub get
flutter run --dart-define=API_URL=http://10.0.2.2:8000/api/v1
```
On a physical phone, replace `10.0.2.2` with your computer's LAN IP and configure Android network security / HTTPS appropriately. For iOS production use HTTPS and configure signing.
