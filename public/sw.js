self.addEventListener('push', (event) => {
  const data = event.data?.json() ?? {}

  const title = data.priority === 'high'
    ? `URGENT — ${data.title}`
    : `Smart Campus — ${data.title}`

  const options = {
    body: data.body ?? '',
    icon: '/icon-192.png',
    badge: '/icon-72.png',
    tag: data.announcementId ?? 'announcement',
    renotify: true,
    data: { url: '/dashboard' },
    vibrate: data.priority === 'high' ? [200, 100, 200] : [100],
  }

  event.waitUntil(self.registration.showNotification(title, options))
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const target = event.notification.data?.url ?? '/dashboard'

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if (client.url.includes(target) && 'focus' in client) return client.focus()
      }
      return clients.openWindow(target)
    })
  )
})

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => event.waitUntil(clients.claim()))
