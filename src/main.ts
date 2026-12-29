import {createServer} from "node:http"
import {readFileSync} from "node:fs"

const IP = "127.0.0.1"
const PORT = 3000
const HEADERS_FILE_PATH = "../data/headers.json"

let Headers: Record<string, any>

const Server = createServer(async (request, response) => {
    for (const [key, value] of Object.entries(Headers)) {
        response.setHeader(key, value)
    }

    // CORS preflight
    if (request.method === 'OPTIONS') {
        response.writeHead(204)
        response.end()
        return
    }

    let Body = ""

    request.on('data', chunk => {
        Body += chunk.toString()
    })

    request.on('end', async () => {
        try {
            const Data = JSON.parse(Body)
            let Response = await fetch(Data.URL, Data.Info)
            const Parsed = await Response.json()
            console.log(Parsed)
            response.end(JSON.stringify(Parsed))
        } catch(e) {
            console.error(`Failed to fetch with error: ${e}`)
            response.end()
            return
        }
    })
})


function SetupConfig(): void {
    try {
        const HeadersRaw = readFileSync(HEADERS_FILE_PATH, "utf8")
        Headers = JSON.parse(HeadersRaw)
    } catch(e) {
        console.error(`Failed to parse headers file with error: ${e}`)
        process.exit(1)
    }
}

function SetupServer(): void {
    try {
        Server.listen(PORT, IP)
    } catch(e) {
        console.error(`Failed to listen at ${IP}:${PORT} with error: ${e}`)
        process.exit(1)
    }
}


SetupConfig()
SetupServer()
console.log(`Server listening at ${IP}:${PORT}`)
console.log(Headers)