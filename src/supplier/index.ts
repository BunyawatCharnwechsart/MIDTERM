import { zValidator } from '@hono/zod-validator'
import { Hono } from 'hono'
import * as z from 'zod'
import db from '../db/index.js'

const supplierRoutes = new Hono()

type supplier = {
    SupplierID: number
    Name: string
    Contact: number
    Address: string
    Emaill: number
    Phone: number
}

supplierRoutes.get('/', (c) => {
    const customers = db.prepare('SELECT * FROM supplier').all()
    return c.json(customers)
})

supplierRoutes.get('/:id', (c) => {
    const { id } = c.req.param()
    const sql = 'SELECT * FROM supplier WHERE supplierID = @id'
    const stmt = db.prepare<{ id: string }, supplier>(sql)
    const customer = stmt.get({ id })
    
    if (!customer) {
        return c.json({ message: 'ไม่พบข้อมูล supplier' }, 404)
    }
    
    return c.json({
        message: `ข้อมูล supplier ID: ${id}`,
        data: customer
    })
})

export default supplierRoutes