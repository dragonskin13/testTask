import { useSelector } from 'react-redux';
import type { RootState } from './store/store.ts';
import ConnectionForm from './components/ConnectionForm.tsx';
import ChatView from './components/ChatView.tsx';

export default function App() {
  const credentials = useSelector((state: RootState) => state.chat.credentials);

  return credentials ? <ChatView /> : <ConnectionForm />;
}
