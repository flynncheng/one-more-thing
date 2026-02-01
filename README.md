# Checkout Consent Checkbox Extension

A Shopify Plus checkout UI extension that adds a mandatory consent checkbox before the Pay Now button.

## Features

- Displays a checkbox that customers must check before completing their purchase
- Blocks checkout progress if the checkbox is not checked
- Shows an error banner when customers attempt to proceed without checking the box
- Saves the consent as a cart attribute (`customer_consent`) for order records

## Requirements

- Shopify Plus plan (required for checkout UI extensions)
- Shopify CLI v3.70.0 or higher
- Node.js 18.x or higher

## Setup Instructions

### 1. Create a new Shopify app (if you don't have one)

If you're adding this to an existing app, skip to step 2.

```bash
# Create a new app
shopify app init

# When prompted, select your partner organization and create a new app
```

### 2. Link to your Shopify store

```bash
cd checkout-consent-extension
npm install
shopify app dev
```

This will:
- Prompt you to link to your Partner organization
- Create/select an app
- Connect to your development store
- Start the development server

### 3. Deploy the extension

```bash
shopify app deploy
```

### 4. Enable the extension in your store

1. Go to your Shopify admin
2. Navigate to **Settings** > **Checkout**
3. Click **Customize** to open the checkout editor
4. Find "Checkout Consent Checkbox" in the available extensions
5. Drag it to your desired location (it will appear before the Pay Now button by default)
6. Configure the `block_progress` capability if prompted
7. Save changes

## Customization

### Change the checkbox text

Edit the text in `extensions/checkout-consent/src/Checkout.tsx`:

```tsx
<Checkbox ...>
  Your custom consent text here.
</Checkbox>
```

### Change the error message

Edit the error messages in the `useBuyerJourneyIntercept` hook:

```tsx
errors: [
  {
    message: 'Your custom error message here.',
  },
],
```

### Add merchant-configurable settings

Uncomment and modify the settings section in `shopify.extension.toml`:

```toml
[[extensions.settings.fields]]
key = "checkbox_label"
type = "single_line_text_field"
name = "Checkbox Label"
description = "The text to display next to the checkbox"
```

Then access it in your component using `useSettings()`.

## File Structure

```
checkout-consent-extension/
├── package.json              # Root package.json
├── shopify.app.toml          # App configuration
├── README.md
└── extensions/
    └── checkout-consent/
        ├── package.json      # Extension dependencies
        ├── shopify.extension.toml  # Extension configuration
        ├── tsconfig.json
        └── src/
            └── Checkout.tsx  # Main extension component
```

## How It Works

1. **Extension Target**: Uses `purchase.checkout.actions.render-before` to place the checkbox right before the Pay Now button.

2. **State Management**: Uses React's `useState` to track checkbox state and `useAttributeValues` to persist it as a cart attribute.

3. **Checkout Blocking**: Uses `useBuyerJourneyIntercept` with `block_progress` capability to prevent checkout completion if the checkbox isn't checked.

4. **Cart Attributes**: Saves consent as `customer_consent: "true"` so you can see it in order details.

## Viewing Consent in Orders

After a customer completes checkout with the consent checked, you can view the `customer_consent` attribute in:

- Order details in Shopify admin (under Additional details)
- Order exports
- Via the Admin API

## Troubleshooting

### Extension not appearing in checkout editor
- Make sure you've deployed the app: `shopify app deploy`
- Verify your store is on Shopify Plus
- Check that the extension is enabled in the checkout editor

### Checkbox not blocking checkout
- Ensure `block_progress = true` is set in `shopify.extension.toml`
- Verify the merchant has enabled the "block progress" capability in checkout settings

## License

MIT
