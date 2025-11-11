import { serve } from '@hono/node-server'
import app from './src/index.js'

app.get('/hello', (c) => c.text('Hello World!'))

serve({
  fetch: app.fetch,
  port: 8000
})

console.log('Server started on http://localhost:8000')
console.log('Try http://localhost:8000/hello to check if it is running')
