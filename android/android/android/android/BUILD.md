# بناء ملف الـAPK (عداد البنزين)

الملف اللي بيتركب على الأندرويد هو **Trusted Web Activity (TWA)** بيلف الموقع
https://matchtime-amr.github.io/car-meter/ جوه تطبيق أصلي. يعني الويب نفسه هو التطبيق،
والـAPK مجرد غلاف بيفتحه في كروم. أي تعديل في الويب بيوصل للمستخدم أول ما يفتح التطبيق،
من غير ما نعمل APK جديد.

## الأداة
`@bubblewrap/cli` من جوجل (مجانية، مفتوحة المصدر). مفيش حسابات ولا خدمات مدفوعة.

## اللي محتاجينه مرة واحدة
- Temurin JDK 17
- Android SDK: `platforms;android-35` + `platforms;android-36` + `build-tools;36.1.0` + `platform-tools`
- `npm i -g @bubblewrap/cli`
- ملف `~/.bubblewrap/config.json` فيه مسار الـJDK والـSDK:
  ```json
  {"jdkPath":"/path/to/jdk-17","androidSdkPath":"/path/to/android-sdk"}
  ```
  ملاحظة: bubblewrap بيتأكد إن فيه فولدر `tools` أو `bin` جوه مسار الـSDK. لو عندك
  `cmdline-tools` بس، اعمل `android-sdk/bin/sdkmanager` كسكريبت بسيط بينادي على
  `cmdline-tools/latest/bin/sdkmanager`.

## الأيقونة
المانيفست الحالي بيحط الأيقونات base64 جوه `manifest.webmanifest`، وbubblewrap محتاج
رابط PNG 512×512. الحل اللي استخدمناه:
1. صدّر `icon.svg` لـ`icon-512.png` (512×512) و`icon-maskable-512.png`.
2. شغّل سيرفر محلي: `python3 -m http.server 8099` في الفولدر اللي فيه الصور.
3. في `twa-manifest.json` خلي `iconUrl` و`maskableIconUrl` على
   `http://127.0.0.1:8099/icon-512.png` و`.../icon-maskable-512.png`.

## المفتاح (مهم)
مفتاح التوقيع **مش في الريبو**. مكانه:
- الملف: فولدر «عداد البنزين» على Google Drive الخاص بصاحب المشروع (`android.keystore`)
- كلمة السر: محفوظة في الـvault بتاع إنستنكت باسم «عداد البنزين - كلمة سر مفتاح التوقيع»

لو المفتاح ضاع، أي تحديث لازم يتشال ويتسطّب من جديد (الأندرويد بيرفض تحديث موقّع بمفتاح مختلف).

## البناء
```bash
# مفتاح جديد (لو مش موجود)
keytool -genkeypair -keystore android.keystore -alias android \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -dname "CN=Fuel Meter, OU=Personal, O=Amr Mohamed, L=Cairo, C=EG"

export JAVA_HOME=/path/to/jdk-17
export ANDROID_HOME=/path/to/android-sdk
export BUBBLEWRAP_KEYSTORE_PASSWORD='...'
export BUBBLEWRAP_KEY_PASSWORD='...'

bubblewrap build --skipPwaValidation
```
الناتج: `app-release-signed.apk` و`app-release-bundle.aab`.

## التحقق
```bash
$ANDROID_HOME/build-tools/36.1.0/apksigner verify --print-certs app-release-signed.apk
$ANDROID_HOME/build-tools/36.1.0/aapt dump badging app-release-signed.apk | head
```

## النسخة الحالية
- package: `io.github.matchtimeamr.fuelmeter`
- versionName `1.0.0` / versionCode `1`
- minSdk 24 (أندرويد 7 وأحدث) / targetSdk 36
- SHA-256 للشهادة: `34:D5:0D:FB:20:F8:1C:F7:DB:1A:3B:F7:62:3B:95:1F:C8:DB:AB:19:27:80:E5:A1:D1:6D:AB:4D:FB:89:22:F9`
- md5 للـAPK المبني: `39df5e6d9dcd538a74c5f6df8903408e` (1,578,772 بايت)
- نسخة الـAPK نفسها محفوظة في فولدر «عداد البنزين» على Google Drive.
