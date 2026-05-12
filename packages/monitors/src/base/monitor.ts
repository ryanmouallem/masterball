import { Product, NotificationPayload } from '@masterball/shared'
import { sendDiscordNotification } from '@masterball/notifications'

export abstract class BaseMonitor {
  protected storeName: string
  protected pollInterval: number
  protected webhookUrl: string
  private isRunning: boolean = false

  constructor(storeName: string, pollInterval: number, webhookUrl: string) {
    this.storeName = storeName
    this.pollInterval = pollInterval
    this.webhookUrl = webhookUrl
  }

  protected abstract checkStock(): Promise<Product[]>

  async start(): Promise<void> {
    this.isRunning = true
    console.log(`[${this.storeName}] Monitor started. Polling every ${this.pollInterval}ms`)

    while (this.isRunning) {
      try {
        const products = await this.checkStock()
        for (const product of products) {
          console.log(`[${this.storeName}] Product found: ${product.name}`)
          await this.notify(product)
        }
      } catch (error) {
        console.error(`[${this.storeName}] Error during stock check:`, error)
      }
      await this.sleep(this.pollInterval)
    }
  }

  stop(): void {
    this.isRunning = false
    console.log(`[${this.storeName}] Monitor stopped`)
  }

  private async notify(product: Product): Promise<void> {
    const payload: NotificationPayload = {
      title: 'Product In Stock!',
      message: `${product.name} is available at ${product.store}`,
      product,
      success: true,
    }
    await sendDiscordNotification(this.webhookUrl, payload)
  }

  protected sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }
}