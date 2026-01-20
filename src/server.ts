import express, { Request, Response } from "express"
import { Pool } from "pg"
import dotenv from "dotenv"
import path from "path"

dotenv.config({path: path.join(process.cwd(), '.env')})

const app = express()
const port = 5000
app.use(express.json());

const pool = new Pool({
    connectionString: `${process.env.CONNECTION_STR}`
})

const initDB = async () => {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS users(
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
        )
        `);

    await pool.query(`
            CREATE TABLE IF NOT EXISTS todos(
            id SERIAL PRIMARY KEY,
            user_id INT REFERENCES users(id) ON DELETE CASCADE NOT NULL,
            title VARCHAR(200) NOT NULL,
            description TEXT,
            completed BOOLEAN DEFAULT FALSE,
            due_date DATE,
            created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
        )
            `)
}

initDB()

app.get('/', (req: Request, res: Response) => {
    res.send('Next Level web development')
})

// users create method
app.post('/users',async (req: Request, res: Response) => {
    console.log(req.body);
    const {name,email} = req.body;

    try{
        const result = await pool.query(`INSERT INTO users(name,email) VALUES($1, $2) RETURNING *`,[name,email]);
        res.status(201).json({
        success: true,
        massage: "Data Inserted Successfully",
        data : result.rows[0]
    })
    }catch(err: any){
        res.status(500).json({
            success: false,
            massage : err.message
        })
    }
})

// users get method
app.get('/users', async (req:Request,res:Response)=>{
    try{
        const result = await pool.query(`SELECT * FROM users`);
        res.status(200).json({
            success : true,
            message : "data get",
            data : result.rows
        })
    }catch(err:any){
        res.status(500).json({
            success : false,
            message: "did not get any data"
        })
    }
})

// single user get method
app.get('/users/:id', async(req:Request,res: Response)=>{
    // console.log(req.params.id);
    // res.send('api is cool...')
    try{
        const result = await pool.query(`SELECT * FROM users WHERE id = $1`, 
            [req.params.id]);
            if(result.rows.length === 0){
                res.status(404).json({
                    success : false,
                    message : "User not found"
                })
            }else {
                res.status(200).json({
                    success : true,
                    message : "data fetched",
                    data : result.rows[0]
                })
            }
    }catch(err :any){
        res.status(500).json({
            success: false,
            message : err.message
        })
    }
})

// users update method
app.put('/users/:id', async(req:Request,res: Response)=>{
    // console.log(req.params.id);
    // res.send('api is cool...')
    const {name,email} = req.body;
    try{
        const result = await pool.query(`UPDATE users SET name=$1, email=$2 WHERE id=$3 RETURNING *`,[
            name,email,req.params.id
        ]);
            if(result.rows.length === 0){
                res.status(404).json({
                    success : false,
                    message : "User not found"
                })
            }else {
                res.status(200).json({
                    success : true,
                    message : "data updated successfully",
                    data : result.rows[0]
                })
            }
    }catch(err :any){
        res.status(500).json({
            success: false,
            message : err.message
        })
    }
})

// user delete
app.delete('/users/:id', async(req:Request,res: Response)=>{
    // console.log(req.params.id);
    // res.send('api is cool...')
    try{
        const result = await pool.query(`DELETE FROM users WHERE id = $1`, 
            [req.params.id]);
            if(result.rowCount === 0){
                res.status(404).json({
                    success : false,
                    message : "User not found"
                })
            }else {
                res.status(200).json({
                    success : true,
                    message : "user deleted successfully",
                    data : null
                })
            }
    }catch(err :any){
        res.status(500).json({
            success: false,
            message : err.message
        })
    }
})

// todos crud

// post method of todos 
app.post('/todos',async (req:Request, res:Response)=>{
    // console.log(req.body);
    const {user_id,title} = req.body;

    // `INSERT INTO users(name,email) VALUES($1, $2) RETURNING *`,[name,email]

    try{
        const result = await pool.query(`INSERT INTO todos(user_id,title) VALUES ($1, $2) RETURNING * `,[user_id,title]);
        res.status(201).json({
            success: true,
            message : "Todos created successfully",
            data: result.rows[0]
        })
    }catch(err:any){
        res.status(500).json({
            success: false,
            message: err.message
        })
    }
})

// get method of todos 
app.get('/todos', async (req:Request,res:Response)=>{
    try{
        const result = await pool.query(`SELECT * FROM todos`);
        res.status(200).json({
            success : true,
            message : "Todos fetched",
            data : result.rows
        })
    }catch(err:any){
        res.status(500).json({
            success: false,
            message: err.message
        })
    }
})

// get single todos of todos 
app.get("/todos/:id",async(req:Request,res:Response)=>{
    try{
        const result = await pool.query(`SELECT * FROM todos WHERE id = $1`,[req.params.id]);
        if(result.rows.length === 0){
            res.status(404).json({
                success: false,
                message: "Data not found"
            })
        }else {
            res.status(200).json({
                success: true,
                message: "Data found successfully",
                data : result.rows[0]
            })
        }
    }catch(err:any){
        res.status(500).json({
            success: false,
            message: err.message
        })
    }
})

// update todos method
app.delete("/todos/:id",async(req:Request,res:Response)=>{
    try{
        const result = await pool.query(`DELETE FROM todos WHERE id = $1`,[req.params.id]);
        if(result.rowCount === 0){
            res.status(404).json({
                success: false,
                message: "Data not found"
            })
        }else {
            res.status(200).json({
                success: true,
                message: "Data found successfully",
                data : null
            })
        }
    }catch(err:any){
        res.status(500).json({
            success: false,
            message: err.message
        })
    }
})

// update todos 
app.put('/todos/:id', async(req:Request,res: Response)=>{
    // console.log(req.params.id);
    // res.send('api is cool...')
    const {name,email} = req.body;
    try{
        const result = await pool.query(`UPDATE todos SET name=$1, email=$2 WHERE id=$3 RETURNING *`,[
            name,email,req.params.id
        ]);
            if(result.rows.length === 0){
                res.status(404).json({
                    success : false,
                    message : "User not found"
                })
            }else {
                res.status(200).json({
                    success : true,
                    message : "data updated successfully",
                    data : result.rows[0]
                })
            }
    }catch(err :any){
        res.status(500).json({
            success: false,
            message : err.message
        })
    }
})

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`)
})
