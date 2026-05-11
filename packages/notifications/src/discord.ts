import axios from 'axios';
import { NotificationPayload } from '@masterball/shared';

export async function sendDiscordNotification(
    webhookUrl: string,
    payload: NotificationPayload
): Promise<void> {
    const embed = {
        title: payload.success ? `✅ ${payload.title}` : `❌ ${payload.title}`,
        description: payload.message,
        color: payload.success ? 0x00ff00 : 0xff0000,
        fields: payload.product
        ? [
            { name: 'Store', value: payload.product.store, inline: true },
            { name: 'Price', value: `$${payload.product.price}`, inline: true },
            { name: 'URL', value: payload.product.url },
        ]
        : [],
        timestamp: new Date().toISOString(),
    }

    await axios.post(webhookUrl, { embeds: [embed] })
}