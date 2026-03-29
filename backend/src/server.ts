import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import router from './routes'
import { errorHandler, notFound } from './middlewares/error.middleware'

const app  = express()
const PORT = process.env.PORT || 4000

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: false }))

app.get('/health', (_req, res) => res.json({ status: 'ok', ts: new Date().toISOString() }))

app.use('/api/v1', router)

app.use(notFound)
app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`server up on :${PORT} [${process.env.NODE_ENV ?? 'development'}]`)
})

export default app
