import { login } from "./Authentication.js";
import fs from 'fs';
import { DateTime } from "luxon";

export async function scrapeTransactions() {
    const { browser, page } = await login();
    await page.waitForLoadState("networkidle");
    await page.goto('https://transportnsw.info/opal-view/#/account/cards');
    await page.waitForSelector('.opal-selector__item:not(.opal-selector__item--add-new)', { timeout: 8000 });
    
    const cardElements = await page.$$('.opal-selector__item:not(.opal-selector__item--add-new)');
    const transactions = [];

    for (let i = 0; i < 2; i++) {
        const card = cardElements[i];
        const card_id = await card.$eval('.opal-selector__card-name', el =>
            el.getAttribute('aria-label') || el.innerText.trim()
        );
        await card.click();
        await page.waitForTimeout(800); 
        await page.waitForSelector('select.month-view-selector', { timeout: 5000 });
        await page.selectOption('select.month-view-selector', { value: '4: Object' });
        await page.waitForSelector('.card-activity-item.clickable', { timeout: 10000 });
        const activityContainers = await page.$$('.activity-by-date-container');

        for (const container of activityContainers) {
            const dateText = await container.$eval('.activity-date', el => el.innerText.trim());
            const rows = await container.$$('.card-activity-item.clickable');
            for (const row of rows) {
                const time = await row.$eval('.date', el => el.innerText.trim());
                const description = await row.$eval('.description', el => el.innerText.trim());
                const amountText = await row.$eval('.amount', el => el.innerText.trim());
                const amount = parseFloat(amountText.replace(/[^0-9.-]+/g,""));
                const currency = amountText.includes('$') ? 'AUD' : '';
                const trip_type = await row.evaluate(el => {
                    const classes = el.closest('.card-activity')?.className || '';
                    if (classes.includes('train')) return 'Train';
                    if (classes.includes('bus')) return 'Bus';
                    if (classes.includes('ferry')) return 'Ferry';
                    if (classes.includes('light-rail')) return 'Light Rail';
                    return 'Other';
                });

                let tap_on_location = null;
                let tap_off_location = null;
                try {
                    tap_on_location = await row.$eval('.from', el => el.innerText.trim());
                    tap_off_location = await row.$eval('.to', el => el.innerText.trim());
                } catch (e) {
                }

                const time_local = DateTime.fromFormat(`${dateText} ${time}`, 'cccc dd LLL yyyy HH:mm', { zone: 'Australia/Sydney' }).toISO();
                const time_utc = DateTime.fromISO(time_local).toUTC().toISO();

                transactions.push({
                    time_local,
                    time_utc,
                    amount,
                    currency,
                    description,
                    card_id,
                    trip_type,
                    tap_on_location,
                    tap_off_location
                });
            }
        }
    }
    fs.writeFileSync('transactions.json', JSON.stringify(transactions, null, 2));
    await browser.close();
}