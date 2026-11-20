import { HistoryStorageData } from "shared/@types/historyStorage";
import Logger from "utils/Logger";

function shuffleArray(array: any[]): any[] {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

// Main function to combine, shuffle, and sort the data
export function processData(data: HistoryStorageData): any[] {
  // Combine all arrays into one
  const combinedArray = [
    ...(data?.flight ?? []),
    ...(data?.bags ?? []),
    ...(data?.lostRequests ?? []),
  ];

  // Shuffle the combined array
  // const shuffledArray = shuffleArray(combinedArray);

  // Sort the shuffled array based on the created_at property
  const sortedArray = combinedArray.sort((a, b) => {
    const dateA = new Date((a as any).created_at).getTime();
    const dateB = new Date((b as any).created_at).getTime();
    return dateA - dateB;
  });
  Logger.debug("StorageHistory", { combinedArray }, sortedArray);
  return sortedArray || [];
}


export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const day = date.getUTCDate();
  const month = date.getUTCMonth() + 1; // Months are zero-based
  const year = date.getUTCFullYear();
  
  return `${day}-${month}-${year}`;
}
