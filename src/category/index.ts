import { zValidator } from '@hono/zod-validator'
import { Hono } from 'hono'
import * as z from 'zod'
import db from '../db/index.js'

const categoryRoutes = new Hono()

type category = {
    categoryID: number
    Name: string
    Description: string
    Status: string
    CreateDate: number
}

categoryRoutes.get('/', (c) => {
    const category = db.prepare('SELECT * FROM category').all()
    return c.json(category)
})

categoryRoutes.get('/:id', (c) => {
    const { id } = c.req.param()
    const sql = 'SELECT * FROM category WHERE categoryID = @id'
    const stmt = db.prepare<{ id: string }, category>(sql)
    const customer = stmt.get({ id })
    
    if (!customer) {
        return c.json({ message: 'ไม่พบข้อมูลcategory' }, 404)
    }
    
    return c.json({
        message: `ข้อมูลcategory ID: ${id}`,
        data: customer
    })
})

export default categoryRoutes