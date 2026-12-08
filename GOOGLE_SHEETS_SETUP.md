# Google Sheets User Registration Integration

This guide provides the necessary code and steps to store user registration data from your website into a Google Sheet using Google Apps Script.

## 1. Google Apps Script Code

Create a new Google Apps Script (script.google.com) and paste the following code:

```javascript
/**
 * Google Apps Script Web App for capturing User Registration data
 * Requirements:
 * 1. Create a Google Sheet named "Users" (or update the name in the script)
 * 2. Add headers in the first row: Name, Email, Phone, Password, Date & Time
 */

function doPost(e) {
  try {
    // 1. Spreadsheet & Sheet Setup
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName("Users");
    
    // If "Users" sheet doesn't exist, create it and add headers
    if (!sheet) {
      sheet = ss.insertSheet("Users");
      sheet.appendRow(["Name", "Email", "Phone", "Password", "Date & Time"]);
      
      // Basic formatting for headers
      sheet.getRange("A1:E1").setFontWeight("bold");
      sheet.setFrozenRows(1);
    }
    
    // 2. Extract Data from POST request (FormData)
    var name = e.parameter.name;
    var email = e.parameter.email;
    var phone = e.parameter.phone;
    var password = e.parameter.password;
    var dateTime = e.parameter.dateTime || new Date().toLocaleString();
    
    // 3. Append Data
    sheet.appendRow([name, email, phone, password, dateTime]);
    
    // 4. Return Success Response
    return ContentService
      .createTextOutput(JSON.stringify({ status: "success", message: "User registered successfully" }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: "error", message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Optional: doGet to test if the script is alive
function doGet() {
  return ContentService.createTextOutput("Users Registration Web App is live.");
}
```

## 2. Deployment Steps (Web App)

1.  **Open Google Sheets:** Create a new Google Sheet or open your existing one.
2.  **Open Apps Script:** Go to `Extensions` > `Apps Script`.
3.  **Paste Code:** Replace any existing code in `Code.gs` with the code provided above.
4.  **Save Project:** Click the disk icon and name your project (e.g., "Chronos User Tracker").
5.  **Deploy:**
    *   Click the **Deploy** button > **New deployment**.
    *   Select type: **Web app**.
    *   Description: "User Registration Backend".
    *   Execute as: **Me** (your email).
    *   Who has access: **Anyone** (This is required for the website to send data without authentication).
6.  **Authorize:** Click **Deploy**. You will be prompted to authorize the script to access your Google Sheets. Choose your account and click "Allow" (if you see a "Google hasn't verified this app" screen, click "Advanced" > "Go to [Project Name] (unsafe)").
7.  **Copy URL:** Copy the **Web App URL** provided at the end. It will look like `https://script.google.com/macros/s/.../exec`.

## 3. Implementation in Website

In your website's environment variables or `App.tsx`, set the `VITE_GOOGLE_SHEETS_USERS_URL` to the URL you just copied.

### Frontend Example:

```javascript
const sendUserDataToSheet = async (name, email, phone, pass) => {
  const scriptUrl = "YOUR_SCRIPT_URL_HERE";

  const data = new FormData();
  data.append('name', name);
  data.append('email', email);
  data.append('phone', phone || 'N/A');
  data.append('password', pass);
  data.append('dateTime', new Date().toLocaleString());

  try {
    await fetch(scriptUrl, {
      method: 'POST',
      mode: 'no-cors', // Essential for GAS
      body: data
    });
    console.log("Registration logged to Google Sheets");
  } catch (error) {
    console.error("Error logging to Google Sheets:", error);
  }
};
```

---
**Security Note:** Storing passwords in a Google Sheet is generally discouraged for high-security applications. Consider alternative ways to track user activity if you are worried about plain-text storage.
