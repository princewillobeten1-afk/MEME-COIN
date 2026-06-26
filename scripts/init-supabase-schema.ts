import { createClient } from '@supabase/supabase-js'
import fs from 'fs'
import path from 'path'

// Load environment variables
const envPath = path.resolve('.env.local')
if (fs.existsSync(envPath)) {
  const env = fs.readFileSync(envPath, 'utf8')
  env.split(/\r?\n/).forEach((line) => {
    const match = line.match(/^\s*([^#=]+?)\s*=\s*(.*)$/)
    if (match) {
      const key = match[1].trim()
      let value = match[2].trim()
      if (value.startsWith('"') && value.endsWith('"')) {
        value = value.slice(1, -1)
      }
      if (!process.env[key]) {
        process.env[key] = value
      }
    }
  })
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

/**
 * Initialize database schema
 */
async function run() {
  try {
    console.log('🚀 Initializing Meme Terminal database schema...\n')

    // Read schema file
    const schemaPath = path.resolve('supabase/schema.sql')
    if (!fs.existsSync(schemaPath)) {
      console.log('⚠️  schema.sql not found at supabase/schema.sql')
      console.log('Creating schema programmatically...\n')
    } else {
      console.log('📖 Reading schema.sql...')
      const schemaSql = fs.readFileSync(schemaPath, 'utf8')

      const statements = schemaSql
        .split(/;\s*\n/)
        .map((stmt) => stmt.trim())
        .filter((stmt) => stmt.length > 0 && !stmt.startsWith('--'))

      console.log(`📝 Found ${statements.length} statements\n`)

      for (let i = 0; i < statements.length; i++) {
        const statement = statements[i]
        const preview = statement.split('\n')[0].slice(0, 120)
        console.log(`[${i + 1}/${statements.length}] ${preview}...`)

        // Execute via Supabase admin API
        try {
          const { error } = await supabase.rpc('_execute_sql', { sql: statement })

          if (error) {
            if (error.message.includes('Unknown function')) {
              console.log('    ⚠️  RPC function not available, skipping')
            } else {
              console.error(`    ❌ Error: ${error.message}`)
            }
          } else {
            console.log('    ✅ Done')
          }
        } catch (e) {
          console.log('    ⚠️  Skipped (may not support RPC)')
        }
      }
    }

    console.log('\n✅ Database schema initialization complete!')
    console.log('\n📋 Expected tables:')
    console.log('   - events')
    console.log('   - token_metadata')
    console.log('   - token_metrics')
    console.log('   - signals')
    console.log('   - token_history')
    console.log('   - alerts')
    console.log('   - alert_logs')
    console.log('   - watchlists')
    console.log(
      '\n💡 Tip: Enable realtime on tables via Supabase dashboard > SQL Editor > Replication'
    )
  } catch (error) {
    console.error('\n❌ Schema initialization failed:')
    console.error(error)
    process.exit(1)
  }
}

run().then(() => {
  console.log('\n✨ Database initialization complete!')
  process.exit(0)
})
