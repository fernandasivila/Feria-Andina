import cors from 'cors'
import express, { type NextFunction, type Request, type Response } from 'express'
import { HttpError } from './errors'
import { authRoutes } from './routes/authRoutes'
import { orderRoutes } from './routes/orderRoutes'
import { productRoutes } from './routes/productRoutes'
import { salesRoutes } from './routes/salesRoutes'

export const app = express()

app.use(cors())
app.use(express.json())

app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' })
})

app.use('/auth', authRoutes)
app.use('/products', productRoutes)
app.use('/orders', orderRoutes)
app.use('/sales', salesRoutes)

app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: 'Recurso no encontrado' })
})

app.use(
  (err: unknown, _req: Request, res: Response, next: NextFunction): void => {
    if (res.headersSent) {
      next(err)
      return
    }

    if (err instanceof HttpError) {
      res.status(err.statusCode).json({ error: err.message })
      return
    }

    if (
      err instanceof SyntaxError &&
      'status' in err &&
      err.status === 400
    ) {
      res.status(400).json({ error: 'Cuerpo JSON inválido' })
      return
    }

    console.error(err)
    res.status(500).json({ error: 'Error interno del servidor' })
  },
)
