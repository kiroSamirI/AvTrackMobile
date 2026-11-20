import { NativeModules, PermissionsAndroid, Platform } from "react-native";
import { storage } from "utils/Storage/Storage";
import Logger from "utils/Logger";

const PREFERRED_PRINTER_KEY = "preferredBluetoothPrinterAddress";
const XP428_NAME_HINTS = ["xp-428", "xp428", "xprinter", "428b"];

export type BluetoothDeviceInfo = {
  name: string;
  address: string;
};

type BagLabelPrintData = {
  bagTagNo?: string;
  passengerName?: string;
  passengerPhone?: string;
  passengerEmail?: string;
  airportRepName?: string;
  airportRepPhone?: string;
  itemCount?: number | string;
  itemDescription?: string;
  flightNumber?: string;
  airport?: string;
  airportIata?: string;
  airlineName?: string;
  qrPayload?: string;
};

type BluetoothPrinterNative = {
  isBluetoothEnabled: () => Promise<boolean>;
  getBondedDevices: () => Promise<BluetoothDeviceInfo[]>;
  printTspl: (address: string, tspl: string) => Promise<boolean>;
  disconnect: () => Promise<boolean>;
};

const NativeBluetoothPrinter =
  NativeModules.BluetoothPrinter as BluetoothPrinterNative | undefined;

const ensureNativeModule = () => {
  if (!NativeBluetoothPrinter) {
    throw new Error("BluetoothPrinter native module is not linked");
  }
  return NativeBluetoothPrinter;
};

const sanitize = (value?: string | number | null) =>
  String(value ?? "")
    .replace(/"/g, "'")
    .replace(/[\r\n]+/g, " ")
    .trim();

export const requestBluetoothPermissions = async (): Promise<boolean> => {
  if (Platform.OS !== "android") {
    return false;
  }

  if (Platform.Version >= 31) {
    const result = await PermissionsAndroid.requestMultiple([
      PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
      PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
    ]);
    return (
      result[PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT] ===
        PermissionsAndroid.RESULTS.GRANTED &&
      result[PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN] ===
        PermissionsAndroid.RESULTS.GRANTED
    );
  }

  const location = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
  );
  return location === PermissionsAndroid.RESULTS.GRANTED;
};

export const buildUnloadedBagTspl = (data: BagLabelPrintData): string => {
  const bagTag = sanitize(data.bagTagNo) || "N/A";
  const passenger = sanitize(data.passengerName) || "-";
  const phone = sanitize(data.passengerPhone) || "-";
  const email = sanitize(data.passengerEmail) || "-";
  const repName = sanitize(data.airportRepName) || "-";
  const repPhone = sanitize(data.airportRepPhone) || "-";
  const qty = sanitize(data.itemCount) || "-";
  const desc = sanitize(data.itemDescription) || "-";
  const flight = sanitize(data.flightNumber) || "-";
  const airport = sanitize(
    data.airportIata
      ? `${data.airport || ""} (${data.airportIata})`
      : data.airport,
  ) || "-";
  const airline = sanitize(data.airlineName) || "-";
  const qr = sanitize(data.qrPayload || data.bagTagNo) || bagTag;

  // XP-428B uses TSPL. Default label size works for common 100x150mm stock.
  return [
    "SIZE 100 mm,150 mm",
    "GAP 2 mm,0",
    "DIRECTION 1",
    "CLS",
    `TEXT 30,30,"3",0,1,1,"Bag: ${bagTag}"`,
    `TEXT 30,90,"2",0,1,1,"Passenger: ${passenger}"`,
    `TEXT 30,130,"2",0,1,1,"Phone: ${phone}"`,
    `TEXT 30,170,"2",0,1,1,"Email: ${email}"`,
    `TEXT 30,230,"2",0,1,1,"Airport Rep: ${repName}"`,
    `TEXT 30,270,"2",0,1,1,"Rep Phone: ${repPhone}"`,
    `TEXT 30,330,"2",0,1,1,"Qty: ${qty}"`,
    `TEXT 30,370,"2",0,1,1,"Desc: ${desc}"`,
    `TEXT 30,430,"2",0,1,1,"Flight: ${flight}"`,
    `TEXT 30,470,"2",0,1,1,"Airport: ${airport}"`,
    `TEXT 30,510,"2",0,1,1,"Airline: ${airline}"`,
    `QRCODE 280,560,L,6,A,0,"${qr}"`,
    "PRINT 1",
    "",
  ].join("\r\n");
};

const isXp428Device = (device: BluetoothDeviceInfo) => {
  const name = (device.name || "").toLowerCase();
  return XP428_NAME_HINTS.some((hint) => name.includes(hint));
};

export const getPreferredPrinterAddress = (): string | undefined => {
  return storage.getString(PREFERRED_PRINTER_KEY) || undefined;
};

export const setPreferredPrinterAddress = (address: string) => {
  storage.set(PREFERRED_PRINTER_KEY, address);
};

export const resolvePrinterDevice = async (): Promise<BluetoothDeviceInfo> => {
  const native = ensureNativeModule();
  const enabled = await native.isBluetoothEnabled();
  if (!enabled) {
    throw new Error("Bluetooth is disabled. Please enable Bluetooth.");
  }

  const devices = await native.getBondedDevices();
  if (!devices?.length) {
    throw new Error(
      "No paired Bluetooth printers found. Pair XP-428B in Android Bluetooth settings first.",
    );
  }

  const preferredAddress = getPreferredPrinterAddress();
  const preferred = preferredAddress
    ? devices.find((d) => d.address === preferredAddress)
    : undefined;
  if (preferred) {
    return preferred;
  }

  const xp428 = devices.find(isXp428Device);
  if (xp428) {
    setPreferredPrinterAddress(xp428.address);
    return xp428;
  }

  // Fall back to first paired device, but keep list available to caller via error message.
  const list = devices.map((d) => `${d.name} (${d.address})`).join(", ");
  Logger.debug("BluetoothPrinter", "No XP-428B match, using first device", {
    devices,
  });
  const first = devices[0];
  setPreferredPrinterAddress(first.address);
  Logger.debug("BluetoothPrinter", "Available printers", list);
  return first;
};

export const listBondedPrinters = async (): Promise<BluetoothDeviceInfo[]> => {
  const native = ensureNativeModule();
  return native.getBondedDevices();
};

export const printTsplToDevice = async (
  address: string,
  tspl: string,
): Promise<void> => {
  const native = ensureNativeModule();
  await native.printTspl(address, tspl);
  setPreferredPrinterAddress(address);
};

export const printUnloadedBagLabel = async (
  data: BagLabelPrintData,
  address?: string,
): Promise<BluetoothDeviceInfo> => {
  const granted = await requestBluetoothPermissions();
  if (!granted) {
    throw new Error("Bluetooth permission denied");
  }

  const device = address
    ? { name: address, address }
    : await resolvePrinterDevice();
  const tspl = buildUnloadedBagTspl(data);
  Logger.debug("BluetoothPrinter", "Printing TSPL to", device);
  await printTsplToDevice(device.address, tspl);
  return device;
};
