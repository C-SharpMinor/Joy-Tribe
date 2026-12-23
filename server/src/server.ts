import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
dotenv.config()

import { connectDB } from './config/db.js'


const app = express()

app.use(cors())
app.use(express.json())

app.get('/', (req, res) => {
  res.send('Server running')
})

const startServer = async () => {
  await connectDB()
  app.listen(process.env.PORT, () => {
    console.log(`Server is running on port ${process.env.PORT}`)
  })
}

startServer()