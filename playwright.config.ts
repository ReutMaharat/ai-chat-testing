import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests', // התיקייה שבה נמצאים הטסטים שלך
  fullyParallel: true, // מריץ טסטים במקביל כדי לחסוך זמן
  reporter: 'html',    // מייצר דוח HTML יפה בסוף ההרצה
  
  use: {
    /* הגדרות עבור כל הטסטים */
    baseURL: 'https://automationexercise.com', // כתובת הבסיס
    screenshot: 'only-on-failure',             // צילום מסך רק בכישלון
    video: 'retain-on-failure',                // וידאו רק בכישלון
    trace: 'on-first-retry',                  // הקלטת Trace לדיבאג
  },

  /* הגדרת דפדפנים */
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});