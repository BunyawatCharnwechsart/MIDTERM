import { zValidator } from '@hono/zod-validator'
import { Hono } from 'hono'
import * as z from 'zod'
import db from '../db/index.js'

const customerRoutes = new Hono()

type Customer = {
    CustomerID: number
    Name: string
    Email: string
    Phone: string
    Address: string
    RegisterDate: number
}

customerRoutes.get('/', (c) => {
    const customers = db.prepare('SELECT * FROM customer').all()
    return c.json(customers)
})

customerRoutes.get('/:id', (c) => {
    const { id } = c.req.param()
    const sql = 'SELECT * FROM customer WHERE CustomerID = @id'
    const stmt = db.prepare<{ id: string }, Customer>(sql)
    const customer = stmt.get({ id })
    
    if (!customer) {
        return c.json({ message: 'ไม่พบข้อมูลลูกค้า' }, 404)
    }
    
    return c.json({
        message: `ข้อมูลลูกค้า ID: ${id}`,
        data: customer
    })
})

const createCustomerSchema = z.object({
    Name: z.string({ message: 'กรุณากรอกชื่อ' })
        .min(1, 'ชื่อต้องไม่เป็นค่าว่าง')
        .max(100, 'ชื่อยาวไม่เกิน 100 ตัวอักษร'),
    Email: z.string({ message: 'กรุณากรอกอีเมล' })
        .email('รูปแบบอีเมลไม่ถูกต้อง')
        .max(100, 'อีเมลยาวไม่เกิน 100 ตัวอักษร'),
    Phone: z.string({ message: 'กรุณากรอกเบอร์โทรศัพท์' })
        .min(9, 'เบอร์โทรศัพท์อย่างน้อย 9 ตัว')
        .max(20, 'เบอร์โทรศัพท์ยาวไม่เกิน 20 ตัว'),
    Address: z.string({ message: 'กรุณากรอกที่อยู่' })
        .min(1, 'ที่อยู่ต้องไม่เป็นค่าว่าง')
        .max(200, 'ที่อยู่ยาวไม่เกิน 200 ตัวอักษร')
})

customerRoutes.post('/',
    zValidator('json', createCustomerSchema),
    async (c) => {
        const body = await c.req.json<Customer>()
        
        const sql = `
            INSERT INTO customer 
            (Name, Email, Phone, Address, RegisterDate) 
            VALUES (@Name, @Email, @Phone, @Address, @RegisterDate)
        `
        
        const stmt = db.prepare<{
            Name: string
            Email: string
            Phone: string
            Address: string
            RegisterDate: number
        }>(sql)
        
        const result = stmt.run({
            Name: body.Name,
            Email: body.Email,
            Phone: body.Phone,
            Address: body.Address,
            RegisterDate: body.RegisterDate
        })
        
        return c.json({ 
            message: 'สร้างข้อมูลลูกค้าสำเร็จ', 
            data: result 
        }, 201)
    }
)

const updateCustomerSchema = z.object({
    Name: z.string({ message: 'กรุณากรอกชื่อ' })
        .min(1, 'ชื่อต้องไม่เป็นค่าว่าง')
        .max(100, 'ชื่อยาวไม่เกิน 100 ตัวอักษร'),
})

customerRoutes.patch('/:id',
    zValidator('json', updateCustomerSchema),
    async (c) => {
        const id = Number(c.req.param('id'))
        const body = await c.req.json<Customer>()
        const sql = `
            UPDATE customer
            SET Name = @name
            WHERE id = @id
            `
        const stmt = db.prepare<{id: number; Name: string}>(sql)
        const result = stmt.run({ id, Name: body.Name })

        if (result.changes === 0){
            return c.json({ message: 'Roles not found' }, 404)
        }
        return c.json({ message: 'Roles updated', data: result })
    }
)


customerRoutes.delete('/:id', async (c) => {
    const id = Number(c.req.param('id'))
    const sql  = `DELETE FROM customer WHERE CustomerID = @id`
    const stmt = db.prepare<{ id:number }>(sql)
    const result = stmt.run({ id })

    if (result.changes === 0 ){
        return c.json({ message: 'customer not found' }, 404)
    }
    return c.json({ message : 'customer Deleted', data: result })
})

export default customerRoutes