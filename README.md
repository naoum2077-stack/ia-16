# SmartForex AI - Professional Trader Analysis

This is a simple web application that provides Forex trading analysis and predictions based on technical indicators. It's built with plain HTML, CSS, and JavaScript.

## File Structure

The project is organized into the following files:

- `Qwen_html_20251126_e7yv2x416.html`: The main HTML file that defines the structure of the web page.
- `styles.css`: This file contains all the CSS rules for styling the application, giving it a modern, dark-themed look.
- `scripts.js`: This file contains all the JavaScript code that powers the application's logic. It handles:
    - Populating the currency pair and timeframe selectors.
    - Fetching market data from the Twelve Data API.
    - Calculating technical indicators (EMA, RSI, Stochastic).
    - Generating and displaying trading predictions.

## How to Use

1. **Open the HTML file**: Simply open the `Qwen_html_20251126_e7yv2x416.html` file in your web browser.
2. **API Key**: The application comes with a pre-set API key for the Twelve Data service. You can optionally enter your own API key in the input field at the bottom of the page and click "Update API".
3. **Select Pair and Timeframe**: Choose a currency pair and a time frame from the dropdown menus.
4. **Analyze**: Click the "Analyze and Predict" button.
5. **View Results**: The application will display a prediction (Buy, Sell, or Wait) along with a confidence score and detailed analysis.

## How to Upload to the Internet

To make this website available online, you need to upload all three files (`Qwen_html_20251126_e7yv2x416.html`, `styles.css`, and `scripts.js`) to a web hosting service.

1.  **Choose a hosting provider**: There are many free and paid web hosting providers (e.g., Netlify, Vercel, GitHub Pages, or any shared hosting).
2.  **Upload the files**: Use the provider's file manager or an FTP client (like FileZilla) to upload the three files to the main directory of your website (often called `public_html` or `www`).
3.  **Access your site**: Once uploaded, you should be able to access the website through the domain name provided by your hosting service. Make sure the main HTML file is named in a way that the server recognizes it as the default page (like `index.html`), or you might have to rename `Qwen_html_20251126_e7yv2x416.html` to `index.html`.

---
This project was structured and refactored by the Gemini CLI agent.
