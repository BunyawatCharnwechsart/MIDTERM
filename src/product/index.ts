import { zValidator } from '@hono/zod-validator'
import { Hono } from 'hono'
import * as z from 'zod'
import db from '../db/index.js'

const productRoutes = new Hono()

type product = {
    productID: number
    Name: string
    Price: number
    Stock: string
    Description: string
    Category: string
}

productRoutes.get('/', (c) => {
    const customers = db.prepare('SELECT * FROM product').all()
    return c.json(customers)
})

productRoutes.get('/:id', (c) => {
    const { id } = c.req.param()
    const sql = 'SELECT * FROM product WHERE productID = @id'
    const stmt = db.prepare<{ id: string }, product>(sql)
    const customer = stmt.get({ id })
    
    if (!customer) {
        return c.json({ message: 'ไม่พบข้อมูลproduct' }, 404)
    }
    
    return c.json({
        message: `ข้อมูลproduct ID: ${id}`,
        data: customer
    })
})

export default productRoutes