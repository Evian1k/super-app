import 'express-async-errors'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import swaggerUi from 'swagger-ui-express'
import swaggerJsdoc from 'swagger-jsdoc'
import { env } from '@config/env'
import { errorHandler } from '@middleware/errorHandler'

import authRoutes from '@modules/auth/routes'
import userRoutes from '@modules/users/routes'
import vendorRoutes from '@modules/vendors/routes'
import productRoutes from '@modules/products/routes'
import orderRoutes from '@modules/orders/routes'
import walletRoutes from '@modules/wallet/routes'
import airtimeRoutes from '@modules/airtime/routes'
import healthRoutes from '@modules/common/health'

const app = express()

app.use(cors({ origin: env.CORS_ORIGIN === '*' ? true : env.CORS_ORIGIN, credentials: true }))
app.use(helmet())
app.use(express.json({ limit: '1mb' }))
app.use(express.urlencoded({ extended: true }))
app.use(morgan('dev'))

app.get('/', (_req, res) => res.json({ name: 'GoGet API', version: '0.1.0' }))
app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/vendors', vendorRoutes)
app.use('/api/products', productRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/wallet', walletRoutes)
app.use('/api/airtime', airtimeRoutes)
app.use('/api', healthRoutes)

const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: { title: 'GoGet API', version: '0.1.0' },
    servers: [{ url: 'http://localhost:' + env.PORT }],
  },
  apis: [],
})
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec))

app.use(errorHandler)

app.listen(Number(env.PORT), () => {
  // eslint-disable-next-line no-console
  console.log(`GoGet API running on http://localhost:${env.PORT}`)
})