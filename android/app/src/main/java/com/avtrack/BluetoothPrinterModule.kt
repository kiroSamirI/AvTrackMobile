package com.avtrack

import android.Manifest
import android.bluetooth.BluetoothAdapter
import android.bluetooth.BluetoothDevice
import android.bluetooth.BluetoothSocket
import android.content.pm.PackageManager
import android.os.Build
import android.util.Log
import androidx.core.content.ContextCompat
import com.facebook.react.bridge.*
import java.io.OutputStream
import java.util.UUID
import java.util.concurrent.Executors

class BluetoothPrinterModule(
    private val reactContext: ReactApplicationContext,
) : ReactContextBaseJavaModule(reactContext) {

    companion object {
        private const val TAG = "BluetoothPrinter"
        private val SPP_UUID: UUID =
            UUID.fromString("00001101-0000-1000-8000-00805F9B34FB")
    }

    private val executor = Executors.newSingleThreadExecutor()
    private var socket: BluetoothSocket? = null
    private var outputStream: OutputStream? = null

    override fun getName(): String = "BluetoothPrinter"

    @ReactMethod
    fun isBluetoothEnabled(promise: Promise) {
        try {
            val adapter = BluetoothAdapter.getDefaultAdapter()
            promise.resolve(adapter != null && adapter.isEnabled)
        } catch (e: Exception) {
            promise.reject("BT_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun getBondedDevices(promise: Promise) {
        try {
            if (!hasBluetoothPermission()) {
                promise.reject("BT_PERMISSION", "Bluetooth permission not granted")
                return
            }
            val adapter = BluetoothAdapter.getDefaultAdapter()
            if (adapter == null) {
                promise.reject("BT_UNAVAILABLE", "Bluetooth not available")
                return
            }
            if (!adapter.isEnabled) {
                promise.reject("BT_DISABLED", "Bluetooth is disabled")
                return
            }

            val devices = Arguments.createArray()
            adapter.bondedDevices?.forEach { device ->
                val map = Arguments.createMap()
                map.putString("name", device.name ?: "Unknown")
                map.putString("address", device.address)
                devices.pushMap(map)
            }
            promise.resolve(devices)
        } catch (e: SecurityException) {
            promise.reject("BT_PERMISSION", e.message, e)
        } catch (e: Exception) {
            promise.reject("BT_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun printTspl(address: String, tspl: String, promise: Promise) {
        executor.execute {
            try {
                if (!hasBluetoothPermission()) {
                    promise.reject("BT_PERMISSION", "Bluetooth permission not granted")
                    return@execute
                }
                val adapter = BluetoothAdapter.getDefaultAdapter()
                if (adapter == null || !adapter.isEnabled) {
                    promise.reject("BT_DISABLED", "Bluetooth is disabled")
                    return@execute
                }

                val device: BluetoothDevice = adapter.getRemoteDevice(address)
                closeConnectionQuietly()

                val createdSocket =
                    device.createRfcommSocketToServiceRecord(SPP_UUID)
                adapter.cancelDiscovery()
                createdSocket.connect()

                socket = createdSocket
                outputStream = createdSocket.outputStream

                val payload = if (tspl.endsWith("\n")) tspl else "$tspl\n"
                outputStream?.write(payload.toByteArray(Charsets.UTF_8))
                outputStream?.flush()

                // Give the printer a moment to consume the job before closing.
                Thread.sleep(300)
                closeConnectionQuietly()

                promise.resolve(true)
            } catch (e: SecurityException) {
                closeConnectionQuietly()
                Log.e(TAG, "Permission error", e)
                promise.reject("BT_PERMISSION", e.message, e)
            } catch (e: Exception) {
                closeConnectionQuietly()
                Log.e(TAG, "Print failed", e)
                promise.reject("BT_PRINT_FAILED", e.message, e)
            }
        }
    }

    @ReactMethod
    fun disconnect(promise: Promise) {
        try {
            closeConnectionQuietly()
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("BT_ERROR", e.message, e)
        }
    }

    private fun hasBluetoothPermission(): Boolean {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            ContextCompat.checkSelfPermission(
                reactContext,
                Manifest.permission.BLUETOOTH_CONNECT,
            ) == PackageManager.PERMISSION_GRANTED
        } else {
            true
        }
    }

    private fun closeConnectionQuietly() {
        try {
            outputStream?.close()
        } catch (_: Exception) {
        }
        try {
            socket?.close()
        } catch (_: Exception) {
        }
        outputStream = null
        socket = null
    }
}
