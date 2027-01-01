import java.util.Properties

plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.compose.compiler)
    alias(libs.plugins.kotlin.serialization)
}

// Another server for development: ./gradlew installDebug -PapiBase=http://10.0.2.2:8099
val apiBase = providers.gradleProperty("apiBase").getOrElse("https://openweer.nl")

// Upload key: storeFile, storePassword, keyAlias and keyPassword. Lives outside git; see README.md.
val signing = Properties().apply {
    val file = rootProject.file(providers.gradleProperty("signing").getOrElse("../secrets/android/signing.properties"))
    if (file.exists()) {
        file.inputStream().use(::load)
        setProperty("storeFile", file.resolveSibling(getProperty("storeFile")).path)
    }
}

android {
    namespace = "nl.openweer.app"
    compileSdk { version = release(37) { minorApiLevel = 2 } }

    defaultConfig {
        applicationId = "nl.openweer.app"
        minSdk = 26
        targetSdk = 36
        versionCode = 3
        versionName = "2.2.0"
        buildConfigField("String", "API_BASE", "\"$apiBase\"")
    }

    buildFeatures {
        compose = true
        buildConfig = true
    }

    signingConfigs {
        if (!signing.isEmpty) create("upload") {
            storeFile = file(signing.getProperty("storeFile"))
            storePassword = signing.getProperty("storePassword")
            keyAlias = signing.getProperty("keyAlias")
            keyPassword = signing.getProperty("keyPassword")
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            buildConfigField("String", "API_BASE", "\"https://openweer.nl\"") // never the server of -PapiBase
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            // Every phone, old and new. Chromebooks translate this; only emulators need x86, and those get debug builds.
            ndk { abiFilters += listOf("arm64-v8a", "armeabi-v7a") }
            signingConfig = signingConfigs.findByName("upload")
        }
    }

    // The app speaks Dutch and English; its name and widgets are in German and French too.
    androidResources { localeFilters += listOf("nl", "en", "de", "fr") }
    testOptions { unitTests.isReturnDefaultValues = true }
    lint {
        warningsAsErrors = true
        // New library versions are Dependabot's job, not a reason to fail a build. ARM only is a choice; see `release`.
        disable += listOf("GradleDependency", "AndroidGradlePluginVersion", "NewerVersionAvailable", "OldTargetApi", "ChromeOsAbiSupport")
        disable += "LogNotTimber" // Timber only comes along with the map library
    }
}

kotlin {
    compilerOptions { allWarningsAsErrors = true }
}

// Writes app/gradle.lockfile, so security scanners also see the indirect packages.
configurations.matching { it.name == "releaseRuntimeClasspath" }.configureEach {
    resolutionStrategy.activateDependencyLocking()
}

dependencies {
    implementation(platform(libs.compose.bom))
    implementation(libs.activity.compose)
    implementation(libs.compose.foundation)
    implementation(libs.core.ktx)
    implementation(libs.coroutines.android)
    implementation(libs.lifecycle.viewmodel.compose)
    implementation(libs.maplibre)
    implementation(libs.okhttp)
    implementation(libs.serialization.json)

    testImplementation(libs.coroutines.test)
    testImplementation(libs.junit)
    testImplementation(libs.mockwebserver)
}
