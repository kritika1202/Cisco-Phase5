# Good Food Club

A responsive React storefront with menu search and category filters, cart, checkout, and an optional Node.js order API.

## Run locally

Requires Node.js 20 or newer. From this folder:

```sh
npm install
npm run dev
```

Open the Vite URL shown in the terminal. Without the API, checkout is clearly marked as a demo and no order is sent. To use the local Node API, run `npm start` in another terminal after building with `npm run build`; orders are stored in `data/orders.json` on this machine.

## Build the static site

```sh
npm run build
```

The production site is written to `dist/`. Upload the **contents** of that folder to S3 for the training static website deployment. It includes the React-built `index.html`, bundled JavaScript/CSS, and food photos. S3 checkout remains demo-only because S3 does not run the Node API.

## API

- `GET /api/menu` returns restaurant details and the menu.
- `POST /api/orders` accepts `{ "name", "phone", "address", "items": [{ "id", "quantity" }] }`. The server checks item IDs and quantities and calculates prices itself.
- `GET /api/orders/:id` returns an order by its UUID.

## S3 training deployment

Build with `npm run build`, then upload the contents of `dist/` to an S3 bucket configured for static website hosting. The menu and photos work without a server. With no API backend, checkout is explicitly demo-only and does not transmit or save a real order.

For a safer public website, keep the bucket private and serve it through CloudFront with Origin Access Control (OAC). A direct S3 website endpoint requires public object access and only supports HTTP. See [AWS static website guidance](https://docs.aws.amazon.com/AmazonS3/latest/userguide/WebsiteHosting.html).

The Node API remains useful for local checkout demos. Real orders still need a separately deployed API, durable database, authentication and authorization, and a payment/delivery integration. No AWS resources have been created from this workspace.
