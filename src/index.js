import { login } from "./Authentication.js";
import { scrapeTransactions } from "./Scraper.js";

async function main() {
    const { browser, cookies, localStorage} = await login();
    console.log('Cookies:', cookies);
    console.log('LocalStorage:', localStorage);

    await scrapeTransactions();
    await browser.close();
}

main();
