import moment from "moment-timezone";
import { APP_TIMEZONE } from "utils/date";
import { BagData } from "shared/@types/Flight";

export const capitalizeFirstLetter = (str: string) => {
  return str && str.length ? str.charAt(0).toUpperCase() + str.slice(1) : str;
};

export const generateRandomNumber = (min: number, max: number) => {
  return Math.floor(min + Math.random() * (max + 1 - min));
};
export const handleDateFormat = (time: string) => {
  return moment
    .tz(time, "DD MMMM YYYY HH:mm", "en", true, APP_TIMEZONE)
    .format("M/D/YYYY HH:mm");
};

export const imageUrlToDataUri = async (url: string): Promise<string> => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to download image: ${response.status}`);
  }
  const blob = await response.blob();
  return await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Failed to convert image to base64"));
      }
    };
    reader.onerror = () => reject(new Error("Failed to read image"));
    reader.readAsDataURL(blob);
  });
};

export const generateQRCodeTemplate = (data: {
  bagData: BagData;
  qrCodeUrl: string;
}) => {
  const { bagData, qrCodeUrl } = data;
  const unloaded = bagData?.unloaded_data;
  const flight = bagData?.flight;

  const template = `
  <!DOCTYPE html>
  <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Bag Data</title>
        <style>
            body {
                font-family: Arial, sans-serif;
                margin: 0;
                padding: 0;
                color: #333;
            }
            .container {
                width: 100%;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
            }
            .header {
                text-align: center;
                margin-bottom: 20px;
                padding-bottom: 10px;
                border-bottom: 2px solid #eee;
            }
            .data-section {
                margin-bottom: 15px;
                padding: 10px;
                border: 1px solid #eee;
                border-radius: 5px;
            }
            .section-title {
                font-weight: bold;
                margin-bottom: 8px;
                font-size: 16px;
            }
            .data-row {
                display: flex;
                margin-bottom: 5px;
            }
            .data-label {
                font-weight: bold;
                width: 180px;
            }
            .data-value {
                flex: 1;
            }
            .qr-container {
                display: flex;
                justify-content: center;
                margin: 20px 0;
            }
            .qr-code {
                width: 150px;
                height: 150px;
            }
            @media print {
                .container {
                    width: 100%;
                    max-width: none;
                }
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h2>Baggage Information</h2>
                <div>${bagData?.bag_tag_no || ""}</div>
            </div>
            
            <!-- Passenger Data -->
            <div class="data-section">
                <div class="section-title">Passenger</div>
                <div class="data-row">
                    <div class="data-label">Name:</div>
                    <div class="data-value">${unloaded?.passenger_name || ""}</div>
                </div>
                <div class="data-row">
                    <div class="data-label">Phone:</div>
                    <div class="data-value">${unloaded?.passenger_phone || ""}</div>
                </div>
                <div class="data-row">
                    <div class="data-label">Email:</div>
                    <div class="data-value">${unloaded?.passenger_email || ""}</div>
                </div>
            </div>
            
            <!-- Airport Representative Data -->
            <div class="data-section">
                <div class="section-title">Airport Representative</div>
                <div class="data-row">
                    <div class="data-label">Name:</div>
                    <div class="data-value">${unloaded?.airpoter_name || ""}</div>
                </div>
                <div class="data-row">
                    <div class="data-label">Phone:</div>
                    <div class="data-value">${unloaded?.airpoter_phone || ""}</div>
                </div>
            </div>
            
            <!-- Item Information -->
            <div class="data-section">
                <div class="section-title">Item Information</div>
                <div class="data-row">
                    <div class="data-label">Quantity:</div>
                    <div class="data-value">${unloaded?.item_count ?? ""}</div>
                </div>
                <div class="data-row">
                    <div class="data-label">Description:</div>
                    <div class="data-value">${unloaded?.item_description || ""}</div>
                </div>
            </div>
            
            <!-- Flight Information -->
            <div class="data-section">
                <div class="section-title">Flight Information</div>
                <div class="data-row">
                    <div class="data-label">Flight Number:</div>
                    <div class="data-value">${flight?.flight_number || ""}</div>
                </div>
                <div class="data-row">
                    <div class="data-label">Airport:</div>
                    <div class="data-value">${flight?.airport || ""}${
                      flight?.airport_iata_code
                        ? ` (${flight.airport_iata_code})`
                        : ""
                    }</div>
                </div>
                <div class="data-row">
                    <div class="data-label">Airline:</div>
                    <div class="data-value">${flight?.airline_name || ""}</div>
                </div>
            </div>
            
            <!-- QR Code -->
            <div class="qr-container">
                <img class="qr-code" src="${qrCodeUrl}" alt="QR Code">
            </div>
        </div>
    </body>
  </html>
  `;

  return template;
};

export const generateDeliveryRequestQRCodeTemplate = (data: {
  bagTagNo: string;
  scanTime: string;
  status: string;
  createdAt: string;
  qrCodeUrl: string;
}) => {
  const { bagTagNo, scanTime, status, createdAt, qrCodeUrl } = data;

  const template = `
  <!DOCTYPE html>
  <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Delivery Request - Bag Tag</title>
        <style>
            body {
                font-family: Arial, sans-serif;
                margin: 0;
                padding: 0;
                color: #333;
            }
            .container {
                width: 100%;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
            }
            .header {
                text-align: center;
                margin-bottom: 20px;
                padding-bottom: 10px;
                border-bottom: 2px solid #eee;
            }
            .data-section {
                margin-bottom: 15px;
                padding: 10px;
                border: 1px solid #eee;
                border-radius: 5px;
            }
            .section-title {
                font-weight: bold;
                margin-bottom: 8px;
                font-size: 16px;
            }
            .data-row {
                display: flex;
                margin-bottom: 5px;
            }
            .data-label {
                font-weight: bold;
                width: 180px;
            }
            .data-value {
                flex: 1;
            }
            .status-badge {
                display: inline-block;
                padding: 2px 10px;
                border-radius: 5px;
                font-weight: bold;
                background-color: #E8EDF5;
                color: #002788;
            }
            .qr-container {
                display: flex;
                justify-content: center;
                margin: 20px 0;
            }
            .qr-code {
                width: 150px;
                height: 150px;
            }
            @media print {
                .container {
                    width: 100%;
                    max-width: none;
                }
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h2>Delivery Request - Bag Tag</h2>
            </div>

            <div class="data-section">
                <div class="section-title">Bag Information</div>
                <div class="data-row">
                    <div class="data-label">Bag Tag:</div>
                    <div class="data-value">${bagTagNo}</div>
                </div>
                <div class="data-row">
                    <div class="data-label">Status:</div>
                    <div class="data-value"><span class="status-badge">${status}</span></div>
                </div>
                <div class="data-row">
                    <div class="data-label">Scan Time:</div>
                    <div class="data-value">${scanTime}</div>
                </div>
                <div class="data-row">
                    <div class="data-label">Created At:</div>
                    <div class="data-value">${createdAt}</div>
                </div>
            </div>

            <div class="qr-container">
                <img class="qr-code" src="${qrCodeUrl}" alt="QR Code">
            </div>
        </div>
    </body>
  </html>
  `;

  return template;
};
