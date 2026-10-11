import readline from 'node:readline'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://ejetranfckepyrjmiwye.supabase.co'
const supabaseAnonKey = 'sb_publishable_Xh_lG8jfn7YdGp6bKhW6sQ_-84jY6EK'

const supabase = createClient(supabaseUrl, supabaseAnonKey)

function askText(query) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  })
  return new Promise((resolve) => {
    rl.question(query, (ans) => {
      rl.close()
      resolve(ans.trim())
    })
  })
}

function askPassword(query) {
  return new Promise((resolve) => {
    process.stdout.write(query)
    let pass = ''
    const stdin = process.stdin
    if (stdin.isTTY) {
      stdin.setRawMode(true)
    }
    stdin.resume()
    stdin.setEncoding('utf8')

    const onData = (ch) => {
      ch = ch.toString()
      if (ch === '\n' || ch === '\r' || ch === '\u0004') {
        if (stdin.isTTY) {
          stdin.setRawMode(false)
        }
        stdin.pause()
        stdin.removeListener('data', onData)
        process.stdout.write('\n')
        resolve(pass)
      } else if (ch === '\u0003') {
        process.exit(1)
      } else if (ch === '\u0008' || ch === '\x7f') {
        if (pass.length > 0) {
          pass = pass.slice(0, -1)
          process.stdout.write('\b \b')
        }
      } else {
        pass += ch
        process.stdout.write('*')
      }
    }
    stdin.on('data', onData)
  })
}

async function main() {
  console.log('======================================================')
  console.log(' CampusPulse Administrator Account Registration')
  console.log(' (Passwords are entered privately and never shared)')
  console.log('======================================================\n')

  const email = await askText('Enter your administrator email: ')
  if (!email || !email.includes('@')) {
    console.error('Error: Please enter a valid email address.')
    process.exit(1)
  }

  const password = await askPassword('Enter your private password (masked with *): ')
  if (!password || password.length < 6) {
    console.error('Error: Password must be at least 6 characters.')
    process.exit(1)
  }

  console.log('\nRegistering Supabase Auth credentials securely...')
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  })

  if (error) {
    console.error('Registration failed:', error.message)
    process.exit(1)
  }

  console.log('\n[SUCCESS] Supabase Auth account registered successfully!')
  console.log(`User ID: ${data.user?.id}`)
  console.log(`Email:   ${email}`)
  console.log('\nNow share ONLY your email address in chat so organization-admin access can be assigned via the trusted Supabase connection.')
}

main().catch((err) => {
  console.error('Unexpected error:', err)
  process.exit(1)
})
