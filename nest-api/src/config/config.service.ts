import { Injectable } from "@nestjs/common"

@Injectable()
export class ConfigService {
  required(name: string): string {
    const value = process.env[name]
    if (!value) throw new Error(`Missing required environment variable: ${name}`)
    return value
  }
}
