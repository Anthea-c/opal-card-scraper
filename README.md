# Opal Card Transaction Scraper
## Features

- Login to Opal website using username and password.
- Scrape transaction history for multiple Opal cards.
- Save all transactions to a JSON file (`transactions.json`).

## Installation
1. Clone this repository:
git clone https://github.com/Anthea-c/opal-card-scraper.git
cd opal-card-scraper

2. Install dependencies:
npm init -y
npm install playwright dotenv luxon

3. Create a .env file
USERNAME=your_opal_username
PASSWORD=your_opal_password

## Usage
node src/index.js
