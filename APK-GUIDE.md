# AURUM IQ — Générer l'APK Android

Le projet est déjà configuré avec **Capacitor** (`capacitor.config.ts`, appId `com.aurum.iq`).
Il ne reste qu'à compiler sur une machine locale (le SDK Android ne peut pas tourner dans un navigateur).

## Prérequis

- [Node.js](https://nodejs.org) ≥ 18
- [Android Studio](https://developer.android.com/studio) (installe le SDK Android + JDK)
- Après installation d'Android Studio : **SDK Manager** → cocher *Android SDK Platform 34* et *Android SDK Build-Tools*

## Générer un APK debug (installation directe sur téléphone)

```bash
# 1. Installer les dépendances
npm install

# 2. Compiler l'application web dans dist/
npm run build

# 3. Créer le projet Android natif (première fois uniquement)
npx cap add android

# 4. Copier le build web dans le projet Android
npx cap sync android

# 5. Compiler l'APK
cd android
./gradlew assembleDebug        # Windows : gradlew.bat assembleDebug
```

**Résultat :** `android/app/build/outputs/apk/debug/app-debug.apk`

Transférez ce fichier sur votre téléphone, ouvrez-le et autorisez
*« Installer des applications inconnues »* pour l'app Fichiers. C'est tout.

## Alternative visuelle (Android Studio)

```bash
npx cap open android
```

Puis dans Android Studio : **Build → Build App Bundle(s) / APK(s) → Build APK(s)**.

## APK signé (publication Play Store ou distribution)

```bash
# 1. Créer un keystore (une seule fois — gardez-le précieusement)
keytool -genkey -v -keystore aurum-iq.keystore -alias aurum-iq -keyalg RSA -keysize 2048 -validity 10000

# 2. Compiler la version release
cd android
./gradlew assembleRelease
```

Puis configurez la signature dans `android/app/build.gradle` (bloc `signingConfigs`)
avec le chemin du keystore, son mot de passe et l'alias. Le Play Store exige
ensuite un **AAB** (`./gradlew bundleRelease`) plutôt qu'un APK.

## Changer l'icône Android

L'icône actuelle est `public/icons/icon.svg` (utilisée par la PWA).
Pour les icônes natives Android : dans Android Studio, clic droit sur `android/app/src/main/res`
→ **New → Image Asset** → choisissez un PNG 1024×1024 → *Next* → *Finish*.

## Après chaque mise à jour du code web

```bash
npm run build && npx cap sync android
```

puis recompilez l'APK (`./gradlew assembleDebug`).

## Installation sans APK (PWA — fonctionne déjà ici)

L'app est aussi une **PWA installable** : sur Android, ouvrez-la dans Chrome →
menu ⋮ → **« Installer l'application »**. Elle apparaît sur l'écran d'accueil,
en plein écran, avec fonctionnement hors-ligne.
