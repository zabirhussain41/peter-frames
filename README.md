# Peter Frames

Peter Frames is a React/Vite eyewear storefront with interactive 3D frame visuals. The repository also contains a Spring Boot API that supports MySQL and PostgreSQL.

## Frontend

```powershell
cd frontend
npm ci
npm run dev
```

Run frontend checks with `npm test` and create a production build with `npm run build`.

The storefront keeps its sample catalog and visual design. Account registration/login, cart checkout, delivery addresses, COD orders, and Razorpay payment verification use the backend API. A signed-in admin can import the displayed frames into the live catalog; enter the actual available stock when prompted. Checkout only accepts items whose server prices match the displayed prices.

## Backend

Requirements: Java 17+, Maven, and a reachable MySQL or PostgreSQL database. The default local URL uses MySQL.

Set the backend environment variables listed in `.env.example` in your shell, then run:

```powershell
mvn spring-boot:run
```

The API defaults to `http://localhost:8080`. Never commit `.env` or production credentials.

## Deployment

- **Vercel:** set the project root directory to `frontend`; use the existing Vite build settings (`npm run build`, output `dist`). The frontend is configured to call the Render API.
- **Render:** create or sync the Blueprint from the repository root `render.yaml`. It connects the backend to the `peter-frames-db` PostgreSQL database and generates JWT/admin secrets. Configure Razorpay keys in the Render service environment to enable online payments; never copy `.env` or expose the Razorpay secret in the frontend.

## Admin login, inventory, and orders

### Sign in as admin

1. Open the live Peter Frames site and select the account icon.
2. Choose **Sign in** and enter the Render `ADMIN_USERNAME` and `ADMIN_PASSWORD`. The Blueprint defaults the username to `admin`; the password is generated/stored in Render, not in this README.
3. Keep the password secret. To reset a lost password, set these Render environment variables and deploy:

   - `ADMIN_RESET_ENABLED=true`
   - `ADMIN_RESET_ID=<a fresh UUID>`
   - `ADMIN_RESET_USERNAME=<the existing admin username>`
   - `ADMIN_RESET_PASSWORD=<a new password, at least 12 characters and no more than 72 UTF-8 bytes>`

   The one-time reset applies only to the named existing account if it has the `ADMIN` role. The database records applied reset IDs, so each UUID can be used once. After the deploy logs report that the reset was applied, remove all four `ADMIN_RESET_*` variables (or set `ADMIN_RESET_ENABLED=false`) and redeploy. Keep the new password in Render only; do not paste it into chat or commit it.

### Add the displayed frames

After signing in as admin, open the account icon. In **Store catalog setup**, enter the actual available stock per frame and select **Add store frames to inventory**. This imports the sample frames shown on the site. Existing products are skipped; this import does not change stock for a product that already exists.

The current Peter Frames interface does not have a stock table or order-management dashboard. Use the authenticated API commands below to view or adjust existing stock and track orders.

### Connect PowerShell to the API

These commands prompt for credentials without putting the password in command history. Run them in the same PowerShell session as the commands below:

```powershell
$api = 'https://peter-frames-api-20261210.onrender.com'
$credential = Get-Credential -UserName 'admin' -Message 'Peter Frames admin login'
$loginBody = @{
    username = $credential.UserName
    password = $credential.GetNetworkCredential().Password
} | ConvertTo-Json
$login = Invoke-RestMethod -Method Post -Uri "$api/api/auth/login" `
    -ContentType 'application/json' -Body $loginBody
$headers = @{ Authorization = "Bearer $($login.token)" }
```

If a request returns `401`, sign in again to get a fresh token. Admin endpoints require an admin account.

### View and update stock

List products with their IDs and current stock:

```powershell
$products = Invoke-RestMethod -Uri "$api/api/admin/products?page=0&size=100" -Headers $headers
$products.content | Select-Object id, name, price, stock, active | Format-Table -AutoSize
```

To change an existing product's stock, first load its full record, change the ID below, then send the updated record:

```powershell
$productId = 1
$product = $products.content | Where-Object id -eq $productId | Select-Object -First 1
if (-not $product) { throw "Product $productId was not found." }
$product.stock = 12
$body = ConvertTo-Json -InputObject $product -Depth 10
Invoke-RestMethod -Method Put -Uri "$api/api/products/$productId" `
    -Headers $headers -ContentType 'application/json' -Body $body
```

To add a custom product instead of importing the displayed frames, create it through `POST /api/products` with the admin token. Replace the example details, price, image URL, and stock with the real product information:

```powershell
$newProduct = @{
    name = 'Example frame'
    description = 'Frame description'
    price = 2499
    originalPrice = 3999
    stock = 12
    imageUrl = 'https://example.com/frame.jpg'
    badge = 'New'
    active = $true
}
Invoke-RestMethod -Method Post -Uri "$api/api/products" `
    -Headers $headers -ContentType 'application/json' `
    -Body (ConvertTo-Json -InputObject $newProduct -Depth 10)
```

Use the real selling price and available stock; checkout uses the server-side product price and stock.

Stock is reduced automatically when a COD order is placed or a Razorpay payment is verified.

### Track and update orders

List the newest orders and inspect an individual order:

```powershell
$orders = Invoke-RestMethod -Uri "$api/api/admin/orders?page=0&size=20" -Headers $headers
$orders.content | Select-Object id, status, paymentStatus, paymentMethod, totalAmount, createdAt | Format-Table -AutoSize

$orderId = 1
Invoke-RestMethod -Uri "$api/api/admin/orders/$orderId" -Headers $headers |
    ConvertTo-Json -Depth 10
```

Update an order's fulfillment status as it progresses:

```powershell
Invoke-RestMethod -Method Put -Uri "$api/api/orders/$orderId/status?status=SHIPPED" -Headers $headers
```

Valid status progressions are `PENDING` → `CONFIRMED` → `SHIPPED` → `DELIVERED`; an order can be cancelled where the backend permits. Payment status is separate and is set by backend Razorpay verification; do not treat an order status change as proof of payment.

Customers can list their own orders by running the login commands above with their customer username/password, then calling:

```powershell
$myOrders = Invoke-RestMethod -Uri "$api/api/orders/my" -Headers $headers
$myOrders | Select-Object id, status, paymentStatus, paymentMethod, totalAmount, createdAt | Format-Table -AutoSize
```

The current Peter Frames UI does not yet show an order-history screen.
