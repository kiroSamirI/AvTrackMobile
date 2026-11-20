import { MMKV } from "react-native-mmkv";

const encryptedStorage = new MMKV({
  id: "AVEncryptedStorage",
  encryptionKey: "*&^%$#@!MySecretKey1234567890*&^%$#@!",
});

const storage = new MMKV();

export { encryptedStorage, storage };
