import { nowInAppTz } from "utils/date";

export function formatDate() {
  return nowInAppTz().format("YYYY-MM-DD HH:mm:ss");
}
