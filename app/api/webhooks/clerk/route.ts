import { Webhook } from 'svix'
import { headers } from 'next/headers'
import { WebhookEvent } from '@clerk/nextjs/server'
import { createUser, deleteUser, updateUser } from '@/actions/user.action'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  // You can find this in the Clerk Dashboard -> Webhooks -> choose the endpoint
  const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET

  if (!WEBHOOK_SECRET) {
    throw new Error('Please add WEBHOOK_SECRET from Clerk Dashboard to .env or .env.local')
  }

  // Get the headers
  const headerPayload = await headers()
  const svix_id = headerPayload.get('svix-id')
  const svix_timestamp = headerPayload.get('svix-timestamp')
  const svix_signature = headerPayload.get('svix-signature')

  // If there are no headers, error out
  if (!svix_id || !svix_timestamp || !svix_signature) {
    return new Response('Error occured -- no svix headers', {
      status: 400,
    })
  }

  // Get the body
  const payload = await req.json()
  const body = JSON.stringify(payload)

  // Create a new Svix instance with your secret.
  const wh = new Webhook(WEBHOOK_SECRET)

  let evt: WebhookEvent

  // Verify the payload with the headers
  try {
    evt = wh.verify(body, {
      'svix-id': svix_id,
      'svix-timestamp': svix_timestamp,
      'svix-signature': svix_signature,
    }) as WebhookEvent
  } catch (err) {
    console.error('Error verifying webhook:', err)
    return new Response('Error occured', {
      status: 400,
    })
  }

  // Get the ID and type
  const { id } = evt.data
  const eventType = evt.type

  // Handle User Created Event
  if (eventType === 'user.created') {
    const { id, email_addresses, image_url, first_name, last_name } = evt.data

    const user = {
      id: id,
      email: email_addresses[0].email_address,
      firstName: first_name || '',
      lastName: last_name || '',
      imageUrl: image_url,
    }

    const newUser = await createUser(user)

    if (newUser) {
      return NextResponse.json({ message: 'User created successfully', user: newUser })
    }
  }

  // Handle User Updated Event
  if (eventType === 'user.updated') {
    const { id, email_addresses, image_url, first_name, last_name } = evt.data

    const user = {
      email: email_addresses[0].email_address,
      firstName: first_name || '',
      lastName: last_name || '',
      imageUrl: image_url,
    }

    const updatedUser = await updateUser(id, user)

    if (updatedUser) {
      return NextResponse.json({ message: 'User updated successfully', user: updatedUser })
    }
  }

  // Handle User Deleted Event
  if (eventType === 'user.deleted') {
    const { id } = evt.data

    if (id) {
      const deletedUser = await deleteUser(id)
      if (deletedUser) {
        return NextResponse.json({ message: 'User deleted successfully', user: deletedUser })
      }
    }
  }

  return new Response('', { status: 200 })
}
