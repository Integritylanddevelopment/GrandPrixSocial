import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import path from "node:path"

const repoRoot = process.cwd()
const read = (file: string) => readFileSync(path.join(repoRoot, file), "utf8")

const serverClient = read("lib/supabase/server.ts")
assert.match(serverClient, /export const createServerClient = async/)
assert.match(serverClient, /const cookieStore = await cookies\(\)/)
assert.match(serverClient, /getAll\(\)[\s\S]*cookieStore\.getAll\(\)/)
assert.match(serverClient, /setAll\(cookiesToSet\)[\s\S]*cookieStore\.set\(name, value, options\)/)
assert.match(serverClient, /!error\.message\.startsWith\(SERVER_COMPONENT_COOKIE_WRITE_ERROR\)[\s\S]*throw error/)

const browserClient = read("lib/supabase/client.ts")
assert.match(browserClient, /import \{ createBrowserClient \} from "@supabase\/ssr"/)
assert.match(browserClient, /return createBrowserClient\(supabaseUrl, supabaseAnonKey, \{/)
assert.doesNotMatch(browserClient, /from "@supabase\/supabase-js"/)

assert.equal(existsSync(path.join(repoRoot, "app/auth/callback/page.tsx")), false)
assert.equal(existsSync(path.join(repoRoot, "app/auth/callback/route.ts")), true)
assert.match(
  read("app/auth/callback/route.ts"),
  /const supabase = await createClient\(\)[\s\S]*exchangeCodeForSession\(code\)/,
)

for (const file of ["app/auth/login/page.tsx", "app/auth/signup/page.tsx"]) {
  assert.match(read(file), /const supabase = await createClient\(\)/)
}
assert.equal(
  read("lib/actions.ts").match(/const supabase = await createClient\(\)/g)?.length,
  3,
)
for (const file of [
  "app/api/social-media/connect/route.ts",
  "app/api/social-media/post/route.ts",
]) {
  assert.match(read(file), /const supabase = await createServerClient\(\)/)
}
assert.equal(
  read("app/api/affiliate/track/route.ts").match(
    /const supabase = await createClient\(\)/g,
  )?.length,
  2,
)
assert.match(
  read("components/auth/login-form.tsx"),
  /window\.location\.assign\("\/"\)/,
)

console.log("auth server/client contract tests passed")
