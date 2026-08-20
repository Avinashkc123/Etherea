# ETHEREA content sheet setup

This is a **separate** spreadsheet from `ETHEREA — Journey Enquiries`.

Name it: **ETHEREA — Website Content**

## Tabs

Create exactly these three tabs:

1. `Journeys`
2. `Experiences`
3. `Wellness`

Import the matching CSV files in this folder, or paste the headers and rows by hand.

## Journeys columns

`id` `active` `order` `title` `headline` `description` `location` `image` `cta`

## Experiences columns

`id` `active` `order` `title` `description` `image`

## Wellness columns

`id` `active` `order` `title` `description` `image`

- `active` must be `TRUE` to show the row
- `order` controls display order (1, 2, 3…)
- `image` must be a public `https://` URL
- Do not use the enquiry sheet for this content

## Deploy the read-only API

1. Open **ETHEREA — Website Content**
2. Extensions → Apps Script
3. Paste `apps-script/ContentAPI.gs`
4. Deploy → New deployment → Web app
5. Execute as: **Me**
6. Who has access: **Anyone**
7. Copy the `/exec` URL
8. Paste it into `js/content.js` as `ETHEREA_CONTENT_API_URL`

Until that URL is set, the live site keeps using the current hardcoded ETHEREA content.

## Editing later

Change a title, description, image URL, `active`, `order`, or add a row. Refresh the website. No code change is required for normal edits.
