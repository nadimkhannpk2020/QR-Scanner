package com.Qrscanner.hamiflab.ads

import android.content.Context
import android.util.DisplayMetrics
import android.view.WindowManager
import com.google.android.gms.ads.AdSize
import com.google.android.gms.ads.MobileAds

/**
 * Centralized Google AdMob SDK configuration for Qr scanner (com.Qrscanner.hamiflab).
 *
 * Uses Google's official TEST Banner Ad Unit IDs by default.
 * Replace SCANNER_BANNER_AD_UNIT_ID and RESULT_BANNER_AD_UNIT_ID with your real
 * AdMob Banner Ad Unit IDs before uploading a production release to Google Play Store.
 */
object AdMobConfig {
    // Official Google Test Banner Ad Unit ID — Scanner Screen
    const val SCANNER_BANNER_AD_UNIT_ID = "ca-app-pub-3940256099942544/6300978111"

    // Official Google Test Banner Ad Unit ID — Scan Result Screen
    const val RESULT_BANNER_AD_UNIT_ID = "ca-app-pub-3940256099942544/6300978111"

    fun initialize(context: Context) {
        MobileAds.initialize(context)
    }

    /**
     * Computes a responsive anchored adaptive banner size for the current screen width.
     */
    fun getAdaptiveBannerSize(context: Context): AdSize {
        val windowManager = context.getSystemService(Context.WINDOW_SERVICE) as WindowManager
        val displayMetrics = DisplayMetrics()
        @Suppress("DEPRECATION")
        windowManager.defaultDisplay.getMetrics(displayMetrics)
        val density = displayMetrics.density
        val adWidthPixels = displayMetrics.widthPixels.toFloat()
        val adWidthDp = (adWidthPixels / density).toInt().coerceAtLeast(320)
        return AdSize.getCurrentOrientationAnchoredAdaptiveBannerAdSize(context, adWidthDp)
    }
}
