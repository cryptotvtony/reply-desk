# Reply Desk

Customers ask the same questions all day. Paste their messages here, and Grok drafts a reply to each one. You read it, change it and send it yourself.

It runs on your own computer. It never sends anything to a customer.

## What it checks

- Grok may only use the facts you write about your shop.
- Complaints, refunds, allergy questions and anything it isn't sure about are marked **Check this**.
- A second check, done by plain code, marks any number that isn't in your shop facts or the customer's message.

It can still make mistakes. Read every reply before you send it.

## Try it without a key

You need [Node.js](https://nodejs.org) 20.12 or newer. There is nothing else to install.

```
git clone https://github.com/cryptotvtony/reply-desk.git
cd reply-desk
npm run demo
```

Open http://localhost:3000. Demo mode shows sample text and doesn't call Grok.

## Use it with Grok

1. Get an API key from [console.x.ai](https://console.x.ai). xAI charges for API use.
2. Create a file called `.env` with this line: `XAI_API_KEY=your-key`
3. Copy `shop.example.txt` to `shop.txt` and write your own prices, hours and delivery rules.
4. Run `npm start`.

Git ignores `.env` and `shop.txt`, so your key and shop facts stay out of the repository.

To use another Grok model, add `GROK_MODEL=model-name` to `.env`. The default is `grok-4.7`.

## Privacy

The messages you paste are sent to xAI to write the drafts. The app asks xAI not to store the response, and it keeps no copy itself. Remove names, phone numbers and addresses before you paste.

## Tests

`npm test` runs against a stand-in for the Grok API, so it needs no key and costs nothing.

## About

Made by [Tony Emeka](https://tonyemeka.com) in Lagos, with help from AI coding tools. MIT licence.
