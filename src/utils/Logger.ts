import Config from "react-native-config";
import Reactotron from "../../ReactotronConfig";

/**
 * Centralized logger that suppresses all output in production.
 *
 * Enabled when: __DEV__ is true OR APP_ENV is not "production".
 *
 * In dev builds logs are also forwarded to Reactotron for easier
 * inspection alongside network traffic and Redux state.
 *
 * Usage:
 *   Logger.debug("LoginScreen", "Auth state", { token });
 *   Logger.info("FlightsService", "Fetched flights", response);
 *   Logger.warn("Scanner", "Device not ready");
 *   Logger.error("BagsService", "Failed to assign bag", err);
 */

const isEnabled = __DEV__ || Config.APP_ENV !== "production";

const Logger = {
  debug(tag: string, ...args: unknown[]): void {
    if (!isEnabled) return;
    // eslint-disable-next-line no-console
    console.log(`[DEBUG][${tag}]`, ...args);
    Reactotron.log?.(`[DEBUG][${tag}]`, ...args);
  },

  info(tag: string, ...args: unknown[]): void {
    if (!isEnabled) return;
    // eslint-disable-next-line no-console
    console.info(`[INFO][${tag}]`, ...args);
    Reactotron.log?.(`[INFO][${tag}]`, ...args);
  },

  warn(tag: string, ...args: unknown[]): void {
    if (!isEnabled) return;
    // eslint-disable-next-line no-console
    console.warn(`[WARN][${tag}]`, ...args);
    Reactotron.warn?.(`[WARN][${tag}] ${args.map(String).join(" ")}`);
  },

  error(tag: string, ...args: unknown[]): void {
    if (!isEnabled) return;
    // eslint-disable-next-line no-console
    console.error(`[ERROR][${tag}]`, ...args);
    Reactotron.error?.(`[ERROR][${tag}] ${args.map(String).join(" ")}`, null);
  },
};

export default Logger;
