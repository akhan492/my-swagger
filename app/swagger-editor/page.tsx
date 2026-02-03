'use client'
import { useEffect, useState } from 'react'
import SwaggerClient from 'swagger-client'
import SwaggerUI from 'swagger-ui-react'
import 'swagger-ui-react/swagger-ui.css'
import yaml from 'js-yaml'
import Editor from '@monaco-editor/react'

const initialSpec = `
openapi: 3.0.0
info:
  title: Sample API
  version: 1.0.0
paths:
  /hello:
    get:
      responses:
        '200':
          description: OK
`

export default function SwaggerPlayground() {
  const [source, setSource] = useState(initialSpec);
  const [spec, setSpec] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false

    const validateAndParse = async () => {
      try {

        const parsed = yaml.load(source)

        if (!parsed || typeof parsed !== 'object') {
          throw new Error('Invalid YAML structure')
        }

        // ✅ Browser-safe validation
        await SwaggerClient.resolve({ spec: parsed }).catch(e => setError(e.message))

        if (!cancelled) {
          setSpec(parsed)
          setError(null)
        }
      } catch (e: any) {
        if (!cancelled) {
          setError(e.message || 'Invalid OpenAPI spec')
          setSpec(null)
        }
      }
    }

    validateAndParse()

    return () => {
      cancelled = true
    }
  }, [source])

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw' }}>
      {/* LEFT: Editor */}
      <div style={{ width: '50%', borderRight: '1px solid #ddd' }}>
        <Editor
          height="100%"
          language="yaml"
          value={source}
          onChange={(v) => setSource(v || '')}
          theme="light"
          options={{
            minimap: { enabled: false },
            fontSize: 14,
          }}
        />

        {error && (
          <div style={{ color: 'red', padding: 8 }}>
            ❌ {error}
          </div>
        )}
      </div>

      {/* RIGHT: Swagger UI */}
      <div style={{ width: '50%', overflow: 'auto' }}>
        {spec && <SwaggerUI spec={spec} />}
      </div>
    </div>
  )
}
