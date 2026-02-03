declare module 'swagger-client' {
  const SwaggerClient: {
    resolve(options: {
      spec: any
      url?: string
    }): Promise<any>
  }

  export default SwaggerClient
}