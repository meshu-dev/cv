// A stand-in for the portfolio API and Google reCAPTCHA, so the browser tests use made-up data
// and never send a real message.
import { createServer } from 'node:http'

const port = Number(process.env.MOCK_API_PORT)

const cv = {
  profile: {
    fullname: 'Test Person',
    intro: 'A made-up profile for the browser tests.',
    location: 'Testville',
    sites: [
      {
        name: 'GitHub',
        url: 'https://example.com/github',
        icon: 'simple-icons:github',
      },
    ],
  },
  skills: [{ name: 'Languages', technologies: ['TypeScript', 'Rust'] }],
  work_experiences: [
    {
      title: 'Developer',
      company: 'Example Ltd',
      description: 'Built example things.',
      location: 'Remote',
      start_date: '2024-03-01',
      end_date: '',
      responsibilities: ['Wrote tests'],
    },
  ],
  pdf: 'https://example.com/cv.pdf',
}

const recaptchaScript = `window.grecaptcha = {
  ready: (callback) => callback(),
  execute: async () => 'e2e-token',
}`

const send = (response, status, body, type = 'application/json') => {
  response.writeHead(status, {
    'Content-Type': type,
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Accept, Authorization',
  })
  response.end(type === 'application/json' ? JSON.stringify(body) : body)
}

createServer((request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost')

  if (request.method === 'OPTIONS') return send(response, 204, null)
  if (pathname === '/auth/login')
    return send(response, 200, { data: { token: 'e2e' } })
  if (pathname === '/cv') return send(response, 200, { data: cv })
  if (pathname === '/recaptcha.js') {
    return send(response, 200, recaptchaScript, 'text/javascript')
  }
  if (pathname === '/contact') {
    let body = ''
    request.on('data', (chunk) => (body += chunk))
    request.on('end', () => {
      // A message of "Please fail" lets a test see how an error is shown
      if (JSON.parse(body).message === 'Please fail') {
        return send(response, 422, {
          success: false,
          message: 'Message rejected',
        })
      }
      send(response, 200, { success: true, message: 'Message sent' })
    })
    return
  }
  send(response, 404, { message: 'Not found' })
}).listen(port, '127.0.0.1')
