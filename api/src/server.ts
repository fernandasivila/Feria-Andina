import path from 'node:path'
import dotenv from 'dotenv'
import { app } from './app'

dotenv.config({ path: path.resolve(__dirname, '../.env') })

const parsedPort = Number(process.env.PORT ?? 3000)
const port = Number.isInteger(parsedPort) && parsedPort > 0 ? parsedPort : 3000

app.listen(port, () => {
  console.log(`Feria Andina API listening on port ${port}`)
})
