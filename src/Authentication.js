import { chromium } from 'playwright';
import dotenv from 'dotenv';
dotenv.config();

export async function login() {
    const browser = await chromium.launch({headless: true});
    const context = await browser.newContext();
    const page = await context.newPage();
    const username = process.env.USERNAME;
    const password = process.env.PASSWORD;

    await page.goto("https://transportnsw.info/tickets-fares/opal-login#/login");
    await page.fill('input[name="username"]', username);
    await page.fill('input[name="password"]', password);
    await page.locator('button.opal-username-login').click();
    await page.waitForURL('**/opal-view/#/account/cards');
    const cookies = await context.cookies();
    const localStorage = await page.evaluate(() => Object.assign({}, window.localStorage));

    await page.goto("https://transportnsw.info/opal-view/#/account/history");
    if (!page.url().includes('/account/history')) {
        throw new Error("Session token is invalid or login failed");
    }

    return {browser, context, page, cookies, localStorage};
}