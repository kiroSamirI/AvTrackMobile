package com.avtrack

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.media.AudioManager
import android.media.SoundPool
import android.os.Vibrator
import android.util.Log
import com.facebook.react.bridge.*
import com.facebook.react.modules.core.DeviceEventManagerModule

class ScannerModule(private val reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

    companion object {
        private const val TAG = "UnitechScanner"
        private const val EVENT_BARCODE_SCANNED = "onBarcodeScanned"
        private const val EVENT_BARCODE_TYPE = "onBarcodeType"
        private const val EVENT_ERROR = "onScannerError"

        // Scanner Service Actions
        private const val ACTION_START_SCANSERVICE = "unitech.scanservice.start"
        private const val ACTION_CLOSE_SCANSERVICE = "unitech.scanservice.close"
        private const val ACTION_SCAN2KEY_SETTING = "unitech.scanservice.scan2key_setting"
        private const val ACTION_INIT_INTENT = "unitech.scanservice.init"
        private const val ACTION_RECEIVE_DATA = "unitech.scanservice.data"
        private const val ACTION_RECEIVE_DATABYTES = "unitech.scanservice.databyte"
        private const val ACTION_RECEIVE_DATALENGTH = "unitech.scanservice.datalength"
        private const val ACTION_RECEIVE_DATATYPE = "unitech.scanservice.datatype"
        private const val ACTION_SOFTWARE_SCANKEY = "unitech.scanservice.software_scankey"
        private const val ACTION_VIBRATION = "unitech.scanservice.vibration"
        private const val ACTION_SOUND = "unitech.scanservice.sound"
    }

    private var soundPool: SoundPool? = null
    private var soundId: Int = 0
    private var vibrator: Vibrator? = null
    private var isInitialized = false
    private var isScanning = false

    private val scannerReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            try {
                when (intent?.action) {
                    ACTION_RECEIVE_DATA -> {
                        val scannedData = intent.getStringExtra("text")
                        Log.d(TAG, "Scanned data: $scannedData")
                        playSuccessSound()
                        vibrateDevice()
                        sendEvent(EVENT_BARCODE_SCANNED, scannedData)
                    }
                    ACTION_RECEIVE_DATATYPE -> {
                        val barcodeType = intent.getIntExtra("text", -1)
                        sendEvent(EVENT_BARCODE_TYPE, barcodeType.toString())
                    }
                    ACTION_RECEIVE_DATABYTES -> {
                        val barcodeBytes = intent.getByteArrayExtra("text")
                        val hexString = barcodeBytes?.joinToString("") { 
                            "%02X".format(it) 
                        }
                        sendEvent("onBarcodeBytesData", hexString)
                    }
                }
            } catch (e: Exception) {
                Log.e(TAG, "Error in scanner receiver: ${e.message}", e)
                sendEvent(EVENT_ERROR, "Scanner error: ${e.message}")
            }
        }
    }

    init {
        try {
            initializeScanner()
        } catch (e: Exception) {
            Log.e(TAG, "Error in initialization: ${e.message}", e)
        }
    }

    override fun getName(): String = "ScannerModule"

    private fun initializeScanner() {
        if (!isInitialized) {
            // Initialize sound
            soundPool = SoundPool(1, AudioManager.STREAM_NOTIFICATION, 100)
            soundId = soundPool?.load("/etc/Scan_new.ogg", 1) ?: 0

            // Initialize vibrator
            vibrator = reactContext.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator

            // Register receiver
            val intentFilter = IntentFilter().apply {
                addAction(ACTION_RECEIVE_DATA)
                addAction(ACTION_RECEIVE_DATATYPE)
                addAction(ACTION_RECEIVE_DATABYTES)
                addAction(ACTION_RECEIVE_DATALENGTH)
            }
            reactContext.registerReceiver(scannerReceiver, intentFilter, Context.RECEIVER_NOT_EXPORTED)
            isInitialized = true
        }
    }

    private fun sendEvent(eventName: String, data: String?) {
        try {
            reactContext
                .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
                .emit(eventName, data)
        } catch (e: Exception) {
            Log.e(TAG, "Error sending event: ${e.message}", e)
        }
    }

    private fun playSuccessSound() {
        try {
            soundPool?.play(soundId, 1f, 1f, 0, 0, 1f)
        } catch (e: Exception) {
            Log.e(TAG, "Error playing sound: ${e.message}", e)
        }
    }

    private fun vibrateDevice() {
        try {
            vibrator?.vibrate(100)
        } catch (e: Exception) {
            Log.e(TAG, "Error during vibration: ${e.message}", e)
        }
    }

    @ReactMethod
    fun startService(promise: Promise) {
        try {
            val intent = Intent(ACTION_START_SCANSERVICE)
            reactContext.sendBroadcast(intent)
            
            // Initialize scan2key and intent modes
            configureScanMode(true)
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("SERVICE_ERROR", "Failed to start scanner service: ${e.message}")
        }
    }

    @ReactMethod
    fun startScanning(promise: Promise) {
        try {
            if (!isScanning) {
                val intent = Intent(ACTION_SOFTWARE_SCANKEY).apply {
                    putExtra("scan", true)
                }
                reactContext.sendBroadcast(intent)
                isScanning = true
                promise.resolve(true)
            } else {
                promise.resolve(false)
            }
        } catch (e: Exception) {
            promise.reject("SCAN_ERROR", "Failed to start scanning: ${e.message}")
        }
    }

    @ReactMethod
    fun stopScanning(promise: Promise) {
        try {
            if (isScanning) {
                val intent = Intent(ACTION_SOFTWARE_SCANKEY).apply {
                    putExtra("scan", false)
                }
                reactContext.sendBroadcast(intent)
                isScanning = false
                promise.resolve(true)
            } else {
                promise.resolve(false)
            }
        } catch (e: Exception) {
            promise.reject("SCAN_ERROR", "Failed to stop scanning: ${e.message}")
        }
    }

    @ReactMethod
    fun enableVibration(enable: Boolean, promise: Promise) {
        try {
            val intent = Intent(ACTION_VIBRATION).apply {
                putExtra("vibration", enable)
            }
            reactContext.sendBroadcast(intent)
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("VIBRATION_ERROR", "Failed to set vibration: ${e.message}")
        }
    }

    @ReactMethod
    fun enableSound(enable: Boolean, promise: Promise) {
        try {
            val intent = Intent(ACTION_SOUND).apply {
                putExtra("sound", enable)
            }
            reactContext.sendBroadcast(intent)
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("SOUND_ERROR", "Failed to set sound: ${e.message}")
        }
    }

    private fun configureScanMode(enableIntent: Boolean) {
        try {
            // Enable intent mode
            val intentModeIntent = Intent(ACTION_INIT_INTENT).apply {
                putExtra("enable", enableIntent)
            }
            reactContext.sendBroadcast(intentModeIntent)

            // Configure scan2key mode
            val scan2keyIntent = Intent(ACTION_SCAN2KEY_SETTING).apply {
                putExtra("scan2key", !enableIntent)
            }
            reactContext.sendBroadcast(scan2keyIntent)
        } catch (e: Exception) {
            Log.e(TAG, "Error configuring scan mode: ${e.message}", e)
        }
    }

    override fun onCatalystInstanceDestroy() {
        try {
            if (isInitialized) {
                reactContext.unregisterReceiver(scannerReceiver)
                soundPool?.release()
                soundPool = null
                isInitialized = false
            }
        } catch (e: Exception) {
            Log.e(TAG, "Error during cleanup: ${e.message}", e)
        }
        super.onCatalystInstanceDestroy()
    }
}