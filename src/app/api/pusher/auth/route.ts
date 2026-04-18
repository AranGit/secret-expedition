import Pusher from 'pusher';
import { NextRequest, NextResponse } from 'next/server';

const pusher = new Pusher({
  appId: process.env.PUSHER_APP_ID!,
  key: process.env.NEXT_PUBLIC_PUSHER_APP_KEY!,
  secret: process.env.PUSHER_SECRET!,
  cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
  useTLS: true,
});

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const socketId = formData.get('socket_id') as string;
    const channelName = formData.get('channel_name') as string;

    // Presence auth often sends user data in the body
    // Let's check both formData and query params for 'role'
    const role = (formData.get('role') as string) || 
                 request.nextUrl.searchParams.get('role') || 
                 'spectator';

    if (!socketId || !channelName) {
      return NextResponse.json({ error: 'Missing socket_id or channel_name' }, { status: 400 });
    }

    // For presence channels, we MUST provide user_id and user_info
    if (channelName.startsWith('presence-')) {
      // Create a unique-ish ID to avoid collisions if multiple people have the same role
      const userId = `${role}-${Math.random().toString(36).slice(2, 7)}`;
      const userData = {
        user_id: userId,
        user_info: {
          role: role,
        },
      };
      const authResponse = pusher.authorizeChannel(socketId, channelName, userData);
      return NextResponse.json(authResponse);
    }

    // Standard private channel
    const authResponse = pusher.authorizeChannel(socketId, channelName);
    return NextResponse.json(authResponse);
  } catch (error) {
    console.error('Pusher Auth Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
