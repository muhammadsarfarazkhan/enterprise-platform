# Notification Queue Workflow

1. Feature module creates a notification through `NotificationsService.create`.
2. Notification is stored with status `QUEUED`.
3. BullMQ receives a delivery job in Redis.
4. `NotificationQueueService` processes delivery.
5. In-app notifications emit through Socket.IO rooms.
6. Notification becomes `SENT` or `FAILED`.

Provider integrations for email, SMS, and push belong inside the queue processor so feature modules stay clean.
