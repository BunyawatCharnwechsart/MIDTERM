import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import db from './db/index.js'
import customerRouets from './customer/index.js'
import orderRoutes from './order/index.js'
import categoryRoutes from './category/index.js'
import productRoutes from './product/index.js'
import supplierRoutes from './supplier/index.js'

const app = new Hono()

app.route('api/customer',customerRouets)
app.route('api/order',orderRoutes)
app.route('api/category',categoryRoutes)
app.route('api/product',productRoutes)
app.route('api/supplier',supplierRoutes)

serve({
  fetch: app.fetch,
  port: 3000
}, (info) => {
  console.log(`Server is running on http://localhost:${info.port}`)
})