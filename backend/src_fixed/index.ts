import { Hono } from 'hono'
import game from "./game_loop"
const app = new Hono<{Bindings: Env}>()

// Applying CORS
app.use('*', async (context, next) => {
    const origin = context.req.header('Origin')
    const allowedOrigins = [
        'https://medalistdle.netlify.app',
        'http://127.0.0.1:5500',
        'http://localhost:5500'
    ]

    if (origin && allowedOrigins.includes(origin)) {
        context.header('Access-Control-Allow-Origin', origin)
    }

    context.header('Access-Control-Allow-Credentials', 'true')
    context.header('Access-Control-Allow-Methods', 'GET,POST,OPTIONS')
    context.header('Access-Control-Allow-Headers', 'Content-Type,Authorization')

    if (context.req.method === 'OPTIONS') {
        return context.body(null, 204)
    }
    await next()
})
app.route("/", game);
export default app;


