import { zValidator } from '@hono/zod-validator'
import { Hono } from 'hono'
import * as z from 'zod'
import db from '../db/index.js'

const orderRoutes = new Hono()

type order = {
    orderID: number,
    orderDate: number,
    totalAmount: number,
    status: string,
    PaymentMethod: string
}

orderRoutes.get('/', (c) => {
    const order = db.prepare('SELECT * FROM order').all()
    return c.json(order)
})

const createOrderSchema = z.object({
    orderDate:z.number("กรอกวันที่"),
    totalAmount:z.number("กรอก totalAmount"),
    status: z.string("กรอก status"),
    PaymentMethod: z.string("กรอก PaymentMethod")
})

orderRoutes.post('/',
    zValidator('json', createOrderSchema),
    async (c) => {
        const body = await c.req.json<order>()
        
        const sql = `
            INSERT INTO order 
            (orderDate, totalAmount, status, PaymentMethod) 
            VALUES (@orderDate, @totalAmount, @status, @PaymentMethod)
        `
        
        const stmt = db.prepare<{
            orderDate: number,
            totalAmount: number,
            status: string,
            PaymentMethod: string
        }>(sql)
        
        const result = stmt.run({
            orderDate: body.orderDate,
            totalAmount: body.totalAmount,
            status: body.status,
            PaymentMethod: body.PaymentMethod
        })
        
        return c.json({ 
            message: 'สร้างข้อมูลคำสสำเร็จ', 
            data: result 
        }, 201)
    }
)
export default orderRoutes