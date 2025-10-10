import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { nanoid } from 'nanoid';

export default async function ChatPage() {
  const cookieStore = await cookies();
  const userCookie = cookieStore.get('lexa_user_data');
  const currentUserId = userCookie?.value ? JSON.parse(userCookie.value)?.id : null;

  if (!currentUserId) {
    redirect('/auth/login');
  }

  // Generate a new chat ID and redirect to it
  const newChatId = nanoid();
  redirect(`/chat/${newChatId}`);
}
